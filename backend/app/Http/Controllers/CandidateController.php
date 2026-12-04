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
        $user = Auth::user();
        $candidate = Candidate::where('user_id', $user->id)->first();
        if (!$candidate) {
            $candidate = Candidate::create([
                'user_id' => $user->id,
                'email' => $user->email,
                'firstname' => '',
                'lastname' => '',
            ]);
        }

        return response()->json($candidate);
    }

    public function update(Request $req)
    {
        $userId = Auth::user()->id;
        $candidate = Candidate::where('user_id', $userId)->first();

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
        $authId = Auth::id() ?? $id;
        $candId = Candidate::where('user_id', $authId)->value('id') ?? $id;
        $ids = array_values(array_unique(array_filter([$candId, $id, $authId])));

        $jobs = Job::join('job_applying', 'jobs.id', '=', 'job_applying.job_id')
            ->join('employers', 'jobs.employer_id', '=', 'employers.id')
            ->whereIn('job_applying.candidate_id', $ids)
            ->select(
                'jobs.id',
                'jobs.jname',
                'jobs.employer_id',
                'jobs.min_salary',
                'jobs.max_salary',
                'employers.name',
                'employers.logo as employer_logo',
                'job_applying.cv_link',
                'job_applying.status',
                'job_applying.created_at',
                'job_applying.updated_at',
                DB::raw('DATE_FORMAT(job_applying.created_at, "%d/%m/%Y %H:%i") as postDate')
            )
            ->orderByDesc('job_applying.updated_at')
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