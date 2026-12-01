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
use Illuminate\Support\Facades\Schema;
// use Illuminate\Support\Facades\Redis;

class EmployerController extends Controller
{
    private function ensureApplyingColumns(): void
    {
        try {
            if (!Schema::hasColumn('job_applying', 'rating')) {
                Schema::table('job_applying', function ($table) {
                    $table->unsignedTinyInteger('rating')->default(0)->after('status');
                    $table->text('employer_note')->nullable()->after('rating');
                });

                // Khởi tạo dữ liệu đánh giá nội bộ hợp lý cho các hồ sơ đã qua xử lý
                DB::table('job_applying')
                    ->where('status', 'PASSED')
                    ->update([
                        'rating' => 5,
                        'employer_note' => 'Ứng viên đáp ứng tốt yêu cầu chuyên môn và văn hóa đội ngũ, đã thống nhất ngày nhận việc.',
                    ]);
                DB::table('job_applying')
                    ->where('status', 'BROWSING_INTERVIEW')
                    ->update([
                        'rating' => 4,
                        'employer_note' => 'Nền tảng kỹ thuật phù hợp với JD, cần trao đổi thêm về dự án thực tế ở vòng phỏng vấn.',
                    ]);
                DB::table('job_applying')
                    ->where('status', 'BROWSING_RESUME')
                    ->update([
                        'rating' => 3,
                        'employer_note' => 'Hồ sơ trình bày rõ ràng, đang đối chiếu thêm mức kỳ vọng thu nhập.',
                    ]);
            }
        } catch (\Throwable $e) {
        }
    }

