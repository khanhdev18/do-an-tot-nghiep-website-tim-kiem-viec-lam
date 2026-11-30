<?php

namespace Database\Seeders;

use App\Models\Employer;
use App\Models\Job;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class EmployerBulkSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Đảm bảo company2..company10 có mật khẩu đúng định dạng company{N}@12345
        for ($i = 2; $i <= 10; $i++) {
            $email = "company{$i}@gmail.com";
            $user = User::where('email', $email)->first();
            if ($user) {
                $user->password = Hash::make("company{$i}@12345");
                $user->role = 2;
                $user->save();
            }
        }

        // Danh sách 30 doanh nghiệp mới phù hợp đa dạng lĩnh vực trên website
        $companiesData = [
            ['name' => 'Công ty Cổ phần Công nghệ FinTech Việt', 'field' => 'Fintech', 'city' => 'Hồ Chí Minh', 'loc_id' => 2, 'ind_id' => 1, 'job' => 'Lập trình viên Backend Laravel / Fintech', 'yoe' => 2, 'min' => 18, 'max' => 30, 'skills' => [7, 8, 21, 26]],
            ['name' => 'Công ty TNHH Thương mại Điện tử NovaShop', 'field' => 'Thương mại điện tử', 'city' => 'Hà Nội', 'loc_id' => 1, 'ind_id' => 2, 'job' => 'Chuyên viên Vận hành Sàn TMĐT', 'yoe' => 1, 'min' => 12, 'max' => 18, 'skills' => [36, 37, 40, 44]],
            ['name' => 'Agency Sáng tạo BlueWave Digital', 'field' => 'Agency (Marketing/Advertising)', 'city' => 'Đà Nẵng', 'loc_id' => 3, 'ind_id' => 3, 'job' => 'Marketing Executive (Google & Facebook Ads)', 'yoe' => 1, 'min' => 10, 'max' => 16, 'skills' => [36, 38, 39, 52]],
            ['name' => 'Studio Thiết kế PixelCraft Việt Nam', 'field' => 'Agency (Design/Development)', 'city' => 'Hồ Chí Minh', 'loc_id' => 2, 'ind_id' => 1, 'job' => 'UI/UX Designer (Figma / Web App)', 'yoe' => 2, 'min' => 15, 'max' => 25, 'skills' => [32, 33, 34, 51]],
            ['name' => 'Tập đoàn Bán lẻ FMCG An Thịnh', 'field' => 'Bán lẻ - Hàng tiêu dùng - FMCG', 'city' => 'Hà Nội', 'loc_id' => 1, 'ind_id' => 2, 'job' => 'Chuyên viên Kinh doanh B2B / Kênh MT', 'yoe' => 2, 'min' => 14, 'max' => 24, 'skills' => [40, 42, 52, 53]],
            ['name' => 'Công ty Cổ phần Viễn thông SkyNet', 'field' => 'Viễn thông', 'city' => 'Đà Nẵng', 'loc_id' => 3, 'ind_id' => 1, 'job' => 'Kỹ sư Hệ thống Mạng & Cloud DevOps', 'yoe' => 2, 'min' => 18, 'max' => 28, 'skills' => [25, 27, 28, 46]],
            ['name' => 'Ngân hàng Số DigiBank Việt Nam', 'field' => 'Tài chính - Ngân hàng', 'city' => 'Hồ Chí Minh', 'loc_id' => 2, 'ind_id' => 4, 'job' => 'Chuyên viên Phân tích Dữ liệu Tài chính', 'yoe' => 2, 'min' => 20, 'max' => 32, 'skills' => [9, 21, 29, 44]],
            ['name' => 'Công ty TNHH Điện tử SmartTech Vina', 'field' => 'Sản xuất - Điện tử', 'city' => 'Hà Nội', 'loc_id' => 1, 'ind_id' => 5, 'job' => 'Kỹ sư Kiểm thử Chất lượng (QA/QC)', 'yoe' => 1, 'min' => 12, 'max' => 19, 'skills' => [31, 46, 51, 53]],
            ['name' => 'Công ty Phần mềm CloudBase Solutions', 'field' => 'Công nghệ thông tin', 'city' => 'Đà Nẵng', 'loc_id' => 3, 'ind_id' => 1, 'job' => 'Frontend Developer (ReactJS / TypeScript)', 'yoe' => 2, 'min' => 16, 'max' => 28, 'skills' => [1, 2, 3, 17, 26]],
            ['name' => 'Công ty Cổ phần AI DataLabs', 'field' => 'Công nghệ thông tin', 'city' => 'Hồ Chí Minh', 'loc_id' => 2, 'ind_id' => 1, 'job' => 'Kỹ sư Python & Machine Learning', 'yoe' => 2, 'min' => 22, 'max' => 38, 'skills' => [9, 22, 29, 30]],
            ['name' => 'Công ty Logistics Giao Hàng Siêu Tốc', 'field' => 'Đa ngành', 'city' => 'Hà Nội', 'loc_id' => 1, 'ind_id' => 2, 'job' => 'Điều phối viên Vận hành Kho vận', 'yoe' => 1, 'min' => 10, 'max' => 15, 'skills' => [44, 51, 53]],
            ['name' => 'Công ty Cổ phần Kiểm toán & Thuế Minh Tâm', 'field' => 'Tài chính - Ngân hàng', 'city' => 'Hồ Chí Minh', 'loc_id' => 2, 'ind_id' => 4, 'job' => 'Kế toán Tổng hợp & Quyết toán Thuế', 'yoe' => 2, 'min' => 14, 'max' => 22, 'skills' => [43, 44, 46]],
            ['name' => 'Công ty Truyền thông Đa phương tiện MediaHub', 'field' => 'Agency (Marketing/Advertising)', 'city' => 'Hà Nội', 'loc_id' => 1, 'ind_id' => 3, 'job' => 'Content Creator & SEO Specialist', 'yoe' => 1, 'min' => 10, 'max' => 16, 'skills' => [36, 37, 39, 52]],
            ['name' => 'Công ty TNHH Giải pháp Nhân sự TalentBridge', 'field' => 'Đa ngành', 'city' => 'Hồ Chí Minh', 'loc_id' => 2, 'ind_id' => 6, 'job' => 'Chuyên viên Tuyển dụng IT (IT Recruiter)', 'yoe' => 1, 'min' => 12, 'max' => 20, 'skills' => [45, 46, 52]],
            ['name' => 'Công ty Cổ phần Công nghệ Giáo dục EduSpark', 'field' => 'Công nghệ thông tin', 'city' => 'Hà Nội', 'loc_id' => 1, 'ind_id' => 1, 'job' => 'Fullstack Developer (Node.js & ReactJS)', 'yoe' => 2, 'min' => 18, 'max' => 30, 'skills' => [1, 3, 6, 23, 26]],
            ['name' => 'Công ty TNHH Chăm sóc Sức khỏe MediCare+', 'field' => 'Đa ngành', 'city' => 'Đà Nẵng', 'loc_id' => 3, 'ind_id' => 6, 'job' => 'Nhân viên Chăm sóc Khách hàng & Tư vấn', 'yoe' => 0, 'min' => 8, 'max' => 13, 'skills' => [41, 51, 52]],
            ['name' => 'Công ty Cổ phần Thanh toán Số PayFast', 'field' => 'Fintech', 'city' => 'Hồ Chí Minh', 'loc_id' => 2, 'ind_id' => 1, 'job' => 'Java Spring Boot Developer', 'yoe' => 3, 'min' => 22, 'max' => 35, 'skills' => [11, 12, 22, 24, 25]],
            ['name' => 'Công ty TNHH Phần mềm Di động AppWorks', 'field' => 'Công nghệ thông tin', 'city' => 'Đà Nẵng', 'loc_id' => 3, 'ind_id' => 1, 'job' => 'Mobile Developer (Flutter / React Native)', 'yoe' => 1, 'min' => 14, 'max' => 24, 'skills' => [15, 16, 26, 46]],
            ['name' => 'Công ty Cổ phần Chứng khoán & Đầu tư VietCapital', 'field' => 'Tài chính - Ngân hàng', 'city' => 'Hà Nội', 'loc_id' => 1, 'ind_id' => 4, 'job' => 'Chuyên viên Tư vấn Đầu tư Tài chính', 'yoe' => 1, 'min' => 15, 'max' => 30, 'skills' => [40, 42, 46, 52]],
            ['name' => 'Công ty TNHH Thời trang & Bán lẻ StyleZone', 'field' => 'Bán lẻ - Hàng tiêu dùng - FMCG', 'city' => 'Hồ Chí Minh', 'loc_id' => 2, 'ind_id' => 2, 'job' => 'Trưởng nhóm Kinh doanh Bán lẻ', 'yoe' => 3, 'min' => 16, 'max' => 26, 'skills' => [40, 42, 51, 54]],
            ['name' => 'Công ty Cổ phần An ninh Mạng CyberShield', 'field' => 'Công nghệ thông tin', 'city' => 'Hà Nội', 'loc_id' => 1, 'ind_id' => 1, 'job' => 'Kỹ sư .NET Core & Bảo mật Hệ thống', 'yoe' => 2, 'min' => 20, 'max' => 32, 'skills' => [13, 14, 21, 25]],
            ['name' => 'Công ty TNHH Sản xuất Linh kiện TechParts', 'field' => 'Sản xuất - Điện tử', 'city' => 'Đà Nẵng', 'loc_id' => 3, 'ind_id' => 5, 'job' => 'Kỹ sư Quản lý Sản xuất & Cải tiến', 'yoe' => 2, 'min' => 14, 'max' => 22, 'skills' => [44, 48, 53, 54]],
            ['name' => 'Công ty Cổ phần Bất động sản HomeLand', 'field' => 'Đa ngành', 'city' => 'Hồ Chí Minh', 'loc_id' => 2, 'ind_id' => 2, 'job' => 'Chuyên viên Kinh doanh Bất động sản', 'yoe' => 0, 'min' => 12, 'max' => 35, 'skills' => [40, 41, 42, 52]],
            ['name' => 'Công ty TNHH Du lịch & Lữ hành VietTravel Pro', 'field' => 'Đa ngành', 'city' => 'Đà Nẵng', 'loc_id' => 3, 'ind_id' => 3, 'job' => 'Nhân viên Điều hành Tour & CSKH Tiếng Anh', 'yoe' => 1, 'min' => 10, 'max' => 16, 'skills' => [41, 46, 47, 52]],
            ['name' => 'Công ty Cổ phần Hạ tầng Viễn thông NetCore', 'field' => 'Công nghệ - Viễn thông', 'city' => 'Hà Nội', 'loc_id' => 1, 'ind_id' => 1, 'job' => 'Lập trình viên VueJS / Next.js', 'yoe' => 2, 'min' => 15, 'max' => 26, 'skills' => [1, 4, 18, 20, 26]],
            ['name' => 'Công ty TNHH Thương mại Quốc tế GlobalLink', 'field' => 'Thương mại điện tử', 'city' => 'Hồ Chí Minh', 'loc_id' => 2, 'ind_id' => 2, 'job' => 'Nhân viên Xuất nhập khẩu & Mua hàng', 'yoe' => 1, 'min' => 12, 'max' => 18, 'skills' => [44, 47, 49, 53]],
            ['name' => 'Công ty Cổ phần Thiết kế Nội thất ArchiStudio', 'field' => 'Agency (Design/Development)', 'city' => 'Hà Nội', 'loc_id' => 1, 'ind_id' => 3, 'job' => 'Chuyên viên Thiết kế Đồ họa 2D/3D', 'yoe' => 1, 'min' => 12, 'max' => 20, 'skills' => [32, 34, 35, 51]],
            ['name' => 'Công ty TNHH Nông nghiệp Công nghệ cao GreenFarm', 'field' => 'Đa ngành', 'city' => 'Đà Nẵng', 'loc_id' => 3, 'ind_id' => 2, 'job' => 'Kế toán Kho & Hành chính Nhân sự', 'yoe' => 1, 'min' => 9, 'max' => 14, 'skills' => [43, 44, 45]],
            ['name' => 'Công ty Cổ phần Game & Giải trí VStar Studio', 'field' => 'Công nghệ thông tin', 'city' => 'Hồ Chí Minh', 'loc_id' => 2, 'ind_id' => 1, 'job' => 'Game Tester / Automation QA', 'yoe' => 1, 'min' => 12, 'max' => 20, 'skills' => [31, 46, 51]],
            ['name' => 'Công ty TNHH Tư vấn Chiến lược BizGrowth', 'field' => 'Agency (Marketing/Advertising)', 'city' => 'Hà Nội', 'loc_id' => 1, 'ind_id' => 3, 'job' => 'Project Manager (Agile / Scrum)', 'yoe' => 3, 'min' => 22, 'max' => 35, 'skills' => [47, 52, 53, 54]],
        ];

        $now = Carbon::now();
        $colors = ['#0099cc', '#0d6efd', '#007399', '#0a58ca', '#198754', '#00668a'];
        $nextEmpId = ((int) Employer::max('id')) + 1;

        DB::transaction(function () use ($companiesData, $now, $colors, &$nextEmpId) {
            foreach ($companiesData as $index => $item) {
                $num = 11 + $index; // company11@gmail.com -> company40@gmail.com
                $email = "company{$num}@gmail.com";
                $password = "company{$num}@12345";

                $user = User::where('email', $email)->first();
                if (!$user) {
                    $user = User::create([
                        'email' => $email,
                        'password' => Hash::make($password),
                        'role' => 2,
                        'is_active' => 1,
                    ]);
                } else {
                    $user->password = Hash::make($password);
                    $user->role = 2;
                    $user->is_active = 1;
                    $user->save();
                }

                // Tạo logo SVG chữ cái đầu sạch đẹp, không bao giờ lỗi 404
                $words = preg_split('/\s+/', trim($item['name']));
                $initials = mb_strtoupper(mb_substr(end($words), 0, 2));
                $bgColor = $colors[$index % count($colors)];
                $svg = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><rect width="120" height="120" rx="18" fill="' . $bgColor . '"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="40" font-weight="bold">' . $initials . '</text></svg>';
                $logoDataUri = 'data:image/svg+xml;base64,' . base64_encode($svg);

                $employer = Employer::where('user_id', $user->id)->first();
                if (!$employer) {
                    $employer = Employer::create([
                        'id' => $nextEmpId++,
                        'user_id' => $user->id,
                        'name' => $item['name'],
                        'address' => 'Khu trung tâm, ' . $item['city'],
                        'min_employees' => 50,
                        'max_employees' => 250,
                        'contact_name' => 'Phòng Nhân sự',
                        'phone' => '09' . str_pad((string)(10000000 + $num * 12345), 8, '0', STR_PAD_LEFT),
                        'website' => "https://company{$num}.vn",
                        'description' => "{$item['name']} là doanh nghiệp hoạt động nổi bật trong lĩnh vực {$item['field']}. Chúng tôi luôn tìm kiếm nhân tài năng động, sáng tạo và sẵn sàng đồng hành phát triển bền vững.",
                        'logo' => $logoDataUri,
                        'is_hot' => $index < 6 ? 1 : 0,
                        'is_active' => 1,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                }

                // Gán địa điểm công ty
                $existsLoc = DB::table('employer_location')
                    ->where('employer_id', $employer->id)
                    ->where('location_id', $item['loc_id'])
                    ->exists();
                if (!$existsLoc) {
                    DB::table('employer_location')->insert([
                        'employer_id' => $employer->id,
                        'location_id' => $item['loc_id'],
                    ]);
                }

                // Tạo 1 tin tuyển dụng mẫu cho mỗi công ty mới (nếu chưa có)
                $existingJob = Job::where('employer_id', $employer->id)->first();
                if (!$existingJob) {
                    $job = Job::create([
                        'employer_id' => $employer->id,
                        'jtype_id' => ($index % 4) + 1, // Đa dạng Toàn thời gian, Hợp đồng, Thực tập, Part-time
                        'jlevel_id' => $item['yoe'] >= 2 ? 8 : 2,
                        'jname' => $item['job'],
                        'address' => 'Văn phòng chính tại ' . $item['city'],
                        'amount' => 3,
                        'min_salary' => $item['min'],
                        'max_salary' => $item['max'],
                        'yoe' => $item['yoe'],
                        'description' => "MÔ TẢ CÔNG VIỆC:\n- Tham gia phát triển và vận hành các dự án trọng điểm trong lĩnh vực {$item['field']} tại {$item['name']}.\n\nYÊU CẦU CÔNG VIỆC:\n- Có tinh thần trách nhiệm, chủ động trong công việc và kỹ năng chuyên môn liên quan.\n\nQUYỀN LỢI:\n- Mức lương cạnh tranh {$item['min']} - {$item['max']} triệu VND, thưởng KPI và đầy đủ BHXH.",
                        'expire_at' => Carbon::now()->addMonths(2)->format('Y-m-d'),
                        'is_hot' => $index < 8 ? 1 : 0,
                        'is_active' => 1,
                    ]);

                    // Gán ngành nghề, địa điểm và kỹ năng cho job
                    $job->industries()->sync([$item['ind_id']]);
                    $job->locations()->sync([$item['loc_id']]);
                    $validSkills = DB::table('jskills')->whereIn('id', $item['skills'])->pluck('id')->toArray();
                    if (!empty($validSkills)) {
                        $job->skills()->sync($validSkills);
                    }
                }
            }
        });
    }
}
