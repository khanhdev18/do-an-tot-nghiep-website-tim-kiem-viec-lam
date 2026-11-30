<?php

namespace App\Http\Controllers;

use App\Models\Candidate;
use App\Models\Job;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class CandidateController extends Controller
{
    public function getCurrent()
    {
        $id = Auth::user()->id;
        $candidate = Candidate::where('user_id', $id)->first() ?? Candidate::find($id);

        return response()->json($candidate);
    }

    public function update(Request $req)
    {
        $userId = Auth::user()->id;
        
        // Tìm kiếm an toàn theo user_id hoặc id, nếu chưa có thì khởi tạo mới để tránh lỗi null
        $candidate = Candidate::where('user_id', $userId)->first() ?? Candidate::find($userId);

        if (!$candidate) {
            $candidate = new Candidate();
            $candidate->user_id = $userId;
        }

        $candidate->lastname = $req->lastname;
        $candidate->firstname = $req->firstname;
        $candidate->gender = $req->gender;
        $candidate->dob = $req->dob;
        $candidate->phone = $req->phone;
        $candidate->email = $req->email;
        $candidate->address = $req->address;
        $candidate->link = $req->link;
        $candidate->objective = $req->objective;

        // Hỗ trợ bắt cả 2 tên trường file gửi lên từ frontend
        $file = $req->file('image') ?? $req->file('avatar_file');
        if ($file) {
            $fname = 'avatar_candidate_' . ($candidate->id ?? $userId);
            $path = env('APP_URL') . '/storage/' . $file->storeAs('avatar_images', $fname, 'public');
            $candidate->avatar = $path;
        }

        if ($req->delete_img) {
            $candidate->avatar = NULL;
        }
        
        $candidate->save();

        return response()->json('updated successfully');
    }

    public function getAppliedJobs($id)
    {
        $jobs = Job::join('job_applying', 'id', '=', 'job_id')
            ->join('employers', 'employer_id', '=', 'employers.id')
            ->where('candidate_id', $id)
            ->select(
                'jobs.id', 'jname', 'employers.name', 'cv_link', 'status',
                DB::raw('DATE_FORMAT(job_applying.created_at, "%d/%m/%Y") as postDate')
            )
            ->orderByDesc('job_applying.created_at')
            ->get();

        return response()->json($jobs);
    }

    public function getSavedJobs($id)
    {
        $jobs = Job::with(['employer', 'locations'])
            ->join('saved_jobs', 'id', '=', 'job_id')
            ->where('candidate_id', $id)
            ->select('jobs.*', DB::raw('DATE_FORMAT(expire_at, "%d/%m/%Y") as deadline'))
            ->get();

        return response()->json($jobs);
    }

    public function checkJobSaved($job_id)
    {
        $candidate_id = Auth::user()->id;
        $res = DB::table('saved_jobs')->where([
            ['candidate_id', '=', $candidate_id],
            ['job_id', '=', $job_id]
        ])->exists();

        if ($res) {
            return response()->json(['value' => true]);
        } else {
            return response()->json(['value' => false]);
        }
    }

    public function processJobSaving(Request $req)
    {
        $candidate_id = Auth::user()->id;
        if ($req->status == true) {
            DB::table('saved_jobs')->insert([
                ['candidate_id' => $candidate_id, 'job_id' => $req->job_id]
            ]);
        } else if ($req->status == false) {
            DB::table('saved_jobs')->where([
                ['candidate_id', '=', $candidate_id],
                ['job_id', '=', $req->job_id]
            ])->delete();
        }

        return response()->json('Updated successfully');
    }
}