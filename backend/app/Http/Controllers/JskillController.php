<?php

namespace App\Http\Controllers;

use App\Models\Jskill;
use Illuminate\Http\Request;

class JskillController extends Controller
{
    public function index(Request $req)
    {
        $query = Jskill::query();

        if ($req->filled('keyword')) {
            $keyword = strtolower(trim($req->keyword));
            $query->whereRaw('LOWER(name) LIKE ?', ["%{$keyword}%"]);
        }

        $skills = $query->orderBy('name')->get();
        return response()->json($skills);
    }

    public function store(Request $req)
    {
        $req->validate([
            'name' => 'required|string|max:100',
        ]);

        $name = trim($req->name);
        $skill = Jskill::firstOrCreate(['name' => $name]);

        return response()->json($skill, 201);
    }
}
