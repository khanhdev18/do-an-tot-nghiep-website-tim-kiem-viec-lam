-- Thêm dữ liệu kỹ năng phong phú cho bảng jskills
INSERT INTO `jskills` (`id`, `name`) VALUES
(1, 'JavaScript'),
(2, 'TypeScript'),
(3, 'ReactJS'),
(4, 'VueJS'),
(5, 'Angular'),
(6, 'Node.js'),
(7, 'PHP'),
(8, 'Laravel'),
(9, 'Python'),
(10, 'Django'),
(11, 'Java'),
(12, 'Spring Boot'),
(13, 'C#'),
(14, '.NET Core'),
(15, 'Flutter'),
(16, 'React Native'),
(17, 'HTML5/CSS3'),
(18, 'Tailwind CSS'),
(19, 'Bootstrap'),
(20, 'Next.js'),
(21, 'SQL / MySQL'),
(22, 'PostgreSQL'),
(23, 'MongoDB'),
(24, 'Redis'),
(25, 'Docker'),
(26, 'Git / GitHub'),
(27, 'DevOps / CI-CD'),
(28, 'AWS (Amazon Web Services)'),
(29, 'Data Analysis / Power BI'),
(30, 'Machine Learning / AI'),
(31, 'Manual / Automation Testing'),
(32, 'UI/UX Design'),
(33, 'Figma'),
(34, 'Adobe Photoshop'),
(35, 'Adobe Illustrator'),
(36, 'Digital Marketing'),
(37, 'SEO (Tối ưu công cụ tìm kiếm)'),
(38, 'Google Ads / Facebook Ads'),
(39, 'Content Marketing / Copywriting'),
(40, 'Bán hàng B2B / B2C'),
(41, 'Telesales / Chăm sóc khách hàng'),
(42, 'Kỹ năng đàm phán / Chốt sale'),
(43, 'Kế toán tổng hợp / Kế toán thuế'),
(44, 'Excel nâng cao (VLOOKUP, PivotTable)'),
(45, 'Quản trị nhân sự / Tuyển dụng'),
(46, 'Tiếng Anh giao tiếp'),
(47, 'Tiếng Anh thương mại (IELTS / TOEIC)'),
(48, 'Tiếng Nhật (N3 / N2)'),
(49, 'Tiếng Trung (HSK)'),
(50, 'Tiếng Hàn (TOPIK)'),
(51, 'Kỹ năng làm việc nhóm (Teamwork)'),
(52, 'Kỹ năng giao tiếp & Thuyết trình'),
(53, 'Quản lý thời gian & Giải quyết vấn đề'),
(54, 'Quản lý dự án (Agile / Scrum)')
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

-- Gán kỹ năng mẫu cho các tin tuyển dụng hiện có (bảng job_skill)
INSERT INTO `job_skill` (`job_id`, `skill_id`) VALUES
(1, 1), (1, 3), (1, 6), (1, 26),
(2, 7), (2, 8), (2, 21), (2, 26),
(3, 9), (3, 21), (3, 29), (3, 46),
(4, 32), (4, 33), (4, 34), (4, 51),
(5, 36), (5, 37), (5, 38), (5, 39)
ON DUPLICATE KEY UPDATE `job_id`=`job_id`;

-- Gán kỹ năng mẫu cho ứng viên hiện có (bảng skills)
INSERT INTO `skills` (`candidate_id`, `name`, `proficiency`) VALUES
(1, 'ReactJS', 4),
(1, 'JavaScript', 5),
(1, 'HTML5/CSS3', 4),
(1, 'Node.js', 3),
(1, 'Git / GitHub', 4),
(1, 'Tiếng Anh giao tiếp', 3),
(2, 'PHP', 4),
(2, 'Laravel', 4),
(2, 'SQL / MySQL', 4),
(2, 'JavaScript', 3),
(2, 'Kỹ năng làm việc nhóm (Teamwork)', 4),
(3, 'Python', 4),
(3, 'Django', 3),
(3, 'Data Analysis / Power BI', 4),
(3, 'SQL / MySQL', 4),
(3, 'Tiếng Anh thương mại (IELTS / TOEIC)', 4)
ON DUPLICATE KEY UPDATE `proficiency`=VALUES(`proficiency`);



-- Cập nhật và bổ sung phong phú các Hình thức việc làm (jtypes)
INSERT INTO `jtypes` (`id`, `name`) VALUES
(1, 'Toàn thời gian (Chính thức)'),
(2, 'Hợp đồng / Dự án (Contract)'),
(3, 'Thực tập sinh (Internship)'),
(4, 'Bán thời gian (Part-time)'),
(5, 'Làm việc từ xa (Remote / Work from home)'),
(6, 'Linh hoạt (Hybrid - Văn phòng & Từ xa)'),
(7, 'Cộng tác viên (Freelance / Collaborator)'),
(8, 'Thời vụ / Làm việc theo ca (Shift work)'),
(9, 'Việc làm theo giờ (Hourly job)')
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

-- Cập nhật và bổ sung phong phú các Cấp bậc việc làm (jlevels)
INSERT INTO `jlevels` (`id`, `name`) VALUES
(1, 'Thực tập sinh (Intern)'),
(2, 'Nhân viên (Junior / 1 - 2 năm KN)'),
(3, 'Trưởng nhóm / Giám sát (Team Leader / Supervisor)'),
(4, 'Trưởng phòng / Quản lý (Manager)'),
(5, 'Quản lý cấp cao / Giám đốc chi nhánh (Senior Manager)'),
(6, 'Điều hành cấp cao (C-Level: CEO / CTO / CFO / CMO)'),
(7, 'Mới tốt nghiệp / Chưa có kinh nghiệm (Fresher)'),
(8, 'Nhân viên có kinh nghiệm (Middle / 2 - 4 năm KN)'),
(9, 'Chuyên viên cao cấp (Senior / 5+ năm KN)'),
(10, 'Chuyên gia / Trưởng kỹ thuật (Lead / Specialist / Architect)'),
(11, 'Giám đốc chuyên môn / Giám đốc khối (Director / Head of Department)'),
(12, 'Phó Tổng Giám đốc (Vice President - VP)'),
(13, 'Cố vấn cấp cao / Chuyên gia tư vấn (Senior Advisor / Consultant)')
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);
