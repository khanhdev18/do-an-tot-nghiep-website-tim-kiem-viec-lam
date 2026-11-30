# Đồ Án Tốt Nghiệp — Website Tìm Kiếm Việc Làm

**Đồ án tốt nghiệp: Website tìm kiếm việc làm & quản lý tuyển dụng**, kết nối **Ứng viên** và **Nhà tuyển dụng**, xây dựng theo kiến trúc tách biệt **Frontend (ReactJS)** và **Backend (Laravel REST API + MySQL)**.

---

## 1. Project Overview
Dự án cung cấp đầy đủ quy trình tuyển dụng từ tìm kiếm việc làm, gợi ý việc làm gần bạn, tạo/quản lý CV trực tuyến, ứng tuyển nhanh cho đến cổng quản trị chiến dịch và phễu tuyển dụng dành cho Nhà tuyển dụng.

## 2. Live Demo & Repository
- **Frontend (Local Dev):** `http://localhost:3000`
- **Backend API (Local Dev):** `http://127.0.0.1:8000/api`
- **GitHub Repository:** `https://github.com/khanhdev18/do-an-tot-nghiep-website-tim-kiem-viec-lam`

## 3. Screenshots
> Đặt ảnh chụp màn hình thực tế vào `docs/screenshots/` để hiển thị trực tiếp trên GitHub:
- `docs/screenshots/homepage.png` — Trang chủ & Thống kê thị trường việc làm
- `docs/screenshots/job-search.png` — Tìm kiếm việc làm & Việc làm gần bạn
- `docs/screenshots/job-detail.png` — Chi tiết việc làm & Ứng tuyển
- `docs/screenshots/employer-dashboard.png` — Bảng tin Nhà tuyển dụng (`/employer/app/tong-quan`)

## 4. Main Features

### Job Seeker (Ứng viên)
- Đăng ký, đăng nhập và hoàn thiện hồ sơ cá nhân (`/dang-ky`, `/dang-nhap`, `/hoan-thien-ho-so`).
- Trang chủ hiển thị thống kê thị trường việc làm theo thời gian thực (`/api/stats`), biểu đồ xu hướng 7 ngày & nhu cầu theo ngành nghề.
- Tìm kiếm & lọc việc làm theo từ khóa, địa điểm, ngành nghề, cấp bậc, hình thức làm việc (`/viec-lam`, `/viec-lam-gan-ban`).
- Xem chi tiết công việc tách rõ *Mô tả công việc*, *Yêu cầu ứng viên*, *Quyền lợi* (`/viec-lam/:id`), so sánh việc làm (`/so-sanh-viec-lam`).
- Xem danh sách công ty & chi tiết trang công ty (`/cong-ty`, `/cong-ty/:id`).
- Quản lý tài khoản ứng viên (`/viec-lam-da-luu`, `/tai-khoan/viec-lam-da-ung-tuyen`, `/tai-khoan/viec-lam-phu-hop`, `/tai-khoan/cv-cua-toi`, `/tai-khoan/cong-ty-dang-theo-doi`, `/tai-khoan/cai-dat-bao-mat`, `/tai-khoan/doi-mat-khau`).

### Employer (Nhà tuyển dụng)
- **Bảng tin (`/employer/app/tong-quan`)**: Banner tổng quan, 4 thẻ KPI, biểu đồ xu hướng hồ sơ 7 ngày, phễu tuyển dụng 4 tầng, tin tuyển dụng gần đây, ứng viên mới nhất, Huy hiệu Sấm Chớp và danh sách việc cần xử lý.
- **Chiến dịch tuyển dụng (`/employer/app/chien-dich`)**: Theo dõi, tạo mới, bật/tạm dừng chiến dịch.
- **Tin tuyển dụng (`/employer/app/tin-tuyen-dung`)**: Đăng tin mới, chỉnh sửa, đóng/mở tin tuyển dụng.
- **Trang công ty (`/employer/app/trang-cong-ty`)**: Cập nhật hồ sơ doanh nghiệp.
- **Quản lý CV**: Hồ sơ ứng tuyển (`/employer/app/ho-so-ung-tuyen`), Tìm ứng viên AI Match (`/employer/app/tim-ung-vien`), Kho ứng viên tiềm năng (`/employer/app/kho-ung-vien`), Ứng viên bị chặn (`/employer/app/ung-vien-bi-chan`).
- **Tài khoản & Hệ thống**: Lịch sử hoạt động (`/employer/app/lich-su-hoat-dong`), Cài đặt tài khoản (`/employer/app/cai-dat/thong-tin-tai-khoan`), Thông báo hệ thống (`/employer/app/thong-bao`).

