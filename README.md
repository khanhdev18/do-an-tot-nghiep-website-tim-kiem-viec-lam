# Đồ Án Tốt Nghiệp — Website Tìm Kiếm Việc Làm

> **Đồ án tốt nghiệp:** Nền tảng tìm kiếm việc làm và quản lý tuyển dụng toàn diện kết nối **Ứng viên (Job Seeker)** và **Nhà tuyển dụng (Employer)**, xây dựng theo kiến trúc tách biệt **Frontend (ReactJS)** và **Backend (Laravel REST API + MySQL)**.

---

## 1. Project Overview
Website cung cấp giải pháp tuyển dụng trực tuyến hiện đại:
- **Ứng viên** có thể tìm kiếm việc làm thông minh, lọc theo địa điểm/ngành nghề/mức lương, xem việc làm gần bạn, tạo & quản lý CV trực tuyến, lưu việc làm, so sánh công việc và theo dõi trạng thái hồ sơ ứng tuyển.
- **Nhà tuyển dụng** có thể quản lý chiến dịch tuyển dụng, đăng tin tuyển dụng, xem biểu đồ thống kê & phễu tuyển dụng, sàng lọc CV ứng tuyển, tìm kiếm ứng viên phù hợp (AI Match), quản lý kho ứng viên tiềm năng và danh sách đen.

---

## 2. Live Demo
- **GitHub Repository:** https://github.com/khanhdev18/do-an-tot-nghiep-website-tim-kiem-viec-lam
- **Frontend (Local Development):** `http://localhost:3000`
- **Backend API (Local Development):** `http://127.0.0.1:8000/api`

---

## 3. Screenshots
> Đặt các ảnh chụp màn hình thực tế vào thư mục `docs/screenshots/` để hiển thị trực tiếp trên GitHub:

| Màn hình | Đường dẫn ảnh |
| :--- | :--- |
| **1. Homepage (Trang chủ)** | `docs/screenshots/homepage.png` |
| **2. Job Search (Tìm kiếm việc làm)** | `docs/screenshots/job-search.png` |
| **3. Job Details (Chi tiết công việc)** | `docs/screenshots/job-detail.png` |
| **4. Employer Dashboard (Bảng tin NTD)** | `docs/screenshots/employer-dashboard.png` |

---

## 4. Main Features

### Job Seeker (Ứng viên)
- Đăng ký, đăng nhập và hoàn thiện hồ sơ cá nhân (`/dang-ky`, `/dang-nhap`, `/hoan-thien-ho-so`).
- Trang chủ hiển thị thống kê thị trường việc làm theo thời gian thực (`/api/stats`), biểu đồ xu hướng 7 ngày & nhu cầu theo ngành nghề.
- Tìm kiếm và lọc việc làm theo từ khóa, địa điểm, ngành nghề, cấp bậc, hình thức làm việc (`/viec-lam`, `/viec-lam-gan-ban`).
- Xem chi tiết công việc tách rõ *Mô tả công việc*, *Yêu cầu ứng viên*, *Quyền lợi* (`/viec-lam/:id`) và so sánh việc làm (`/so-sanh-viec-lam`).
- Xem danh sách công ty & chi tiết trang công ty (`/cong-ty`, `/cong-ty/:id`).
- Quản lý tài khoản: việc làm đã lưu, việc làm đã ứng tuyển, việc làm phù hợp, CV của tôi, công ty đang theo dõi, bảo mật & đổi mật khẩu (`/viec-lam-da-luu`, `/tai-khoan/*`).

### Employer (Nhà tuyển dụng)
- **Bảng tin (`/employer/app/tong-quan`):** 4 thẻ KPI, biểu đồ xu hướng hồ sơ 7 ngày, phễu tuyển dụng 4 tầng, tin tuyển dụng gần đây, ứng viên mới nhất, Huy hiệu Sấm Chớp và việc cần xử lý.
- **Chiến dịch & Tin tuyển dụng (`/employer/app/chien-dich`, `/employer/app/tin-tuyen-dung`):** Tạo, chỉnh sửa, bật/tạm dừng chiến dịch và tin tuyển dụng.
- **Quản lý CV (`/employer/app/ho-so-ung-tuyen`, `/employer/app/tim-ung-vien`):** Duyệt hồ sơ, cập nhật trạng thái (*Phù hợp*, *Phỏng vấn*, *Đã tuyển*, *Từ chối*), gợi ý ứng viên theo kỹ năng (AI Match).
- **Kho ứng viên & Danh sách đen (`/employer/app/kho-ung-vien`, `/employer/app/ung-vien-bi-chan`):** Lưu ứng viên tiềm năng, ghi chú và quản lý danh sách chặn.
- **Lịch sử, Cài đặt & Thông báo (`/employer/app/lich-su-hoat-dong`, `/employer/app/cai-dat/thong-tin-tai-khoan`, `/employer/app/thong-bao`).**

