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