## 5. Technology Stack
- **Frontend:** ReactJS, React Router v6, Redux Toolkit, Axios, React Bootstrap, React Icons, React Toastify
- **Backend:** PHP 8+, Laravel Framework, JWT Auth (`tymon/jwt-auth`), Eloquent ORM
- **Database:** MySQL (`recruitment`)

## 6. Project Structure
```text
job-search-website/
├── frontend/                  # ReactJS SPA (Ứng viên & Nhà tuyển dụng)
│   ├── public/
│   ├── src/
│   │   ├── api/               # Axios clients & API services
│   │   ├── redux/             # Redux slices (auth, employerAuth)
│   │   └── view/
│   │       ├── candidate/     # Trang chủ, Việc làm, Công ty, Hồ sơ ứng viên
│   │       └── employer/      # Bảng tin, Chiến dịch, Tin tuyển dụng, Quản lý CV
│   ├── .env.example
│   └── package.json
├── backend/                   # Laravel RESTful API
│   ├── app/
│   │   ├── Http/Controllers/  # Auth, Candidate, Employer, Job, Skill, ...
│   │   └── Models/
│   ├── database/seeders/      # Seeders ngành nghề, doanh nghiệp, việc làm
│   ├── routes/api.php
│   └── .env.example
├── database/                  # SQL schema & seed scripts
│   ├── recruitment.sql
│   ├── seed_skills.sql
│   └── update_types_levels.sql
├── docs/
│   ├── screenshots/           # Ảnh chụp màn hình giao diện
│   └── GITHUB_PROFILE_README.md
├── .gitignore
├── LICENSE
└── README.md
```

## 7. Installation & Setup

### 7.1. Database (MySQL)
1. Tạo database tên `recruitment` trong MySQL / phpMyAdmin.
2. Import file `database/recruitment.sql` (và chạy thêm `database/seed_skills.sql`, `database/update_types_levels.sql` nếu cần dữ liệu danh mục đầy đủ).

### 7.2. Backend (Laravel)
```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
php artisan jwt:secret
# Cập nhật DB_DATABASE=recruitment, DB_USERNAME=root, DB_PASSWORD=... trong .env
php artisan serve --port=8000
```

### 7.3. Frontend (ReactJS)
```bash
cd frontend
cp .env.example .env
npm install
npm start
```
Truy cập `http://localhost:3000`.

## 8. Key API Endpoints
- `GET /api/stats` — Thống kê thị trường việc làm, tăng trưởng 7 ngày & nhu cầu theo ngành nghề
- `GET /api/jobs`, `GET /api/jobs/{id}`, `GET /api/jobs/{id}/getRecommendedCandidates`
- `GET /api/companies`, `GET /api/companies/{id}/getByID`, `GET /api/companies/{id}/getJobList`
- `GET /api/companies/getCandidateList`, `POST /api/companies/processApplying`
- `POST /api/login`, `POST /api/register`, `GET /api/me`

## 9. Security Notes
- Không commit file `.env`, `node_modules/`, `vendor/` hoặc mật khẩu thật lên GitHub.
- Luôn cấu hình thông qua `.env` dựa trên `.env.example`.

## 10. Author & License
- **Author:** Lê Duy Khánh ([khanhdev18](https://github.com/khanhdev18))
- **License:** [MIT License](LICENSE)