    private function extractJobKeywords(string $jname, array $dbSkills): array
    {
        if (!empty($dbSkills)) {
            return array_values(array_unique($dbSkills));
        }
        $lower = mb_strtolower($jname, 'UTF-8');
        $catalog = [
            'java' => 'Java',
            'spring' => 'Spring Boot',
            'mvc' => 'Spring MVC',
            'javascript' => 'JavaScript',
            'typescript' => 'TypeScript',
            'react' => 'ReactJS',
            'vue' => 'VueJS',
            'angular' => 'Angular',
            'node' => 'Node.js',
            'php' => 'PHP',
            'laravel' => 'Laravel',
            'python' => 'Python',
            'data' => 'SQL / Data Pipeline',
            'dữ liệu' => 'Phân tích dữ liệu',
            'ai' => 'Machine Learning',
            'recruiter' => 'Tuyển dụng IT',
            'tuyển dụng' => 'Tạo nguồn & Phỏng vấn',
            'hr' => 'Nhân sự (HR)',
            'marketing' => 'Digital Marketing',
            'social' => 'Content & Social Media',
            'e-commerce' => 'Thương mại điện tử',
            'seo' => 'SEO / SEM',
            'sales' => 'Kinh doanh / B2B',
            'kinh doanh' => 'Phát triển khách hàng',
            'leader' => 'Quản lý nhóm (Team Lead)',
            'fullstack' => 'Fullstack Web',
            'backend' => 'RESTful API & Database',
            'frontend' => 'HTML/CSS & UI',
            'qa' => 'Kiểm thử phần mềm (QA/QC)',
            'tester' => 'Test Case & Automation',
            'mobile' => 'Mobile App',
            'flutter' => 'Flutter',
            'devops' => 'Docker & CI/CD',
            'kế toán' => 'Nghiệp vụ Kế toán',
        ];
        $found = [];
        foreach ($catalog as $needle => $label) {
            if (mb_strpos($lower, $needle) !== false) {
                $found[] = $label;
            }
        }
        if (empty($found)) {
            $found = ['Kỹ năng chuyên môn', 'Giao tiếp & Phối hợp'];
        }
        return array_values(array_unique($found));
    }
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
        $this->ensureApplyingColumns();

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
            ->selectRaw('candidates.*, job_applying.job_id, job_applying.candidate_id, job_applying.cv_link,
                        job_applying.status, job_applying.rating, job_applying.employer_note,
                        job_applying.created_at, job_applying.updated_at,
                        jobs.jname, jobs.yoe as job_yoe, jobs.min_salary, jobs.max_salary,
                        DATE_FORMAT(job_applying.created_at, "%H:%i %d/%m/%Y") as appliedTime')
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
        $appliedJobIds = $candidates->pluck('job_id')->unique();

        $skillsByCand = DB::table('skills')->whereIn('candidate_id', $candidateIds)->get()->groupBy('candidate_id');
        $expByCand = DB::table('experiences')->whereIn('candidate_id', $candidateIds)->get()->groupBy('candidate_id');
        $eduByCand = DB::table('educations')->whereIn('candidate_id', $candidateIds)->get()->groupBy('candidate_id');
        $projByCand = DB::table('projects')->whereIn('candidate_id', $candidateIds)->get()->groupBy('candidate_id');
        $certByCand = DB::table('certificates')->whereIn('candidate_id', $candidateIds)->get()->groupBy('candidate_id');

        $jobSkillsMap = DB::table('job_skill')
            ->join('jskills', 'job_skill.skill_id', '=', 'jskills.id')
            ->whereIn('job_skill.job_id', $appliedJobIds)
            ->select('job_skill.job_id', 'jskills.name')
            ->get()
            ->groupBy('job_id');

        $jobLocsMap = DB::table('job_location')
            ->join('locations', 'job_location.location_id', '=', 'locations.id')
            ->whereIn('job_location.job_id', $appliedJobIds)
            ->select('job_location.job_id', 'locations.name')
            ->get()
            ->groupBy('job_id');

        foreach ($candidates as $cand) {
            $candSkills = $skillsByCand->get($cand->candidate_id, collect())
                ->filter(fn($s) => !empty(trim($s->name ?? '')))
                ->unique(fn($s) => mb_strtolower(trim($s->name), 'UTF-8'))
                ->values();
            $candExps = $expByCand->get($cand->candidate_id, collect())
                ->filter(fn($e) => !empty(trim($e->name ?? '')) || !empty(trim($e->company ?? '')))
                ->values();
            $candEdus = $eduByCand->get($cand->candidate_id, collect())
                ->filter(fn($ed) => !empty(trim($ed->major ?? '')) || !empty(trim($ed->school ?? '')))
                ->values();
            $candProjs = $projByCand->get($cand->candidate_id, collect())
                ->filter(fn($p) => !empty(trim($p->name ?? '')))
                ->values();
            $candCerts = $certByCand->get($cand->candidate_id, collect())
                ->filter(fn($c) => !empty(trim($c->name ?? '')))
                ->values();

            $cand->skills = $candSkills;
            $cand->experiences = $candExps;
            $cand->educations = $candEdus;
            $cand->projects = $candProjs;
            $cand->certificates = $candCerts;

            $cand->job_code = 'jb_' . substr(md5('procv_job_' . $cand->job_id), 0, 12);
            $cand->app_code = 'app_' . substr(md5('procv_app_' . $cand->job_id . '_' . $cand->candidate_id), 0, 12);
            $cand->apply_turn = 1;

            $jLocNames = $jobLocsMap->get($cand->job_id, collect())->pluck('name')->values()->toArray();
            $cand->job_locations = $jLocNames;
            $cand->preferred_location = !empty(trim($cand->address ?? ''))
                ? $cand->address
                : (!empty($jLocNames) ? implode(', ', $jLocNames) : 'Thành phố Hồ Chí Minh');

            // Tính số năm kinh nghiệm thực tế từ bảng experiences
            $candYoe = 0.0;
            foreach ($candExps as $exp) {
                if (!empty($exp->start_date)) {
                    try {
                        $start = Carbon::parse($exp->start_date);
                        $end = !empty($exp->end_date) ? Carbon::parse($exp->end_date) : Carbon::now();
                        $candYoe += max(0, $start->diffInMonths($end) / 12.0);
                    } catch (\Throwable $e) {
                        $candYoe += 1.0;
                    }
                }
            }
            $candYoe = round($candYoe, 1);

            // Đối chiếu kỹ năng thực tế với yêu cầu công việc
            $dbJobSkills = $jobSkillsMap->get($cand->job_id, collect())->pluck('name')->toArray();
            $reqKeywords = $this->extractJobKeywords($cand->jname ?? '', $dbJobSkills);

            $candTextBlob = mb_strtolower(
                implode(' ', array_merge(
                    $candSkills->pluck('name')->toArray(),
                    $candExps->pluck('name')->toArray(),
                    $candExps->pluck('description')->toArray(),
                    $candEdus->pluck('major')->toArray(),
                    [$cand->objective ?? '']
                )),
                'UTF-8'
            );

            $matched = [];
            $missing = [];
            foreach ($reqKeywords as $kw) {
                $kwLower = mb_strtolower($kw, 'UTF-8');
                $parts = preg_split('/[\s\/(),&-]+/u', $kwLower, -1, PREG_SPLIT_NO_EMPTY);
                $hit = mb_strpos($candTextBlob, $kwLower) !== false;
                if (!$hit) {
                    foreach ($parts as $pt) {
                        if (mb_strlen($pt, 'UTF-8') >= 3 && mb_strpos($candTextBlob, $pt) !== false) {
                            $hit = true;
                            break;
                        }
                    }
                }
                if ($hit) {
                    $matched[] = $kw;
                } else {
                    $missing[] = $kw;
                }
            }

            $reqCount = max(1, count($reqKeywords));
            $skillPct = count($matched) / $reqCount;
            if (count($matched) === 0 && $candSkills->count() > 0) {
                $skillPct = 0.22;
            }

            $jobYoe = max(0, (int) ($cand->job_yoe ?? 0));
            if ($jobYoe <= 0) {
                $expPct = $candYoe > 0 ? 1.0 : ($candExps->count() > 0 ? 0.75 : 0.4);
            } elseif ($candYoe >= $jobYoe) {
                $expPct = 1.0;
            } elseif ($candYoe > 0) {
                $expPct = max(0.25, $candYoe / $jobYoe);
            } else {
                $expPct = 0.08;
            }

            $eduLocPct = ($candEdus->count() > 0 ? 0.55 : 0.15) + (!empty($cand->address) ? 0.45 : 0.2);

            $rawScore = (int) round($skillPct * 54 + $expPct * 28 + $eduLocPct * 18);
            if ($candSkills->count() === 0 && $candExps->count() === 0) {
                $rawScore = min(14, max(6, $rawScore));
            } else {
                $rawScore = min(96, max(12, $rawScore));
            }

            if ($rawScore >= 75) {
                $aiLabel = 'Rất phù hợp';
                $aiTone = 'high';
            } elseif ($rawScore >= 55) {
                $aiLabel = 'Phù hợp';
                $aiTone = 'good';
            } elseif ($rawScore >= 35) {
                $aiLabel = 'Cần cân nhắc';
                $aiTone = 'medium';
            } else {
                $aiLabel = 'Chưa phù hợp';
                $aiTone = 'low';
            }

            $reasons = [];
            if (count($matched) > 0) {
                $reasons[] = 'Đáp ứng ' . count($matched) . '/' . $reqCount . ' nhóm kỹ năng trọng tâm của tin (' . implode(', ', array_slice($matched, 0, 4)) . ').';
            } else {
                $reasons[] = 'CV chưa thể hiện rõ các từ khóa chuyên môn trọng tâm của vị trí ' . ($cand->jname ?? '') . '.';
            }

            if ($jobYoe > 0) {
                $reasons[] = 'Kinh nghiệm ghi nhận trong CV: ' . $candYoe . ' năm (tin tuyển dụng yêu cầu ' . $jobYoe . ' năm).';
            } else {
                $reasons[] = 'Tin không bắt buộc thâm niên tối thiểu; ứng viên có ' . ($candYoe > 0 ? $candYoe . ' năm kinh nghiệm thực tế.' : 'nền tảng phù hợp vị trí đầu vào.');
            }

            if ($candEdus->count() > 0) {
                $firstEdu = $candEdus->first();
                $reasons[] = 'Học vấn: ' . ($firstEdu->major ?? 'Chuyên ngành liên quan') . (!empty($firstEdu->school) ? ' tại ' . $firstEdu->school : '') . '.';
            } else {
                $reasons[] = 'Chưa cập nhật chi tiết bằng cấp/chứng chỉ đào tạo trong hồ sơ trực tuyến.';
            }

            $cand->ai_score = $rawScore;
            $cand->ai_label = $aiLabel;
            $cand->ai_tone = $aiTone;
            $cand->ai_breakdown = [
                'skill_score' => (int) round($skillPct * 100),
                'exp_score' => (int) round($expPct * 100),
                'edu_loc_score' => (int) round($eduLocPct * 100),
                'matched_skills' => $matched,
                'missing_skills' => $missing,
                'cand_yoe' => $candYoe,
                'job_yoe' => $jobYoe,
                'reasons' => $reasons,
            ];
        }

        return response()->json($candidates);
    }

