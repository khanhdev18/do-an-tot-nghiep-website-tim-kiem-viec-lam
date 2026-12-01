<?php

namespace App\Http\Controllers;

use App\Events\NotifyCandidateEvent;
use App\Models\CandidateMessage;
use App\Models\Employer;
use App\Models\Job;
use Carbon\Carbon;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
// use Illuminate\Support\Facades\Redis;

class EmployerController extends Controller
{
    public function index(Request $request)
    {
        $keyw = $request->query('keyword');
        $query = Employer::query();
        if ($keyw) {
            $query->whereRaw('LOWER(name) LIKE ?', ['%' . strtolower($keyw) . '%']);
        }
        $res = $query->paginate(6);

        return response()->json($res);
    }

    public function show($id)
    {
        $employer = Employer::find($id);
        if ($employer) {
            return $employer;
        } else {
            return response()->json([
                'message' => 'resource not found'
            ], 404);
        }
    }

    public function destroy($id)
    {
        if (Employer::find($id))
            Employer::destroy($id);
        else return response()->json(['message' => 'resource not found']);
    }

    public function getHotList()
    {
        $res = Employer::where('is_hot', 1)->take(5)->get();
        for ($i = 0; $i < count($res); $i++) {
            $job_num = Job::where('employer_id', $res[$i]['id'])->count();
            $res[$i]['job_num'] = $job_num;
        }

        return response()->json($res);
    }

    public function getComJobs($id)
    {

        $jobs = Employer::join('jobs', 'employers.id', '=', 'employer_id')
            ->where([
                ['employers.id', '=', $id],
                ['jobs.is_active', '=', 1]
            ])
            ->select('jobs.*', DB::raw(
                'DATE_FORMAT(jobs.created_at, "%d/%m/%Y") as postDate,
                 DATE_FORMAT(jobs.expire_at, "%d/%m/%Y") as deadline'
            ))
            ->get();
        for ($i = 0; $i < count($jobs); $i++) {
            $res = DB::table('job_location')
                ->join('locations', 'location_id', '=', 'locations.id')
                ->where('job_id', $jobs[$i]->id)
                ->pluck('locations.name');
            //convert $res from array to string to send back frontend
            $location = array2String($res);
            $jobs[$i]['location'] = $location;
        }
        return $jobs;
    }

