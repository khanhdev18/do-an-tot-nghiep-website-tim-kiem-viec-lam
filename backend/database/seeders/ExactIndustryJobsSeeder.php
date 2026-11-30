<?php

namespace Database\Seeders;

use App\Models\Employer;
use App\Models\Industry;
use App\Models\Job;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ExactIndustryJobsSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Chuẩn hóa tên 8 ngành nghề nổi bật trong bảng industries
        $renameMap = [
            2 => 'Công nghệ thông tin',
            11 => 'Kinh doanh / Bán hàng',
            9 => 'Nhân sự / Hành chính',
            14 => 'Marketing / PR / Quảng cáo',
            7 => 'Thiết kế / Sáng tạo',
        ];
        foreach ($renameMap as $id => $newName) {
            DB::table('industries')->where('id', $id)->update(['name' => $newName]);
        }

        // Tạo thêm các ngành chưa có trong 8 ngành chuẩn
        $ensureIndustries = [
            'Kỹ thuật / Sản xuất',
            'Kế toán / Kiểm toán / Thuế',
            'Chăm sóc khách hàng',
        ];
        foreach ($ensureIndustries as $indName) {
            $exists = DB::table('industries')->where('name', $indName)->exists();
            if (!$exists) {
                $nextId = ((int) DB::table('industries')->max('id')) + 1;
                DB::table('industries')->insert([
                    'id' => $nextId,
                    'name' => $indName,
                ]);
            }
        }

        // 2. Cấu hình số lượng việc làm mục tiêu đúng theo yêu cầu
        $targets = [
            'Công nghệ thông tin' => [
                'target' => 71,
                'titles' => [
                    'Lập trình viên Frontend ReactJS', 'Lập trình viên Backend Laravel / PHP',
                    'Fullstack Developer (Node.js & React)', 'Kỹ sư Phần mềm Python / Django',
                    'Lập trình viên Java Spring Boot', 'Lập trình viên Mobile Flutter',
                    'Kỹ sư DevOps / Cloud AWS', 'Chuyên viên Kiểm thử Phần mềm (QA/QC)',
                    'Kỹ sư Dữ liệu (Data Engineer)', 'Lập trình viên .NET Core / C#',
                    'Chuyên viên Phân tích Nghiệp vụ (IT BA)', 'Lập trình viên VueJS / TypeScript',
                ],
                'skills' => [1, 2, 3, 6, 7, 8, 9, 11, 21, 25, 26],
                'min_sal' => 15, 'max_sal' => 35,
            ],
            'Kinh doanh / Bán hàng' => [
                'target' => 23,
                'titles' => [
                    'Nhân viên Kinh doanh B2B', 'Chuyên viên Phát triển Thị trường',
                    'Sales Executive (Kênh Doanh nghiệp)', 'Trưởng nhóm Kinh doanh Khu vực',
                    'Chuyên viên Tư vấn Giải pháp Doanh nghiệp', 'Nhân viên Bán hàng Kênh MT/GT',
                ],
                'skills' => [40, 41, 42, 51, 52],
                'min_sal' => 12, 'max_sal' => 28,
            ],
            'Nhân sự / Hành chính' => [
                'target' => 22,
                'titles' => [
                    'Chuyên viên Tuyển dụng Nhân sự (HR)', 'Chuyên viên Tiền lương & Phúc lợi (C&B)',
                    'Nhân viên Hành chính Văn phòng', 'Trưởng phòng Nhân sự (HR Manager)',
                    'Chuyên viên Đào tạo & Phát triển Nhân tài', 'IT Recruiter (Tuyển dụng Công nghệ)',
                ],
                'skills' => [45, 44, 46, 51, 52],
                'min_sal' => 10, 'max_sal' => 22,
            ],
            'Kỹ thuật / Sản xuất' => [
                'target' => 21,
                'titles' => [
                    'Kỹ sư Vận hành & Bảo trì Thiết bị', 'Kỹ sư Quản lý Chất lượng Sản xuất (QC)',
                    'Kỹ sư Cải tiến Quy trình (IE)', 'Giám sát Xưởng Sản xuất',
                    'Kỹ thuật viên Tự động hóa PLC', 'Chuyên viên An toàn Lao động (EHS)',
                ],
                'skills' => [31, 44, 51, 53, 54],
                'min_sal' => 12, 'max_sal' => 24,
            ],
            'Marketing / PR / Quảng cáo' => [
                'target' => 17,
                'titles' => [
                    'Digital Marketing Executive', 'Chuyên viên SEO & Content Marketing',
                    'Performance Marketing (Facebook / Google Ads)', 'Social Media Manager',
                    'Brand Marketing Specialist', 'Chuyên viên Truyền thông & PR',
                ],
                'skills' => [36, 37, 38, 39, 52],
                'min_sal' => 11, 'max_sal' => 22,
            ],
            'Kế toán / Kiểm toán / Thuế' => [
                'target' => 17,
                'titles' => [
                    'Kế toán Tổng hợp', 'Kế toán Thuế & Báo cáo Tài chính',
                    'Kế toán Công nợ & Thanh toán', 'Kiểm toán viên Nội bộ',
                    'Kế toán Kho & Giá thành', 'Kế toán Trưởng',
                ],
                'skills' => [43, 44, 46, 53],
                'min_sal' => 11, 'max_sal' => 25,
            ],
            'Chăm sóc khách hàng' => [
                'target' => 11,
                'titles' => [
                    'Nhân viên Chăm sóc Khách hàng', 'Chuyên viên Hỗ trợ Khách hàng Đa kênh',
                    'Tư vấn viên Dịch vụ Khách hàng', 'Trưởng nhóm Chăm sóc Khách hàng',
                    'Chuyên viên Tiếp nhận & Giải quyết Khiếu nại',
                ],
                'skills' => [41, 46, 51, 52],
                'min_sal' => 8, 'max_sal' => 15,
            ],
            'Thiết kế / Sáng tạo' => [
                'target' => 11,
                'titles' => [
                    'UI/UX Designer (Figma)', 'Chuyên viên Thiết kế Đồ họa (Graphic Designer)',
                    'Video Editor & Motion Graphics', 'Product Designer',
                    'Chuyên viên Thiết kế Thương hiệu & POSM',
                ],
                'skills' => [32, 33, 34, 35, 51],
                'min_sal' => 12, 'max_sal' => 25,
            ],
        ];

        $employerIds = Employer::where('is_active', 1)->pluck('id')->toArray();
        $locationIds = DB::table('locations')->pluck('id')->toArray();
        $validSkillIds = DB::table('jskills')->pluck('id')->toArray();

        if (empty($employerIds) || empty($locationIds)) {
            return;
        }

        $empIndex = 0;

        DB::transaction(function () use ($targets, $employerIds, $locationIds, $validSkillIds, &$empIndex) {
            foreach ($targets as $indName => $cfg) {
                $industry = Industry::where('name', $indName)->first();
                if (!$industry) continue;

                // Đếm số job active hiện có của ngành này
                $currentCount = DB::table('job_industry')
                    ->join('jobs', 'job_industry.job_id', '=', 'jobs.id')
                    ->where('job_industry.industry_id', $industry->id)
                    ->where('jobs.is_active', 1)
                    ->count();

                $needed = max(0, $cfg['target'] - $currentCount);

                for ($k = 0; $k < $needed; $k++) {
                    $empId = $employerIds[$empIndex % count($employerIds)];
                    $locId = $locationIds[$empIndex % count($locationIds)];
                    $empIndex++;

                    $title = $cfg['titles'][$k % count($cfg['titles'])];
                    $yoe = ($k % 4); // 0, 1, 2, 3 năm
                    $minSal = $cfg['min_sal'] + ($k % 4);
                    $maxSal = $cfg['max_sal'] + ($k % 5);

                    $job = Job::create([
                        'employer_id' => $empId,
                        'jtype_id' => ($k % 5) + 1, // Đa dạng Toàn thời gian, Hợp đồng, Thực tập, Part-time, Remote
                        'jlevel_id' => $yoe >= 2 ? 8 : ($yoe === 1 ? 2 : 7),
                        'jname' => $title,
                        'address' => 'Làm việc tại văn phòng công ty',
                        'amount' => ($k % 4) + 1,
                        'min_salary' => $minSal,
                        'max_salary' => $maxSal,
                        'yoe' => $yoe,
                        'description' => "MÔ TẢ CÔNG VIỆC:\n- Đảm nhận vị trí {$title} thuộc lĩnh vực {$indName}.\n- Phối hợp cùng đội ngũ để hoàn thành mục tiêu dự án đúng tiến độ.\n\nYÊU CẦU:\n- Có tinh thần học hỏi, trách nhiệm cao và kỹ năng chuyên môn phù hợp.\n\nQUYỀN LỢI:\n- Lương {$minSal} - {$maxSal} triệu VND, thưởng KPI, bảo hiểm đầy đủ.",
                        'expire_at' => Carbon::now()->addMonths(2)->format('Y-m-d'),
                        'is_hot' => ($k % 5 === 0) ? 1 : 0,
                        'is_active' => 1,
                    ]);

                    $job->industries()->sync([$industry->id]);
                    $job->locations()->sync([$locId]);

                    // Gán 3-4 kỹ năng phù hợp với ngành
                    $pickedSkills = array_values(array_intersect($cfg['skills'], $validSkillIds));
                    if (!empty($pickedSkills)) {
                        $slice = array_slice($pickedSkills, 0, min(4, count($pickedSkills)));
                        $job->skills()->sync($slice);
                    }
                }
            }
        });
    }
}