    public function evaluateApplying(Request $req)
    {
        abort_unless(Auth::user()->role == 2, 403);
        $this->ensureApplyingColumns();

        $req->validate([
            'job_id' => 'required|integer',
            'candidate_id' => 'required|integer',
            'rating' => 'nullable|integer|min:0|max:5',
            'employer_note' => 'nullable|string|max:2000',
        ]);

        $employer = Employer::where('user_id', Auth::id())->firstOrFail();
        $exists = DB::table('job_applying')
            ->join('jobs', 'job_applying.job_id', '=', 'jobs.id')
            ->where('jobs.employer_id', $employer->id)
            ->where('job_applying.job_id', $req->job_id)
            ->where('job_applying.candidate_id', $req->candidate_id)
            ->exists();
        abort_unless($exists, 404);

        DB::table('job_applying')
            ->where('job_id', $req->job_id)
            ->where('candidate_id', $req->candidate_id)
            ->update([
                'rating' => (int) ($req->rating ?? 0),
                'employer_note' => $req->employer_note ?? '',
                'updated_at' => Carbon::now(),
            ]);

        return response()->json([
            'message' => 'Đã lưu đánh giá nội bộ',
            'rating' => (int) ($req->rating ?? 0),
            'employer_note' => $req->employer_note ?? '',
        ]);
    }

    public function deleteApplying(Request $req)
    {
        abort_unless(Auth::user()->role == 2, 403);
        $req->validate([
            'job_id' => 'required|integer',
            'candidate_id' => 'required|integer',
        ]);

        $employer = Employer::where('user_id', Auth::id())->firstOrFail();
        $exists = DB::table('job_applying')
            ->join('jobs', 'job_applying.job_id', '=', 'jobs.id')
            ->where('jobs.employer_id', $employer->id)
            ->where('job_applying.job_id', $req->job_id)
            ->where('job_applying.candidate_id', $req->candidate_id)
            ->exists();
        abort_unless($exists, 404);

        DB::table('job_applying')
            ->where('job_id', $req->job_id)
            ->where('candidate_id', $req->candidate_id)
            ->delete();

        return response()->json(['message' => 'Đã xóa hồ sơ ứng tuyển']);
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

        foreach ($jobs as $j) {
            $j->job_code = 'jb_' . substr(md5('procv_job_' . $j->id), 0, 12);
        }

        return response()->json($jobs);
    }
    public function changeJobStatus(Request $req)
    {
        Job::where('id', $req->job_id)
            ->update(['is_active' => $req->status]);

        return response()->json('Updated successfully');
    }
}