    public function getCandidateList(Request $req)
    {
        abort_unless(Auth::user()->role == 2, 403);
        $employer = Employer::where('user_id', Auth::id())->firstOrFail();
        $job_ids = Job::where('employer_id', $employer->id)->pluck('id');

        $keyword = $req->query('keyword');

        $statusFilter = null;
        if ($req->filled('status') && $req->status !== 'ALL') {
            $statusFilter = [$req->status];
        }

        $candidates = DB::table('job_applying')
            ->join('jobs', 'job_applying.job_id', '=', 'jobs.id')
            ->join('candidates', 'job_applying.candidate_id', '=', 'candidates.id')
            ->when($statusFilter !== null, function ($q) use ($statusFilter) {
                return $q->whereIn('job_applying.status', $statusFilter);
            })
            ->whereIn('job_applying.job_id', $job_ids)
            ->when($keyword != null && trim($keyword) !== '', function ($query) use ($keyword) {
                $kw = '%' . strtolower(trim($keyword)) . '%';
                return $query->where(function ($query2) use ($kw) {
                    $query2->whereRaw('LOWER(jobs.jname) LIKE ?', [$kw])
                        ->orWhereRaw('LOWER(candidates.email) LIKE ?', [$kw])
                        ->orWhereRaw("LOWER(CONCAT(COALESCE(candidates.firstname,''), ' ', COALESCE(candidates.lastname,''))) LIKE ?", [$kw])
                        ->orWhereRaw("LOWER(CONCAT(COALESCE(candidates.lastname,''), ' ', COALESCE(candidates.firstname,''))) LIKE ?", [$kw]);
                });
            })
            ->selectRaw('candidates.*, job_applying.job_id, job_applying.candidate_id, job_applying.cv_link, job_applying.status, job_applying.created_at, job_applying.updated_at, jobs.jname,
                        DATE_FORMAT(job_applying.created_at, "%d/%m/%Y %H:%i") as appliedTime')
            ->orderByDesc('job_applying.created_at')
            ->get();

        $skill = $req->query('skill');
        if ($skill) {
            $matchedCandidateIds = DB::table('skills')
                ->whereRaw('LOWER(name) LIKE ?', ['%' . strtolower(trim($skill)) . '%'])
                ->pluck('candidate_id');
            $candidates = $candidates->whereIn('candidate_id', $matchedCandidateIds)->values();
        }

        $candidateIds = $candidates->pluck('candidate_id')->unique();
        $skillsByCand = DB::table('skills')
            ->whereIn('candidate_id', $candidateIds)
            ->get()
            ->groupBy('candidate_id');
        $expByCand = DB::table('experiences')
            ->whereIn('candidate_id', $candidateIds)
            ->get()
            ->groupBy('candidate_id');
        $eduByCand = DB::table('educations')
            ->whereIn('candidate_id', $candidateIds)
            ->get()
            ->groupBy('candidate_id');

        foreach ($candidates as $cand) {
            $cand->skills = $skillsByCand->get($cand->candidate_id, collect())->values();
            $cand->experiences = $expByCand->get($cand->candidate_id, collect())->values();
            $cand->educations = $eduByCand->get($cand->candidate_id, collect())->values();
        }

        return response()->json($candidates);
    }

    public function processApplying(Request $req)
    {
        abort_unless(Auth::user()->role == 2, 403);
        $req->validate([
            'job_id' => 'required|integer',
            'candidate_id' => 'required|integer',
            'actType' => 'required|in:VIEWED,ACCEPT,REJECT',
            'step' => 'required_if:actType,ACCEPT,REJECT|in:step1,step2',
            'title' => 'required_unless:actType,VIEWED|string',
            'content' => 'required_unless:actType,VIEWED|string',
        ]);
        $employer = Employer::where('user_id', Auth::id())->firstOrFail();
        $application = DB::table('job_applying')
            ->join('jobs', 'job_applying.job_id', '=', 'jobs.id')
            ->where('jobs.employer_id', $employer->id)
            ->where('job_applying.job_id', $req->job_id)
            ->where('job_applying.candidate_id', $req->candidate_id)
            ->select('job_applying.status')
            ->first();
        abort_unless($application, 404);

        $currentTime = Carbon::parse(Carbon::now())->format('H:i d/m/Y');
        $company = $employer->name;
        $msgName = "Nhà tuyển dụng đã xem hồ sơ vị trí ";
        $nextStatus = "BROWSING_RESUME";

        if ($req->actType == "VIEWED") {
            $nextStatus = "BROWSING_RESUME";
        } else if ($req->actType == "ACCEPT") {
            if ($req->step == "step1") {
                $nextStatus = "BROWSING_INTERVIEW";
                $msgName = "Hồ sơ được chấp nhận, vị trí ";
            } else if ($req->step == "step2") {
                $nextStatus = "PASSED";
                $msgName = "Chúc mừng bạn đã được nhận, vị trí ";
            }
        } else if ($req->actType == "REJECT") {
            if ($req->step == "step1") {
                $nextStatus = "RESUME_FAILED";
                $msgName = "Hồ sơ bị loại, vị trí ";
            } else if ($req->step == "step2") {
                $nextStatus = "INTERVIEW_FAILED";
                $msgName = "Phỏng vấn bị loại, vị trí ";
            }
        }
        $msgName = $msgName . ($req->jname ?? '') . ', ' . $company . ', lúc ' . $currentTime;
        DB::table('job_applying')
            ->where([
                ['job_id', '=', $req->job_id],
                ['candidate_id', '=', $req->candidate_id]
            ])
            ->update([
                'status' => $nextStatus,
                'updated_at' => Carbon::now(),
            ]);
        if ($req->actType != "VIEWED") {
            CandidateMessage::create(
                [
                    'candidate_id' => $req->candidate_id,
                    'job_id' => $req->job_id,
                    'name' => $msgName,
                    'title' => $req->title,
                    'content' => $req->content,
                ]
            );
        }
        try {
            event(new NotifyCandidateEvent($msgName, $req->candidate_id));
        } catch (\Throwable $e) {
        }

        return response()->json(['message' => 'Updated successfully', 'status' => $nextStatus]);
    }
    public function getJobList(Request $req)
    {
        $keyword = $req->query('keyword');
        $jobs = Job::with(['industries', 'locations'])
            ->join('jtypes', 'jtype_id', '=', 'jtypes.id')
            ->join('jlevels', 'jlevel_id', '=', 'jlevels.id')
            ->where('employer_id', '=', $req->id)
            ->when($keyword != null, function ($query) use ($keyword) {
                return $query->where(function ($query2) use ($keyword) {
                    $query2->whereRaw('LOWER(jname) LIKE ?', ['%' . strtolower($keyword) . '%'])
                        ->orWhereraw('LOWER(jtypes.name) LIKE ?', ['%' . strtolower($keyword) . '%'])
                        ->orWhereraw('LOWER(jlevels.name) LIKE ?', ['%' . strtolower($keyword) . '%']);
                });
            })
            ->selectRaw('jobs.*, jtypes.name as jtype_name, jlevels.name as jlevel_name,
                        (SELECT COUNT(*) FROM job_applying WHERE job_applying.job_id = jobs.id) as applicants_count,
                        DATE_FORMAT(jobs.created_at ,"%d/%m/%Y %H:%i") as postTime,
                        DATE_FORMAT(expire_at ,"%d/%m/%Y") as deadline')
            ->orderByDesc('jobs.created_at')
            ->get();

        return response()->json($jobs);
    }
    public function changeJobStatus(Request $req)
    {
        Job::where('id', $req->job_id)
            ->update(['is_active' => $req->status]);

        return response()->json('Updated successfully');
    }
}