---

## 5. User Roles
| Vai trò | Quyền hạn chính |
| :--- | :--- |
| **Guest (Khách)** | Xem trang chủ, tìm kiếm việc làm, xem chi tiết công việc & công ty, xem cẩm nang nghề nghiệp. |
| **Candidate (Ứng viên)** | Tạo/quản lý CV, ứng tuyển việc làm, lưu tin, theo dõi công ty, cập nhật hồ sơ cá nhân. |
| **Employer (Nhà tuyển dụng)** | Quản lý hồ sơ công ty, đăng tin tuyển dụng, quản lý chiến dịch, duyệt hồ sơ & tìm ứng viên. |

---

## 6. Technology Stack
- **Frontend:** ReactJS, React Router v6, Redux Toolkit, Axios, React Bootstrap, React Icons, React Toastify
- **Backend:** PHP 8+, Laravel Framework, JWT Auth (`tymon/jwt-auth`), Eloquent ORM
- **Database:** MySQL (`recruitment`)
- **Tools:** Git, GitHub, VS Code, XAMPP

---

## 7. System Architecture
```mermaid
flowchart LR
    U[Ứng viên / Nhà tuyển dụng] --> FE[Frontend ReactJS\nlocalhost:3000]
    FE -->|REST API + JWT| BE[Backend Laravel API\n127.0.0.1:8000/api]
    BE -->|Eloquent ORM| DB[(MySQL Database\nrecruitment)]
```

### Cấu trúc thư mục dự án
```text
do-an-tot-nghiep-website-tim-kiem-viec-lam/
├── frontend/                  # Mã nguồn ReactJS (Ứng viên & Nhà tuyển dụng)
│   ├── src/api/               # Axios services
│   ├── src/redux/             # Redux slices
│   ├── src/view/candidate/    # Giao diện Ứng viên
│   ├── src/view/employer/     # Giao diện Nhà tuyển dụng
│   └── .env.example
├── backend/                   # Mã nguồn Laravel RESTful API
│   ├── app/Http/Controllers/  # Controllers xử lý nghiệp vụ
│   ├── app/Models/            # Eloquent Models
│   ├── database/seeders/      # Seeders dữ liệu mẫu
│   ├── routes/api.php         # Khai báo API routes
│   └── .env.example
├── database/                  # SQL schema & seed scripts
│   ├── recruitment.sql
│   ├── seed_skills.sql
│   └── update_types_levels.sql
├── docs/
│   ├── screenshots/           # Ảnh chụp màn hình thực tế
│   └── GITHUB_PROFILE_README.md
├── .gitignore
├── LICENSE
└── README.md
```

---

## 8. Installation

### Bước 1: Import Database (MySQL)
1. Tạo database tên `recruitment` trong MySQL / phpMyAdmin.
2. Import file `database/recruitment.sql` (và chạy thêm `database/seed_skills.sql`, `database/update_types_levels.sql`).

### Bước 2: Chạy Backend (Laravel)
```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
php artisan jwt:secret
# Cập nhật DB_DATABASE=recruitment, DB_USERNAME=root, DB_PASSWORD= trong .env
php artisan serve --port=8000
```

### Bước 3: Chạy Frontend (ReactJS)
```bash
cd frontend
cp .env.example .env
npm install
npm start
```
Mở trình duyệt tại `http://localhost:3000`.

---

## 9. API Documentation
| Method | Endpoint | Mô tả |
| :--- | :--- | :--- |
| `GET` | `/api/stats` | Thống kê thị trường việc làm, tăng trưởng 7 ngày & theo ngành |
| `GET` | `/api/jobs` | Danh sách & lọc việc làm |
| `GET` | `/api/jobs/{id}` | Chi tiết việc làm |
| `GET` | `/api/jobs/{id}/getRecommendedCandidates` | Gợi ý ứng viên phù hợp cho tin tuyển dụng |
| `GET` | `/api/companies` | Danh sách công ty |
| `GET` | `/api/companies/{id}/getJobList` | Danh sách tin tuyển dụng của công ty |
| `GET` | `/api/companies/getCandidateList` | Danh sách ứng viên ứng tuyển |
| `POST` | `/api/companies/processApplying` | Cập nhật trạng thái hồ sơ ứng tuyển |
| `POST` | `/api/login`, `/api/register` | Đăng nhập & Đăng ký tài khoản |

---

## 10. Author & License
- **Author:** Lê Duy Khánh — [@khanhdev18](https://github.com/khanhdev18)
- **License:** [MIT License](LICENSE)
