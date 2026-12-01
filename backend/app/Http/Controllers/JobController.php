<?php

namespace App\Http\Controllers;

use App\Models\Candidate;
use App\Models\Employer;
use App\Models\Industry;
use Illuminate\Http\Request;
use App\Models\Job;
use App\Models\Jskill;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class JobController extends Controller
{
    public function index(Request $req)
    {
        $query = Job::with(['employer', 'locations', 'skills', 'jtype', 'jlevel', 'industries'])
            ->where('jobs.is_active', 1)
            ->when($req->filled('keyword'), function ($q) use ($req) {
                $kw = '%' . strtolower(trim($req->keyword)) . '%';
                $searchBy = $req->input('search_by', 'both');
                if ($searchBy === 'company') {
                    return $q->join('employers', 'jobs.employer_id', '=', 'employers.id')
                        ->whereRaw('LOWER(employers.name) LIKE ?', [$kw]);
                } elseif ($searchBy === 'both') {
                    return $q->join('employers', 'jobs.employer_id', '=', 'employers.id')
                        ->where(function ($sub) use ($kw) {
                            $sub->whereRaw('LOWER(jobs.jname) LIKE ?', [$kw])
                                ->orWhereRaw('LOWER(employers.name) LIKE ?', [$kw]);
                        });
                }
                return $q->whereRaw('LOWER(jobs.jname) LIKE ?', [$kw]);
            })
            ->when($req->filled('industry_id'), function ($q) use ($req) {
                $indIds = is_array($req->industry_id) ? $req->industry_id : [$req->industry_id];
                return $q->join('job_industry', 'jobs.id', '=', 'job_industry.job_id')
                    ->whereIn('job_industry.industry_id', $indIds);
            })
            ->when($req->filled('location_id'), function ($q) use ($req) {
                $locIds = is_array($req->location_id) ? $req->location_id : [$req->location_id];
                return $q->join('job_location', 'jobs.id', '=', 'job_location.job_id')
                    ->whereIn('job_location.location_id', $locIds);
            })
            ->when($req->filled('skill_id'), function ($q) use ($req) {
                $skillIds = is_array($req->skill_id) ? $req->skill_id : [$req->skill_id];
                return $q->join('job_skill', 'jobs.id', '=', 'job_skill.job_id')
                    ->whereIn('job_skill.skill_id', $skillIds);
            })
            ->when($req->filled('salary'), function ($q) use ($req) {
                return $q->where('min_salary', '>=', $req->salary);
            })
            ->when($req->filled('jtype_id'), function ($q) use ($req) {
                return $q->where('jtype_id', '=', $req->jtype_id);
            })
            ->when($req->filled('jlevel_id'), function ($q) use ($req) {
                return $q->where('jlevel_id', '=', $req->jlevel_id);
            })
            ->when($req->yoe !== null && $req->yoe !== '', function ($q) use ($req) {
                $yoe = (int) $req->yoe;
                if ($yoe === 0) {
                    return $q->where(function ($sub) {
                        $sub->whereNull('yoe')->orWhere('yoe', '=', 0);
                    });
                } elseif ($yoe >= 3) {
                    return $q->where('yoe', '>=', 3);
                }
                return $q->where('yoe', '=', $yoe);
            })
            ->when($req->filled('is_hot'), function ($q) {
                return $q->where('jobs.is_hot', 1);
            });

        if ($req->input('sort') === 'salary_desc') {
            $query->orderByDesc('jobs.max_salary')->orderByDesc('jobs.min_salary');
        } else {
            $query->orderByDesc('jobs.updated_at');
        }

        $jobs = $query->select('jobs.*')
            ->distinct()
            ->paginate(10);

        $jobs = $jobs->toArray();
        $currentTime = Carbon::now();

        if ($req->posting_period) {
            $jobs['data'] = array_values(array_filter(
                $jobs['data'],
                fn ($item) => $currentTime->diffInDays($item['created_at']) <= $req->posting_period
            ));
        }

        return response()->json($jobs);
    }

    public function show($id)
    {
        $numericId = is_numeric($id) ? (int) $id : null;
        if (!$numericId && preg_match('/(\d+)$/', (string) $id, $m)) {
            $numericId = (int) $m[1];
        }

        $query = Job::with(['employer', 'jtype', 'jlevel', 'industries', 'skills'])
            ->select('jobs.*', DB::raw('DATE_FORMAT(created_at, "%d/%m/%Y") as postDate'));

        $job = $numericId ? (clone $query)->where('id', $numericId)->first() : null;
        if (!$job && !is_numeric($id)) {
            $job = (clone $query)->where('is_active', 1)->first();
        }

        if ($job) {
            $this->addLocationInf($job);
            return response()->json($job);
        } else {
            return response()->json('resource not found', 404);
        }
    }

    public function getHotList()
    {
        $res = Job::with(['employer', 'locations', 'skills'])
            ->where('is_hot', 1)
            ->orderByDesc('created_at')
            ->paginate(6);

        return response()->json($res);
    }

    public function create(Request $req)
    {
        abort_unless(Auth::user()->role == 2, 403);

        $validated = $req->validate([
            'jname' => 'required|string|max:150',
            'jtype_id' => 'required|exists:jtypes,id',
            'jlevel_id' => 'required|exists:jlevels,id',
            'address' => 'required|string',
            'amount' => 'required|integer|min:1',
            'min_salary' => 'nullable|integer|min:0',
            'max_salary' => 'nullable|integer|min:0',
            'yoe' => 'nullable|integer|min:0',
            'description' => 'required|string',
            'expire_at' => 'required|date',
            'industries' => 'required|array|min:1',
            'industries.*' => 'integer|exists:industries,id',
            'locations' => 'required|array|min:1',
            'locations.*' => 'integer|exists:locations,id',
            'skills' => 'nullable|array',
            'skills.*' => 'integer|exists:jskills,id',
            'is_active' => 'nullable|integer|in:0,1',
        ]);

        $employer = Employer::where('user_id', Auth::id())->firstOrFail();
        $job = DB::transaction(function () use ($validated, $employer) {
            $industries = $validated['industries'];
            $locations = $validated['locations'];
            $skills = $validated['skills'] ?? [];

            unset($validated['industries'], $validated['locations'], $validated['skills']);

            $validated['employer_id'] = $employer->id;
            $validated['is_active'] = $validated['is_active'] ?? 1;
            $job = Job::create($validated);
            $job->industries()->sync($industries);
            $job->locations()->sync($locations);
            if (!empty($skills)) {
                $job->skills()->sync($skills);
            }

            return $job;
        });

        return response()->json($job, 201);
    }

    public function update(Request $req, $id)
    {
        abort_unless(Auth::user()->role == 2, 403);

        $employer = Employer::where('user_id', Auth::id())->firstOrFail();
        $job = Job::where('employer_id', $employer->id)->findOrFail($id);
        $validated = $req->validate([
            'jname' => 'sometimes|required|string|max:150',
            'jtype_id' => 'sometimes|required|exists:jtypes,id',
            'jlevel_id' => 'sometimes|required|exists:jlevels,id',
            'address' => 'sometimes|required|string',
            'amount' => 'sometimes|required|integer|min:1',
            'min_salary' => 'nullable|integer|min:0',
            'max_salary' => 'nullable|integer|min:0',
            'yoe' => 'nullable|integer|min:0',
            'description' => 'sometimes|required|string',
            'expire_at' => 'sometimes|required|date',
            'industries' => 'sometimes|required|array|min:1',
            'industries.*' => 'integer|exists:industries,id',
            'locations' => 'sometimes|required|array|min:1',
            'locations.*' => 'integer|exists:locations,id',
            'skills' => 'nullable|array',
            'skills.*' => 'integer|exists:jskills,id',
        ]);

        DB::transaction(function () use ($job, $validated) {
            if (array_key_exists('industries', $validated)) {
                $job->industries()->sync($validated['industries']);
                unset($validated['industries']);
            }
            if (array_key_exists('locations', $validated)) {
                $job->locations()->sync($validated['locations']);
                unset($validated['locations']);
            }
            if (array_key_exists('skills', $validated)) {
                $job->skills()->sync($validated['skills']);
                unset($validated['skills']);
            }
            if ($validated) {
                $job->update($validated);
            }
        });

        return response()->json('Updated successfully');
    }

    public function getJobIndustries($id)
    {
        $res = Job::find($id)->industries;
        return response()->json($res);
    }

    public function addLocationInf($job)
    {
        $res = DB::table('job_location')
            ->join('locations', 'location_id', '=', 'locations.id')
            ->where('job_id', $job->id)
            ->pluck('locations.name');

        $job['location'] = array2String($res);
    }

    public function apply(Request $req, $id = null)
    {
        $user = Auth::user();
        $jobId = $id ?? $req->id ?? $req->input('job_id');
        $job = Job::find($jobId);
        if (!$job) {
            return response()->json(['message' => 'Không tìm thấy tin tuyển dụng!'], 404);
        }

        $candidate = Candidate::where('user_id', $user->id)->first() ?? Candidate::find($user->id);
        if (!$candidate) {
            $candidate = new Candidate();
            $candidate->id = $user->id;
            $candidate->user_id = $user->id;
            $candidate->firstname = explode('@', $user->email)[0] ?? 'Ứng viên';
            $candidate->lastname = '';
            $candidate->email = $user->email;
            $candidate->save();
        }
        $candId = $candidate->id;

        if ($req->hasFile('cv')) {
            $file = $req->file('cv');
            $origName = $req->input('fname') ?: $file->getClientOriginalName();
            $safeName = preg_replace('/[^A-Za-z0-9._-]/', '_', $origName);
            $fname = 'cand' . $candId . '_' . time() . '_' . $safeName;
            $stored = $file->storeAs('cv_images', $fname, 'public');
            $path = rtrim(env('APP_URL', 'http://127.0.0.1:8000'), '/') . '/storage/' . $stored;
        } elseif ($req->filled('cv_link')) {
            $path = $req->input('cv_link');
        } elseif ($req->filled('resume_id')) {
            $resumeLink = DB::table('resumes')->where('id', $req->input('resume_id'))->value('cv_link');
            $path = $resumeLink ?: ('http://localhost:3000/cv/resume_' . $req->input('resume_id') . '/da-luu?type=edit');
        } else {
            $path = 'http://localhost:3000/tai-khoan/cv-cua-toi';
        }

        DB::table('job_applying')->updateOrInsert(
            [
                'job_id' => $job->id,
                'candidate_id' => $candId,
            ],
            [
                'cv_link' => $path,
                'status' => 'WAITING',
                'created_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ]
        );

        return response()->json([
            'cv_link' => $path,
            'job_id' => $job->id,
            'status' => 'WAITING',
        ]);
    }

    public function checkApplying($job_id)
    {
        $user = Auth::user();
        $candId = Candidate::where('user_id', $user->id)->value('id') ?? $user->id;
        $res = DB::table('job_applying')
            ->where('job_id', $job_id)
            ->whereIn('candidate_id', array_unique([$candId, $user->id]))
            ->first();

        if ($res != null) {
            return response()->json(['value' => true]);
        } else {
            return response()->json(['value' => false]);
        }
    }

    /**
     * Thuật toán gợi ý việc làm cho Ứng viên (Job Recommendation)
     * So khớp Kỹ năng (skills) và Kinh nghiệm (YOE)
     */
    public function getRecommendedJobs(Request $req)
    {
        $user = Auth::user();
        $candidate = Candidate::with(['skills', 'experiences'])->where('user_id', $user->id)->first();

        $jobs = Job::with(['employer', 'locations', 'skills', 'industries', 'jtype', 'jlevel'])
            ->where('is_active', 1)
            ->get();

        if (!$candidate) {
            $result = $jobs->take(12)->map(function ($job) {
                $jobData = $job->toArray();
                $jobData['match_score'] = 75;
                $jobData['matched_skills'] = [];
                return $jobData;
            });
            return response()->json($result);
        }

        // Lấy danh sách kỹ năng của ứng viên
        $candSkills = $candidate->skills->pluck('name')->map(function ($s) {
            return strtolower(trim($s));
        })->filter()->values()->toArray();

        // Tính tổng số năm kinh nghiệm từ các khoảng thời gian làm việc
        $candYoe = 0;
        foreach ($candidate->experiences as $exp) {
            if ($exp->start_date && $exp->end_date) {
                $start = Carbon::parse($exp->start_date);
                $end = Carbon::parse($exp->end_date);
                $candYoe += max(0, $start->diffInMonths($end) / 12);
            }
        }

        $scoredJobs = [];
        foreach ($jobs as $job) {
            $jobSkills = $job->skills->pluck('name')->map(function ($s) {
                return strtolower(trim($s));
            })->filter()->values()->toArray();

            // Tìm kỹ năng trùng khớp
            $matchedSkills = [];
            foreach ($candSkills as $cs) {
                foreach ($jobSkills as $js) {
                    if ($cs === $js || str_contains($cs, $js) || str_contains($js, $cs)) {
                        $matchedSkills[] = $js;
                        break;
                    }
                }
            }
            $matchedSkills = array_unique($matchedSkills);

            // Điểm kỹ năng
            $jobSkillCount = count($jobSkills);
            if ($jobSkillCount > 0) {
                $skillScore = count($matchedSkills) / $jobSkillCount;
            } else {
                $skillScore = count($candSkills) > 0 ? 0.6 : 0.8;
            }

            // Điểm kinh nghiệm
            $jobYoe = (int) $job->yoe;
            if ($jobYoe <= 0) {
                $expScore = 1.0;
            } elseif ($candYoe >= $jobYoe) {
                $expScore = 1.0;
            } else {
                $expScore = max(0.2, $candYoe / $jobYoe);
            }

            // Tổng điểm (65% kỹ năng + 35% kinh nghiệm)
            $totalScore = round(($skillScore * 0.65 + $expScore * 0.35) * 100);

            $jobData = $job->toArray();
            $jobData['match_score'] = min(100, max(20, $totalScore));
            $jobData['matched_skills'] = array_values($matchedSkills);
            $jobData['cand_yoe'] = round($candYoe, 1);

            $scoredJobs[] = $jobData;
        }

        usort($scoredJobs, function ($a, $b) {
            return $b['match_score'] <=> $a['match_score'];
        });

        return response()->json(array_slice($scoredJobs, 0, 12));
    }

    /**
     * Thuật toán gợi ý Ứng viên phù hợp cho Nhà tuyển dụng theo tin tuyển dụng
     */
    public function getRecommendedCandidates(Request $req, $id)
    {
        $job = Job::with(['skills', 'industries'])->findOrFail($id);

        $jobSkills = $job->skills->pluck('name')->map(function ($s) {
            return strtolower(trim($s));
        })->filter()->values()->toArray();

        $jobYoe = (int) $job->yoe;

        $candidates = Candidate::with(['skills', 'experiences', 'educations'])->get();
        $scoredCandidates = [];

        foreach ($candidates as $cand) {
            $candSkills = $cand->skills->pluck('name')->map(function ($s) {
                return strtolower(trim($s));
            })->filter()->values()->toArray();

            $matchedSkills = [];
            foreach ($jobSkills as $js) {
                foreach ($candSkills as $cs) {
                    if ($cs === $js || str_contains($cs, $js) || str_contains($js, $cs)) {
                        $matchedSkills[] = $cs;
                        break;
                    }
                }
            }
            $matchedSkills = array_unique($matchedSkills);

            $jobSkillCount = count($jobSkills);
            if ($jobSkillCount > 0) {
                $skillScore = count($matchedSkills) / $jobSkillCount;
            } else {
                $skillScore = count($candSkills) > 0 ? 0.6 : 0.7;
            }

            $candYoe = 0;
            foreach ($cand->experiences as $exp) {
                if ($exp->start_date && $exp->end_date) {
                    $start = Carbon::parse($exp->start_date);
                    $end = Carbon::parse($exp->end_date);
                    $candYoe += max(0, $start->diffInMonths($end) / 12);
                }
            }

            if ($jobYoe <= 0) {
                $expScore = 1.0;
            } elseif ($candYoe >= $jobYoe) {
                $expScore = 1.0;
            } else {
                $expScore = max(0.2, $candYoe / $jobYoe);
            }

            $totalScore = round(($skillScore * 0.65 + $expScore * 0.35) * 100);

            $candData = $cand->toArray();
            $candData['match_score'] = min(100, max(15, $totalScore));
            $candData['matched_skills'] = array_values($matchedSkills);
            $candData['total_yoe'] = round($candYoe, 1);

            $scoredCandidates[] = $candData;
        }

        usort($scoredCandidates, function ($a, $b) {
            return $b['match_score'] <=> $a['match_score'];
        });

        return response()->json($scoredCandidates);
    }

    public function getStats()
    {
        $industries = Industry::withCount([
            'jobs' => function ($query) {
                $query->where('is_active', 1);
            }
        ])->orderByDesc('jobs_count')->get();

        return response()->json([
            'total_candidates' => Candidate::count(),
            'total_jobs' => Job::where('is_active', 1)->count(),
            'total_employers' => Employer::where('is_active', 1)->count(),
            'industries' => $industries,
        ]);
    }
}
