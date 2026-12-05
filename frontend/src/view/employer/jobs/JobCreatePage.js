import { useEffect, useMemo, useRef, useState } from "react";
import {
  BsArrowLeft,
  BsCheckCircleFill,
  BsChevronUp,
  BsChevronDown,
  BsGeoAlt,
  BsPerson,
  BsHeart,
  BsFloppy,
  BsSend,
  BsXLg,
  BsStars,
  BsCheckLg,
} from "react-icons/bs";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import dayjs from "dayjs";
import jobApi from "../../../api/job";
import jtypeApi from "../../../api/jtype";
import jlevelApi from "../../../api/jlevel";
import industryApi from "../../../api/industry";
import locationApi from "../../../api/location";
import skillApi from "../../../api/skill";

const INDUSTRY_RULES = [
  {
    key: "banking",
    match: (n) => n.includes("ngân hàng"),
    levelLabels: {
      1: "Thực tập sinh Ngân hàng (Intern)",
      7: "Giao dịch viên tập sự / Mới tốt nghiệp (Fresher)",
      2: "Giao dịch viên (Teller) / Chuyên viên QHKH Cá nhân (PB)",
      8: "Chuyên viên QHKH Doanh nghiệp (RM) / Thẩm định Tín dụng",
      9: "Chuyên viên Quản lý Rủi ro / Kiểm soát viên cao cấp",
      3: "Kiểm soát viên / Trưởng nhóm Tín dụng",
      4: "Trưởng phòng Giao dịch (PGD) / Trưởng phòng Tín dụng",
      5: "Giám đốc Chi nhánh / Phó Giám đốc Chi nhánh",
      11: "Giám đốc Khối Khách hàng / Giám đốc Vùng",
    },
    skillKeywords: [
      "tín dụng", "huy động vốn", "tài trợ thương mại", "basel", "báo cáo tài chính",
      "bancassurance", "excel", "đàm phán", "chăm sóc khách hàng", "tiếng anh",
    ],
  },
  {
    key: "pharma",
    match: (n) => n.includes("dược phẩm"),
    levelLabels: {
      1: "Thực tập sinh Dược / Nhà thuốc (Intern)",
      7: "Dược sĩ mới tốt nghiệp (Fresher)",
      2: "Dược sĩ Nhà thuốc (GPP) / Trình dược viên OTC",
      8: "Trình dược viên ETC (Kênh Bệnh viện) / Chuyên viên QA-QC Dược",
      9: "Chuyên viên Pháp chế Dược (RA) / Dược sĩ Lâm sàng",
      3: "Trưởng nhóm Trình dược viên / Quản lý Địa bàn",
      4: "Quản lý Nhà thuốc / Trưởng phòng Đảm bảo Chất lượng (QA)",
      5: "Quản lý Kinh doanh Khu vực (ASM / RSM Dược)",
      11: "Dược sĩ phụ trách chuyên môn / Giám đốc Y khoa",
    },
    skillKeywords: [
      "trình dược viên", "nhà thuốc", "gmp", "pháp chế dược", "dược lâm sàng",
      "bán hàng", "đàm phán", "chăm sóc khách hàng", "tiếng anh", "excel",
    ],
  },
  {
    key: "finance",
    match: (n) => n.includes("tài chính") || n.includes("đầu tư"),
    levelLabels: {
      1: "Thực tập sinh Phân tích Tài chính / Chứng khoán",
      7: "Chuyên viên Phân tích tập sự (Fresher)",
      2: "Chuyên viên Tư vấn Đầu tư / Môi giới Chứng khoán",
      8: "Chuyên viên Phân tích Tài chính (FA) / Nguồn vốn (Treasury)",
      9: "Chuyên viên M&A / Quản lý Danh mục Đầu tư (Senior)",
      3: "Trưởng nhóm Phân tích / Tư vấn Đầu tư",
      4: "Trưởng phòng Tài chính / Trưởng phòng Nguồn vốn",
      5: "Phó Giám đốc Tài chính / Giám đốc Đầu tư",
      6: "Giám đốc Tài chính (CFO)",
    },
    skillKeywords: [
      "chứng khoán", "báo cáo tài chính", "basel", "power bi", "excel",
      "kế toán", "tiếng anh", "đàm phán", "pháp lý",
    ],
  },
  {
    key: "accounting",
    match: (n) => n.includes("kế toán") || n.includes("kiểm toán") || n.includes("thuế"),
    levelLabels: {
      1: "Thực tập sinh Kế toán / Kiểm toán",
      7: "Trợ lý Kiểm toán / Kế toán viên tập sự",
      2: "Kế toán viên / Kế toán thanh toán / Công nợ",
      8: "Kế toán tổng hợp / Kế toán thuế / Giá thành",
      9: "Kiểm toán viên chính / Kế toán tổng hợp cao cấp",
      3: "Trưởng nhóm Kế toán / Kiểm toán nội bộ",
      4: "Kế toán trưởng / Trưởng phòng Kiểm toán",
      11: "Giám đốc Kế toán - Kiểm toán",
      6: "Giám đốc Tài chính (CFO)",
    },
    skillKeywords: [
      "kế toán", "báo cáo tài chính", "excel", "power bi", "pháp lý",
      "tiếng anh", "quản lý thời gian",
    ],
  },
  {
    key: "it_hardware",
    match: (n) => n.includes("phần cứng") || n.includes("mạng"),
    levelLabels: {
      1: "Thực tập sinh IT Helpdesk / Hệ thống",
      7: "Kỹ thuật viên IT mới tốt nghiệp (Fresher)",
      2: "Nhân viên IT Helpdesk / Kỹ thuật viên Phần cứng",
      8: "Quản trị Hệ thống (SysAdmin) / Kỹ sư Mạng (Network)",
      9: "Chuyên viên An toàn thông tin (SOC / Security) / Kỹ sư Nhúng",
      3: "Trưởng nhóm Hạ tầng CNTT / Vận hành",
      4: "Trưởng phòng Hạ tầng & Bảo mật CNTT",
      11: "Giám đốc Hạ tầng / CISO",
    },
    skillKeywords: [
      "quản trị mạng", "an toàn thông tin", "viễn thông", "docker", "aws",
      "devops", "sql", "tiếng anh",
    ],
  },
  {
    key: "it_software",
    match: (n) => n.includes("công nghệ thông tin") || n.includes("cntt"),
    levelLabels: {
      1: "Thực tập sinh Lập trình / QA (Intern)",
      7: "Fresher Developer / Tester",
      2: "Junior Developer / QA-QC / Business Analyst (1 - 2 năm KN)",
      8: "Middle Developer (Backend / Frontend / Fullstack / Mobile)",
      9: "Senior Developer / Kỹ sư DevOps / Data & AI Engineer",
      10: "Tech Lead / Kiến trúc sư phần mềm (Solution Architect)",
      3: "Trưởng nhóm Kỹ thuật / Scrum Master",
      4: "Quản lý Dự án (PM) / Engineering Manager",
      11: "Giám đốc Kỹ thuật (Head of Engineering)",
      6: "Giám đốc Công nghệ (CTO / CIO)",
    },
    skillKeywords: [
      "javascript", "typescript", "reactjs", "vuejs", "angular", "node.js", "php", "laravel",
      "python", "django", "java", "spring boot", "c#", ".net core", "flutter", "react native",
      "html5", "tailwind", "bootstrap", "next.js", "sql", "postgresql", "mongodb", "redis",
      "docker", "git", "devops", "aws", "power bi", "machine learning", "testing", "agile", "tiếng anh",
    ],
  },
  {
    key: "telecom",
    match: (n) => n.includes("viễn thông") || n.includes("bưu chính"),
    levelLabels: {
      1: "Thực tập sinh Kỹ thuật Viễn thông",
      2: "Kỹ thuật viên Lắp đặt & Bảo trì Mạng (FTTH)",
      8: "Kỹ sư Viễn thông / Vô tuyến (RF) / Vận hành Mạng lõi (NOC)",
      9: "Chuyên viên Kinh doanh Giải pháp Viễn thông / Kỹ sư Cao cấp",
      3: "Trưởng đài / Tổ trưởng Kỹ thuật Viễn thông",
      4: "Trưởng phòng Kỹ thuật / Vận hành Viễn thông",
      5: "Giám đốc Chi nhánh / Trung tâm Viễn thông",
    },
    skillKeywords: [
      "viễn thông", "quản trị mạng", "an toàn thông tin", "chăm sóc khách hàng",
      "bán hàng", "tiếng anh", "quản lý chất lượng",
    ],
  },
  {
    key: "architecture",
    match: (n) => n.includes("kiến trúc"),
    levelLabels: {
      1: "Thực tập sinh Kiến trúc / Nội thất",
      7: "Họa viên Kiến trúc mới tốt nghiệp",
      2: "Họa viên Kiến trúc (CAD / Revit) / Kiến trúc sư Junior",
      8: "Kiến trúc sư Thiết kế Ý tưởng / Triển khai kỹ thuật",
      9: "Kiến trúc sư Nội thất / Cảnh quan Cao cấp (Senior)",
      3: "Chủ trì Thiết kế (Design Lead)",
      4: "Quản lý Dự án Kiến trúc / Trưởng phòng Thiết kế",
      11: "Giám đốc Thiết kế / Kiến trúc sư trưởng",
    },
    skillKeywords: [
      "autocad", "nội thất", "photoshop", "illustrator", "quản lý chất lượng",
      "tiếng anh", "thuyết trình",
    ],
  },
  {
    key: "design",
    match: (n) => n.includes("thiết kế") || n.includes("sáng tạo"),
    levelLabels: {
      1: "Thực tập sinh Thiết kế (Intern)",
      7: "Junior Graphic / UI-UX Designer",
      2: "Nhân viên Thiết kế Đồ họa / Dựng phim (Video Editor)",
      8: "Chuyên viên Thiết kế UI/UX / Thiết kế 3D & Bao bì",
      9: "Senior Designer / Motion Graphic Lead",
      3: "Trưởng nhóm Thiết kế (Art Lead)",
      4: "Trưởng phòng Sáng tạo (Design Manager)",
      11: "Giám đốc Sáng tạo (Creative Director)",
    },
    skillKeywords: [
      "ui/ux", "figma", "photoshop", "illustrator", "nội thất", "autocad",
      "content", "tiếng anh", "teamwork",
    ],
  },
  {
    key: "marketing",
    match: (n) => n.includes("marketing") || n.includes("tiếp thị") || n.includes("quảng cáo"),
    levelLabels: {
      1: "Thực tập sinh Marketing / Content / Social",
      7: "Marketing Executive tập sự (Fresher)",
      2: "Nhân viên Content Marketing / Social Media / PR",
      8: "Chuyên viên SEO / Performance Ads (Facebook/Google) / Trade Marketing",
      9: "Chuyên viên Brand Marketing / Senior Growth Marketer",
      3: "Trưởng nhóm Digital Marketing / Content Lead",
      4: "Trưởng phòng Marketing (Marketing Manager)",
      11: "Giám đốc Thương hiệu (Brand Director)",
      6: "Giám đốc Marketing (CMO)",
    },
    skillKeywords: [
      "digital marketing", "seo", "google ads", "content", "figma", "photoshop",
      "power bi", "tiếng anh", "thuyết trình",
    ],
  },
  {
    key: "hr",
    match: (n) => n.includes("nhân sự"),
    levelLabels: {
      1: "Thực tập sinh Tuyển dụng / Nhân sự",
      7: "Nhân viên Nhân sự tập sự (Fresher)",
      2: "Chuyên viên Tuyển dụng (Recruiter) / Hành chính Nhân sự",
      8: "Chuyên viên Tiền lương & Phúc lợi (C&B) / Đào tạo (L&D)",
      9: "Đối tác Nhân sự (HRBP) / Chuyên viên Tuyển dụng Cấp cao",
      3: "Trưởng nhóm Tuyển dụng / C&B Lead",
      4: "Trưởng phòng Nhân sự (HR Manager)",
      11: "Giám đốc Nhân sự (HR Director / CHRO)",
    },
    skillKeywords: [
      "quản trị nhân sự", "tuyển dụng", "luật lao động", "excel", "tiếng anh",
      "thuyết trình", "teamwork",
    ],
  },
  {
    key: "admin",
    match: (n) => n.includes("hành chính") || n.includes("thư ký"),
    levelLabels: {
      1: "Thực tập sinh Hành chính Văn phòng",
      2: "Nhân viên Lễ tân / Văn thư / Hành chính",
      8: "Thư ký Ban Giám đốc / Trợ lý Điều hành (EA)",
      9: "Chuyên viên Hành chính Cao cấp",
      3: "Trưởng nhóm Hành chính Văn phòng",
      4: "Trưởng phòng Hành chính (Admin Manager)",
    },
    skillKeywords: [
      "excel", "tiếng anh", "tiếng nhật", "tiếng trung", "tiếng hàn",
      "thuyết trình", "quản lý thời gian", "pháp lý",
    ],
  },
  {
    key: "logistics",
    match: (n) => n.includes("vận chuyển") || n.includes("giao nhận") || n.includes("kho vận"),
    levelLabels: {
      1: "Thực tập sinh Xuất nhập khẩu / Logistics",
      2: "Nhân viên Kho / Điều phối Vận tải / Chứng từ",
      8: "Chuyên viên Xuất nhập khẩu / Khai báo Hải quan",
      9: "Chuyên viên Chuỗi cung ứng (Supply Chain Planner)",
      3: "Giám sát Kho / Tổ trưởng Điều phối",
      4: "Quản lý Kho (Warehouse Manager) / Trưởng phòng XNK",
      11: "Giám đốc Logistics / Chuỗi cung ứng",
    },
    skillKeywords: [
      "xuất nhập khẩu", "hải quan", "quản lý kho", "excel", "tiếng anh",
      "tiếng trung", "quản lý chất lượng",
    ],
  },
  {
    key: "manufacturing",
    match: (n) => n.includes("kỹ thuật") || n.includes("sản xuất"),
    levelLabels: {
      1: "Thực tập sinh Kỹ thuật / Nhà máy",
      7: "Kỹ sư mới tốt nghiệp (Fresher Engineer)",
      2: "Kỹ sư Vận hành / Bảo trì / Kỹ thuật viên Cơ khí - Điện",
      8: "Kỹ sư Cơ khí / Điện Tự động hóa (PLC) / QA-QC Sản xuất",
      9: "Kỹ sư Cải tiến Quy trình (IE / Lean / Six Sigma)",
      3: "Tổ trưởng Kỹ thuật / Trưởng ca Sản xuất",
      4: "Quản đốc Phân xưởng / Trưởng phòng Kỹ thuật - QA",
      11: "Giám đốc Nhà máy / Giám đốc Sản xuất",
    },
    skillKeywords: [
      "cơ khí", "điện công nghiệp", "quản lý chất lượng", "autocad",
      "tiếng nhật", "tiếng hàn", "tiếng anh", "excel",
    ],
  },
  {
    key: "labor",
    match: (n) => n.includes("lao động phổ thông"),
    levelLabels: {
      2: "Công nhân Sản xuất / Lắp ráp / Đóng gói",
      8: "Nhân viên Giao hàng (Shipper) / Kho bãi / Bảo vệ",
      3: "Tổ trưởng Sản xuất / Ca trưởng",
      4: "Quản lý Đội / Giám sát Xưởng",
    },
    skillKeywords: [
      "quản lý kho", "quản lý chất lượng", "teamwork", "quản lý thời gian",
    ],
  },
  {
    key: "cs",
    match: (n) => n.includes("chăm sóc khách hàng"),
    levelLabels: {
      1: "Thực tập sinh Chăm sóc Khách hàng",
      2: "Nhân viên CSKH / Tổng đài viên (Call Center)",
      8: "Chuyên viên Hỗ trợ Khách hàng / Xử lý Khiếu nại",
      9: "Chuyên viên Trải nghiệm Khách hàng (CX Specialist)",
      3: "Trưởng nhóm CSKH (Team Lead)",
      4: "Trưởng phòng Dịch vụ Khách hàng",
    },
    skillKeywords: [
      "chăm sóc khách hàng", "telesales", "thuyết trình", "tiếng anh",
      "excel", "teamwork",
    ],
  },
  {
    key: "consulting",
    match: (n) => n.includes("tư vấn"),
    levelLabels: {
      1: "Thực tập sinh Tư vấn",
      2: "Nhân viên Tư vấn Giải pháp / Dịch vụ",
      8: "Chuyên viên Tư vấn Pháp lý / Doanh nghiệp / Quản trị",
      9: "Chuyên gia Tư vấn Cao cấp (Senior Consultant)",
      3: "Trưởng nhóm Tư vấn",
      4: "Quản lý Dự án Tư vấn",
      11: "Giám đốc Tư vấn",
    },
    skillKeywords: [
      "pháp lý", "đàm phán", "thuyết trình", "bán hàng", "tiếng anh", "excel",
    ],
  },
  {
    key: "sales",
    match: (n) => n.includes("kinh doanh") || n.includes("bán hàng"),
    levelLabels: {
      1: "Thực tập sinh Kinh doanh (Intern)",
      7: "Nhân viên Kinh doanh tập sự",
      2: "Nhân viên Kinh doanh / Telesales / Tư vấn Bán hàng",
      8: "Chuyên viên Kinh doanh B2B / Phát triển Thị trường (BD)",
      9: "Chuyên viên Kinh doanh Dự án / Key Account (Senior)",
      3: "Giám sát Bán hàng (Sales Supervisor)",
      4: "Trưởng phòng Kinh doanh (Sales Manager)",
      5: "Giám đốc Kinh doanh Vùng (RSM)",
      11: "Giám đốc Kinh doanh (CCO / Sales Director)",
    },
    skillKeywords: [
      "bán hàng", "telesales", "đàm phán", "chăm sóc khách hàng", "digital marketing",
      "excel", "tiếng anh", "thuyết trình",
    ],
  },
];

const DEFAULT_INDUSTRY_RULE = {
  key: "general",
  levelLabels: {
    1: "Thực tập sinh (Intern)",
    7: "Mới tốt nghiệp (Fresher)",
    2: "Nhân viên (1 - 2 năm KN)",
    8: "Chuyên viên (2 - 4 năm KN)",
    9: "Chuyên viên cao cấp (Senior)",
    3: "Trưởng nhóm / Giám sát",
    4: "Trưởng phòng / Quản lý",
    5: "Quản lý cấp cao / Giám đốc chi nhánh",
    11: "Giám đốc chuyên môn",
  },
  skillKeywords: ["tiếng anh", "excel", "teamwork", "thuyết trình", "quản lý thời gian"],
};

function getIndustryRule(industryName = "") {
  const n = (industryName || "").toLowerCase();
  return INDUSTRY_RULES.find((r) => r.match(n)) || DEFAULT_INDUSTRY_RULE;
}

const AI_PRESETS = {
  backend: {
    label: "Kỹ sư Backend Java / Laravel",
    title: "Kỹ sư Backend Java / Spring Boot - Thu nhập đến 35 triệu",
    workMode: "Tại văn phòng (Onsite)",
    minVnd: "18.000.000",
    maxVnd: "35.000.000",
    edu: "Đại học",
    expLabel: "2 năm",
    yoe: 2,
    age: "22 - 35 tuổi",
    langReq: "Tiếng Anh đọc hiểu tài liệu",
    desc: "• Thiết kế và phát triển hệ thống RESTful API, Microservices chịu tải cao.\n• Tối ưu truy vấn cơ sở dữ liệu MySQL/PostgreSQL và bộ nhớ đệm Redis.\n• Phối hợp cùng đội ngũ Frontend, BA, QA trong quy trình phát triển Agile/Scrum.",
    req: "• Tối thiểu 2 năm kinh nghiệm lập trình Backend (Java Spring Boot, PHP Laravel hoặc Node.js).\n• Nắm vững kiến trúc OOP, SOLID, REST API, Git và Docker.\n• Tư duy giải quyết vấn đề tốt, chủ động và trách nhiệm cao.",
    ben: "• Thu nhập hấp dẫn 18 - 35 triệu VNĐ + thưởng hiệu suất dự án hàng quý.\n• Lương tháng 13, xét tăng lương định kỳ 2 lần/năm.\n• Đóng đầy đủ BHXH, BHYT + gói bảo hiểm sức khỏe cao cấp và 12 ngày phép/năm.",
  },
  frontend: {
    label: "Frontend ReactJS / Next.js",
    title: "Chuyên viên Lập trình Frontend ReactJS - Thu nhập 18 - 30 triệu",
    workMode: "Linh hoạt (Hybrid)",
    minVnd: "18.000.000",
    maxVnd: "30.000.000",
    edu: "Đại học",
    expLabel: "2 năm",
    yoe: 2,
    age: "22 - 32 tuổi",
    langReq: "Tiếng Anh giao tiếp cơ bản",
    desc: "• Xây dựng giao diện web hiện đại, chuẩn responsive bằng ReactJS, TypeScript và Next.js.\n• Chuyển đổi thiết kế từ Figma sang UI component tái sử dụng chuẩn pixel-perfect.\n• Tối ưu tốc độ tải trang (Core Web Vitals) và trải nghiệm người dùng.",
    req: "• Từ 1 - 2 năm kinh nghiệm làm việc thực tế với ReactJS, Redux, HTML5/CSS3.\n• Thành thạo tích hợp RESTful API và quản lý state phức tạp.\n• Có thẩm mỹ UI/UX tốt, cẩn thận và tỉ mỉ.",
    ben: "• Mức lương 18 - 30 triệu + thưởng dự án.\n• Hỗ trợ làm việc Hybrid linh hoạt, cấp MacBook/Laptop cấu hình cao.\n• Du lịch hàng năm, khám sức khỏe định kỳ và ngân sách học tập.",
  },
  sales: {
    label: "Nhân viên Kinh doanh B2B",
    title: "Chuyên viên Kinh doanh B2B - Thu nhập 15 - 35 triệu",
    workMode: "Tại văn phòng (Onsite)",
    minVnd: "15.000.000",
    maxVnd: "35.000.000",
    edu: "Cao đẳng / Đại học",
    expLabel: "1 năm",
    yoe: 1,
    age: "21 - 35 tuổi",
    langReq: "Không yêu cầu",
    desc: "• Tìm kiếm, tư vấn và giới thiệu giải pháp dịch vụ tới khách hàng doanh nghiệp.\n• Đàm phán thương lượng, xây dựng báo giá và ký kết hợp đồng.\n• Chăm sóc khách hàng hiện hữu và mở rộng doanh số bền vững.",
    req: "• Từ 1 năm kinh nghiệm Sales B2B, Tư vấn giải pháp hoặc tương đương.\n• Kỹ năng giao tiếp, thuyết trình và xử lý từ chối khéo léo.\n• Nhiệt huyết, chủ động và yêu thích chinh phục mục tiêu thu nhập.",
    ben: "• Lương cứng đảm bảo + Hoa hồng lũy tiến không giới hạn (Thu nhập 15 - 35+ triệu).\n• Được hỗ trợ sẵn nguồn khách hàng tiềm năng từ Marketing.\n• Lộ trình thăng tiến rõ ràng lên Trưởng nhóm Kinh doanh sau 6 tháng.",
  },
};

const manualCss = `
.mjc-page{margin:-16px -16px 0;background:#f3f6f9;min-height:calc(100vh - 54px);display:flex;flex-direction:column}
.mjc-subbar{
  background:#fff;border-bottom:1px solid #e2e8f0;padding:10px 24px;
  display:flex;align-items:center;justify-content:space-between;gap:12px;
}
.mjc-back-btn{
  border:1px solid #dbe3ed;background:#fff;color:#334155;border-radius:8px;
  padding:5px 12px;font-size:13px;font-weight:600;display:inline-flex;align-items:center;gap:6px;cursor:pointer;
}
.mjc-back-btn:hover{border-color:#0099cc;color:#0077a8}

.mjc-grid{
  max-width:1380px;width:100%;margin:0 auto;padding:18px 20px 84px;
  display:grid;grid-template-columns:245px minmax(0,1fr) 340px;gap:18px;align-items:start;
}

/* Cột trái: Nội dung tin */
.mjc-left{
  background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;
  position:sticky;top:70px;box-shadow:0 2px 8px rgba(15,23,42,.03);
}
.mjc-prog-bar{height:5px;border-radius:99px;background:#e2e8f0;overflow:hidden;margin:8px 0 14px}
.mjc-prog-bar>div{height:100%;background:#0099cc;border-radius:99px;transition:width .25s}
.mjc-nav-group{border-radius:10px;padding:10px 11px;margin-bottom:8px;cursor:pointer;transition:background .15s}
.mjc-nav-group.active{background:#eaf6fb}
.mjc-step-num{
  width:22px;height:22px;border-radius:50%;font-size:11.5px;font-weight:700;
  display:grid;place-items:center;background:#e2e8f0;color:#475569;flex-shrink:0;
}
.mjc-step-num.done{background:#0088b8;color:#fff}
.mjc-sub-list{list-style:none;padding:6px 0 0 28px;margin:0;display:grid;gap:5px;font-size:12.2px;color:#64748b}
.mjc-sub-dot{
  width:7px;height:7px;border-radius:50%;border:1.5px solid #cbd5e1;display:inline-block;margin-right:7px;
}
.mjc-sub-dot.ok{background:#0088b8;border-color:#0088b8}

/* Cột giữa: Biểu mẫu chính */
.mjc-quota{
  background:#eaf6fb;border:1px solid #bfe3f4;border-radius:12px;padding:11px 16px;
  display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;font-size:13px;
}
.mjc-sec-card{
  background:#fff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;
  margin-bottom:16px;box-shadow:0 2px 8px rgba(15,23,42,.03);
}
.mjc-sec-head{
  padding:13px 18px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;
  background:#f8fafc;color:#0f172a;font-weight:700;font-size:14.5px;border-bottom:1px solid #e2e8f0;
}
.mjc-sec-head.open{background:#006d9c;color:#fff;border-bottom-color:#006d9c}
.mjc-sec-badge{
  width:22px;height:22px;border-radius:50%;display:inline-grid;place-items:center;
  font-size:12px;font-weight:800;margin-right:9px;background:rgba(255,255,255,.92);color:#006d9c;
}
.mjc-sec-head:not(.open) .mjc-sec-badge{background:#e2e8f0;color:#334155}
.mjc-sec-body{padding:20px 22px}

.mjc-field{margin-bottom:16px}
.mjc-label{font-size:13px;font-weight:700;color:#1e293b;margin-bottom:6px;display:block}
.mjc-label .req{color:#dc2626;margin-right:3px}
.mjc-input-wrap{position:relative}
.mjc-counter{
  position:absolute;right:12px;top:50%;transform:translateY(-50%);
  font-size:12px;color:#94a3b8;pointer-events:none;
}
.mjc-vnd-suffix{
  position:absolute;right:12px;top:50%;transform:translateY(-50%);
  font-size:12px;font-weight:700;color:#475569;pointer-events:none;
}

/* Thanh hành động dính dưới cùng */
.mjc-bottom-bar{
  position:sticky;bottom:0;z-index:25;background:#fff;border-top:1px solid #e2e8f0;
  padding:12px 24px;display:flex;align-items:center;justify-content:flex-end;gap:10px;
  border-radius:12px;box-shadow:0 -4px 16px rgba(15,23,42,.06);
}
.mjc-btn-draft{
  height:38px;border-radius:9px;border:1px solid #cbd5e1;background:#fff;color:#1e293b;
  padding:0 18px;font-size:13.5px;font-weight:600;display:inline-flex;align-items:center;gap:7px;cursor:pointer;
}
.mjc-btn-draft:hover{border-color:#0099cc;color:#0077a8}
.mjc-btn-pub{
  height:38px;border-radius:9px;border:0;background:#0077a8;color:#fff;
  padding:0 22px;font-size:13.5px;font-weight:700;display:inline-flex;align-items:center;gap:7px;cursor:pointer;
}
.mjc-btn-pub:hover:not(:disabled){background:#005f87}

/* Cột phải: Xem trước tin đăng */
.mjc-right{
  background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:18px;
  position:sticky;top:70px;box-shadow:0 2px 8px rgba(15,23,42,.03);
}
.mjc-prev-tabs{
  background:#f1f5f9;border-radius:999px;padding:3px;display:grid;grid-template-columns:1fr 1fr;margin-bottom:14px;
}
.mjc-prev-tab{
  border:0;background:transparent;border-radius:999px;padding:6px 8px;font-size:12.2px;
  font-weight:600;color:#64748b;cursor:pointer;
}
.mjc-prev-tab.active{background:#fff;color:#0077a8;font-weight:700;box-shadow:0 1px 4px rgba(15,23,42,.08)}
.mjc-prev-card{
  border:1px solid #e2e8f0;border-radius:12px;padding:14px;background:#fff;
}
.mjc-full-prev-btn{
  width:100%;height:38px;border-radius:9px;border:1px solid #0077a8;background:#fff;
  color:#0077a8;font-size:13px;font-weight:700;margin-top:16px;cursor:pointer;transition:all .15s;
}
.mjc-full-prev-btn:hover{background:#eaf6fb}

@media(max-width:1180px){
  .mjc-grid{grid-template-columns:1fr}
  .mjc-left,.mjc-right{position:static}
}
`;

function parseSalaryMillions(str, currency = "VND") {
  if (!str) return "";
  const digits = String(str).replace(/[^\d]/g, "");
  if (!digits) return "";
  const val = Number(digits);
  if (currency === "USD") {
    return Math.max(1, Math.round((val * 25000) / 1000000));
  }
  if (val >= 100000) {
    return Math.max(1, Math.round(val / 1000000));
  }
  return val;
}

export default function JobCreatePage() {
  const nav = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const company = useSelector((state) => state.employerAuth.current.employer);
  const empUser = useSelector((state) => state.employerAuth.current);

  const isAiMode = searchParams.get("mode") === "ai_brief";
  const genId = searchParams.get("generation") || "jaig_157b5e85c2cd";

  const secRefs = {
    1: useRef(null),
    2: useRef(null),
    3: useRef(null),
    4: useRef(null),
  };

  const [activeGroup, setActiveGroup] = useState(1);
  const [openSec, setOpenSec] = useState({ 1: true, 2: true, 3: true, 4: true });
  const [showQuota, setShowQuota] = useState(true);
  const [previewTab, setPreviewTab] = useState("list"); // list | detail
  const [fullPreviewOpen, setFullPreviewOpen] = useState(false);
  const [showAiDrawer, setShowAiDrawer] = useState(isAiMode);

  // Danh mục từ Backend
  const [jtypes, setJtypes] = useState([]);
  const [jlevels, setJlevels] = useState([]);
  const [industries, setIndustries] = useState([]);
  const [locations, setLocations] = useState([]);
  const [skillsList, setSkillsList] = useState([]);
  const [skillMenuOpen, setSkillMenuOpen] = useState(false);

  // Phần 1: Thông tin chung (6 mục)
  const [jname, setJname] = useState("");
  const [industryId, setIndustryId] = useState("");
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [jlevelId, setJlevelId] = useState("");
  const [jtypeId, setJtypeId] = useState("");
  const [workMode, setWorkMode] = useState("");
  const [salaryType, setSalaryType] = useState("Thu nhập");
  const [currency, setCurrency] = useState("VND");
  const [negotiable, setNegotiable] = useState(false);
  const [minSalaryRaw, setMinSalaryRaw] = useState("");
  const [maxSalaryRaw, setMaxSalaryRaw] = useState("");

  // Phần 2: Mô tả công việc (4 mục)
  const [descPart, setDescPart] = useState("");
  const [reqPart, setReqPart] = useState("");
  const [benPart, setBenPart] = useState("");
  const [locationId, setLocationId] = useState("");
  const [address, setAddress] = useState(company?.address || "");

  // Phần 3: Kỳ vọng về ứng viên (4 mục)
  const [eduLevel, setEduLevel] = useState("");
  const [expSelect, setExpSelect] = useState("");
  const [ageRange, setAgeRange] = useState("");
  const [foreignLang, setForeignLang] = useState("");

  // Phần 4: Thông tin nhận hồ sơ (5 mục - mặc định điền sẵn 5/5 giống ProCV!)
  const [expireAt, setExpireAt] = useState(() => dayjs().add(30, "day").format("YYYY-MM-DD"));
  const [amount, setAmount] = useState(2);
  const [receiverName, setReceiverName] = useState(
    company?.contact_name || `Phòng Nhân sự - ${company?.name || "Doanh nghiệp"}`
  );
  const [receiverPhone, setReceiverPhone] = useState(company?.phone || "0901234567");
  const [receiverEmail, setReceiverEmail] = useState(empUser?.email || "tuyendung@company.vn");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    const loadCatalogs = async () => {
      const jtRes = await jtypeApi.getAll().catch(() => ({ inf: [] }));
      const jlRes = await jlevelApi.getAll().catch(() => ({ inf: [] }));
      const indRes = await industryApi.getAll().catch(() => ({ inf: [] }));
      const locRes = await locationApi.getAll().catch(() => []);
      const skRes = await skillApi.getReqSkills().catch(() => []);
      if (!mounted) return;

      const jt = jtRes?.inf || [];
      const jl = jlRes?.inf || [];
      const inds = indRes?.inf || [];
      const locs = Array.isArray(locRes) ? locRes : [];
      const sks = Array.isArray(skRes) ? skRes : [];

      setJtypes(jt);
      setJlevels(jl);
      setIndustries(inds);
      setLocations(locs);
      setSkillsList(sks);

      if (isAiMode) {
        applyAiPreset("backend", inds, jt, jl, locs, sks);
      }
    };
    loadCatalogs();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyAiPreset = (
    key,
    inds = industries,
    jt = jtypes,
    jl = jlevels,
    locs = locations,
    sks = skillsList
  ) => {
    const p = AI_PRESETS[key] || AI_PRESETS.backend;
    setJname(p.title);
    setWorkMode(p.workMode);
    setNegotiable(false);
    setMinSalaryRaw(p.minVnd);
    setMaxSalaryRaw(p.maxVnd);
    setDescPart(p.desc);
    setReqPart(p.req);
    setBenPart(p.ben);
    setEduLevel(p.edu);
    setExpSelect(p.expLabel);
    setAgeRange(p.age);
    setForeignLang(p.langReq);

    const selectedIndName =
      inds.find((i) => String(i.id) === String(key === "sales" ? "" : ""))?.name || "";
    let matchedInd = null;
    if (key === "backend" || key === "frontend") {
      matchedInd = inds.find((i) => (i.name || "").toLowerCase().includes("công nghệ thông tin"));
    } else if (key === "sales") {
      matchedInd = inds.find((i) => (i.name || "").toLowerCase().includes("kinh doanh"));
    }
    const targetInd = matchedInd || inds[0];
    if (targetInd) setIndustryId(String(targetInd.id));

    const rule = getIndustryRule(targetInd?.name || selectedIndName);
    const preferredLevelId = key === "sales" ? 2 : 8;
    const matchedJl = jl.find((l) => Number(l.id) === preferredLevelId) || jl[0];
    if (matchedJl) setJlevelId(String(matchedJl.id));

    if (jt[0]) setJtypeId(String(jt[0].id));
    if (locs[0]) setLocationId(String(locs[0].id));
    if (!address) setAddress(company?.address || "Tầng 10, Tòa nhà Văn phòng Trung tâm");

    const presetSkillKeywords =
      key === "backend"
        ? ["java", "spring boot", "sql", "docker"]
        : key === "frontend"
          ? ["reactjs", "typescript", "html5", "next.js"]
          : ["bán hàng", "đàm phán", "telesales", "thuyết trình"];
    const matchedSks = sks.filter((s) =>
      presetSkillKeywords.some((kw) => (s.name || "").toLowerCase().includes(kw))
    );
    const fallbackSks = sks.filter((s) =>
      rule.skillKeywords.some((kw) => (s.name || "").toLowerCase().includes(kw))
    );
    const pickSks = matchedSks.length > 0 ? matchedSks : fallbackSks;
    if (pickSks.length > 0) {
      setSelectedSkills(pickSks.slice(0, 4).map((s) => Number(s.id)));
    }
    toast.success(`Đã tự động điền nội dung mẫu: ${p.label}`);
  };

  const selectedIndustryObj = useMemo(
    () => industries.find((ind) => String(ind.id) === String(industryId)) || null,
    [industries, industryId]
  );

  const selectedIndustryRule = useMemo(
    () => getIndustryRule(selectedIndustryObj?.name || ""),
    [selectedIndustryObj]
  );

  const filteredLevels = useMemo(() => {
    const mapLabels = selectedIndustryRule.levelLabels;
    return jlevels
      .filter((jl) => Boolean(mapLabels[Number(jl.id)]))
      .map((jl) => ({
        ...jl,
        displayName: mapLabels[Number(jl.id)] || jl.name,
      }));
  }, [jlevels, selectedIndustryRule]);

  const filteredSkills = useMemo(() => {
    if (!industryId) return skillsList;
    const kws = selectedIndustryRule.skillKeywords;
    const matched = skillsList.filter((sk) =>
      kws.some((kw) => (sk.name || "").toLowerCase().includes(kw))
    );
    return matched.length > 0 ? matched : skillsList;
  }, [skillsList, industryId, selectedIndustryRule]);

  const handleIndustryChange = (nextIndId) => {
    setIndustryId(nextIndId);
    const nextInd = industries.find((ind) => String(ind.id) === String(nextIndId));
    const nextRule = getIndustryRule(nextInd?.name || "");
    const allowedSkillIds = new Set(
      skillsList
        .filter((sk) => nextRule.skillKeywords.some((kw) => (sk.name || "").toLowerCase().includes(kw)))
        .map((sk) => Number(sk.id))
    );
    setSelectedSkills((prev) => prev.filter((id) => allowedSkillIds.has(Number(id))));
    if (jlevelId && !nextRule.levelLabels[Number(jlevelId)]) {
      setJlevelId("");
    }
  };

  // Trạng thái hoàn thành từng trường nhỏ trong 4 nhóm (Tổng 19 mục -> 5/19 = 26% đúng y hệt ảnh!)
  const checks = useMemo(() => {
    const hasSalary = negotiable || Boolean(minSalaryRaw.trim() || maxSalaryRaw.trim());
    const hasLocation = Boolean(locationId && address.trim());
    return {
      g1: [
        ["Tiêu đề tin", Boolean(jname.trim())],
        ["Ngành nghề", Boolean(industryId)],
        ["Cấp bậc", Boolean(jlevelId)],
        ["Loại công việc", Boolean(jtypeId)],
        ["Hình thức làm việc", Boolean(workMode)],
        ["Mức lương", hasSalary],
      ],
      g2: [
        ["Mô tả công việc", Boolean(descPart.trim())],
        ["Yêu cầu ứng viên", Boolean(reqPart.trim())],
        ["Quyền lợi ứng viên", Boolean(benPart.trim())],
        ["Địa điểm làm việc", hasLocation],
      ],
      g3: [
        ["Học vấn", Boolean(eduLevel)],
        ["Kinh nghiệm", Boolean(expSelect)],
        ["Độ tuổi", Boolean(ageRange)],
        ["Ngoại ngữ", Boolean(foreignLang)],
      ],
      g4: [
        ["Hạn nhận hồ sơ", Boolean(expireAt)],
        ["Số lượng tuyển", Number(amount) >= 1],
        ["Người nhận hồ sơ", Boolean(receiverName.trim())],
        ["Số điện thoại", Boolean(receiverPhone.trim())],
        ["Email nhận hồ sơ", Boolean(receiverEmail.trim())],
      ],
    };
  }, [
    jname,
    industryId,
    jlevelId,
    jtypeId,
    workMode,
    negotiable,
    minSalaryRaw,
    maxSalaryRaw,
    descPart,
    reqPart,
    benPart,
    locationId,
    address,
    eduLevel,
    expSelect,
    ageRange,
    foreignLang,
    expireAt,
    amount,
    receiverName,
    receiverPhone,
    receiverEmail,
  ]);

  const countDone = (arr) => arr.filter((x) => x[1]).length;
  const c1 = countDone(checks.g1);
  const c2 = countDone(checks.g2);
  const c3 = countDone(checks.g3);
  const c4 = countDone(checks.g4);
  const progressPct = Math.round(((c1 + c2 + c3 + c4) / 19) * 100);

  const scrollToGroup = (num) => {
    setActiveGroup(num);
    setOpenSec((prev) => ({ ...prev, [num]: true }));
    secRefs[num]?.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const minMil = parseSalaryMillions(minSalaryRaw, currency);
  const maxMil = parseSalaryMillions(maxSalaryRaw, currency);

  const salaryDisplay = useMemo(() => {
    if (negotiable || (!minMil && !maxMil)) return "Thỏa thuận";
    if (minMil && maxMil) return `${minMil} - ${maxMil} triệu`;
    if (minMil) return `Từ ${minMil} triệu`;
    return `Đến ${maxMil} triệu`;
  }, [negotiable, minMil, maxMil]);

  const selectedLocName = useMemo(() => {
    const found = locations.find((l) => String(l.id) === String(locationId));
    return found?.name || "Địa điểm làm việc";
  }, [locations, locationId]);

  const mapYoeNumber = (label) => {
    if (!label || label.includes("Không") || label.includes("Dưới")) return 0;
    const m = label.match(/(\d+)/);
    return m ? Number(m[1]) : 0;
  };

  const handleSave = async (isActiveStatus = 1) => {
    if (!jname.trim()) {
      toast.warning("Vui lòng nhập Tiêu đề tin tuyển dụng!");
      scrollToGroup(1);
      return;
    }
    const finalInd = industryId || industries[0]?.id;
    const finalLoc = locationId || locations[0]?.id;
    const finalJtype = jtypeId || jtypes[0]?.id;
    const finalJlevel = jlevelId || jlevels[0]?.id;

    if (!finalInd || !finalLoc || !finalJtype || !finalJlevel) {
      toast.warning("Vui lòng chọn Ngành nghề, Cấp bậc, Loại công việc và Địa điểm!");
      return;
    }

    const extraExpectations = [
      eduLevel ? `• Trình độ học vấn: ${eduLevel}` : "",
      expSelect ? `• Kinh nghiệm: ${expSelect}` : "",
      ageRange ? `• Độ tuổi: ${ageRange}` : "",
      foreignLang ? `• Ngoại ngữ: ${foreignLang}` : "",
      workMode ? `• Hình thức làm việc: ${workMode}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const fullDescription = [
      "MÔ TẢ CÔNG VIỆC:",
      descPart.trim() || "• Thực hiện các công việc chuyên môn theo phân công của quản lý trực tiếp.",
      "",
      "YÊU CẦU ỨNG VIÊN:",
      reqPart.trim() || "• Có tinh thần trách nhiệm, chủ động trong công việc.",
      extraExpectations,
      "",
      "QUYỀN LỢI ĐƯỢC HƯỞNG:",
      benPart.trim() || "• Đầy đủ chế độ bảo hiểm, thưởng lễ Tết và xét tăng lương định kỳ.",
    ]
      .filter(Boolean)
      .join("\n");

    const payload = {
      jname: jname.trim(),
      jtype_id: Number(finalJtype),
      jlevel_id: Number(finalJlevel),
      address: address.trim() || company?.address || selectedLocName,
      amount: Math.max(1, Number(amount) || 1),
      yoe: mapYoeNumber(expSelect),
      expire_at: expireAt || dayjs().add(30, "day").format("YYYY-MM-DD"),
      industries: [Number(finalInd)],
      locations: [Number(finalLoc)],
      skills: selectedSkills,
      description: fullDescription,
      is_active: isActiveStatus,
    };

    if (!negotiable && (minMil || maxMil)) {
      payload.min_salary = Number(minMil || maxMil);
      payload.max_salary = Math.max(payload.min_salary, Number(maxMil || minMil));
    }

    setSubmitting(true);
    try {
      await jobApi.create(payload);
      toast.success(
        isActiveStatus === 1
          ? "Đăng tin tuyển dụng thành công!"
          : "Đã lưu bản nháp tin tuyển dụng!"
      );
      nav("/employer/app/tin-tuyen-dung");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Không thể lưu tin đăng, vui lòng kiểm tra lại thông tin!"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mjc-page">
      <style>{manualCss}</style>

      {/* ===== THANH TIÊU ĐỀ PHỤ: [← Quay lại] Đăng tin tuyển dụng ===== */}
      <div className="mjc-subbar">
        <div className="d-flex align-items-center gap-3">
          <button
            type="button"
            className="mjc-back-btn"
            onClick={() => nav("/employer/app/tin-tuyen-dung")}
          >
            <BsArrowLeft /> Quay lại
          </button>
          <span className="fw-bold text-dark" style={{ fontSize: 15.5 }}>
            Đăng tin tuyển dụng
          </span>
          {isAiMode && (
            <span
              className="badge rounded-pill"
              style={{ background: "#eaf6fb", color: "#0077a8", fontSize: 11.5 }}
            >
              AI Brief • {genId}
            </span>
          )}
        </div>

        <button
          type="button"
          className="mjc-back-btn"
          style={{ borderColor: "#bae6fd", background: "#f0f9ff", color: "#0077a8" }}
          onClick={() => {
            const next = !showAiDrawer;
            setShowAiDrawer(next);
            setSearchParams({ mode: next ? "ai_brief" : "manual", ...(next ? { generation: genId } : {}) });
          }}
        >
          <BsStars className="text-warning" />
          {showAiDrawer ? "Ẩn gợi ý AI Brief" : "Điền nhanh bằng AI Brief"}
        </button>
      </div>

      {/* ===== BỐ CỤC 3 CỘT CHUẨN PROCV ===== */}
      <div className="mjc-grid">
        {/* ==================== CỘT TRÁI: NỘI DUNG TIN (%) ==================== */}
        <aside className="mjc-left">
          <div className="d-flex align-items-center justify-content-between">
            <span className="fw-bold text-dark" style={{ fontSize: 14 }}>
              Nội dung tin
            </span>
            <span className="fw-bold" style={{ fontSize: 13.5, color: "#0077a8" }}>
              {progressPct}%
            </span>
          </div>
          <div className="mjc-prog-bar">
            <div style={{ width: `${progressPct}%` }} />
          </div>

          {[
            { num: 1, title: "Thông tin chung", done: c1, total: 6, list: checks.g1 },
            { num: 2, title: "Mô tả công việc", done: c2, total: 4, list: checks.g2 },
            { num: 3, title: "Kỳ vọng về ứng viên", done: c3, total: 4, list: checks.g3 },
            { num: 4, title: "Thông tin nhận hồ sơ", done: c4, total: 5, list: checks.g4 },
          ].map((g) => {
            const isComplete = g.done === g.total;
            return (
              <div
                key={g.num}
                className={`mjc-nav-group ${activeGroup === g.num ? "active" : ""}`}
                onClick={() => scrollToGroup(g.num)}
              >
                <div className="d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center gap-2">
                    <span className={`mjc-step-num ${isComplete ? "done" : ""}`}>
                      {isComplete ? <BsCheckLg /> : g.num}
                    </span>
                    <span className="fw-bold text-dark" style={{ fontSize: 13 }}>
                      {g.title}
                    </span>
                  </div>
                  <span className="text-muted" style={{ fontSize: 11.5 }}>
                    {g.done}/{g.total}
                  </span>
                </div>

                <ul className="mjc-sub-list">
                  {g.list.map(([label, ok]) => (
                    <li key={label} className="d-flex align-items-center">
                      <span className={`mjc-sub-dot ${ok ? "ok" : ""}`} />
                      <span style={{ color: ok ? "#0f172a" : "#64748b" }}>{label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </aside>

        {/* ==================== CỘT GIỮA: FORM NHẬP TIN ==================== */}
        <div>
          {/* Thanh thông báo Hạn mức đăng tin */}
          {showQuota && (
            <div className="mjc-quota">
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <BsCheckCircleFill style={{ color: "#0077a8" }} className="fs-6" />
                <strong style={{ color: "#005a82" }}>Hạn mức đăng tin</strong>
                <span
                  className="badge rounded-pill"
                  style={{ background: "#fff", color: "#0077a8", border: "1px solid #bae6fd" }}
                >
                  ĐÃ MỞ
                </span>
                <span className="text-secondary">
                  Còn 3/20 lượt đăng tin · Tài khoản xác thực Cấp 3.
                </span>
              </div>
              <button
                type="button"
                className="btn btn-sm p-0 border-0 text-secondary"
                onClick={() => setShowQuota(false)}
              >
                <BsXLg />
              </button>
            </div>
          )}

          {/* Thanh chọn nhanh mẫu AI nếu bật */}
          {showAiDrawer && (
            <div
              className="p-3 rounded-3 mb-3 text-white"
              style={{ background: "linear-gradient(120deg,#082032,#0077a8)" }}
            >
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                <span className="fw-bold small">
                  <BsStars className="text-warning me-1" /> Chọn mẫu AI Brief để tự động điền nhanh 4 mục:
                </span>
                <div className="d-flex flex-wrap gap-2">
                  {Object.entries(AI_PRESETS).map(([k, item]) => (
                    <button
                      key={k}
                      type="button"
                      className="btn btn-sm btn-light rounded-pill px-3 fw-semibold"
                      style={{ fontSize: 12 }}
                      onClick={() => applyAiPreset(k)}
                    >
                      + {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ---------- MỤC 1: THÔNG TIN CHUNG ---------- */}
          <div className="mjc-sec-card" ref={secRefs[1]}>
            <div
              className={`mjc-sec-head ${openSec[1] ? "open" : ""}`}
              onClick={() => setOpenSec((p) => ({ ...p, 1: !p[1] }))}
            >
              <div>
                <span className="mjc-sec-badge">1</span>
                Thông tin chung
              </div>
              <div className="d-flex align-items-center gap-2" style={{ fontSize: 13 }}>
                <span>{c1}/6</span>
                {openSec[1] ? <BsChevronUp /> : <BsChevronDown />}
              </div>
            </div>

            {openSec[1] && (
              <div className="mjc-sec-body">
                <div className="mjc-field">
                  <label className="mjc-label">
                    <span className="req">*</span>Tiêu đề tin
                  </label>
                  <div className="mjc-input-wrap">
                    <input
                      type="text"
                      maxLength={255}
                      className="form-control pe-5"
                      placeholder="Ví dụ: Kỹ sư Backend Java - Thu nhập đến 35 triệu"
                      value={jname}
                      onChange={(e) => setJname(e.target.value)}
                    />
                    <span className="mjc-counter">{jname.length} / 255</span>
                  </div>
                </div>

                <div className="mjc-field">
                  <label className="mjc-label">
                    <span className="req">*</span>Ngành nghề
                  </label>
                  <select
                    className="form-select"
                    value={industryId}
                    onChange={(e) => handleIndustryChange(e.target.value)}
                  >
                    <option value="">Chọn Nhóm ngành / Ngành nghề</option>
                    {industries.map((ind) => (
                      <option key={ind.id} value={ind.id}>
                        {ind.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mjc-field position-relative">
                  <label className="mjc-label">Kiến thức chuyên ngành</label>
                  <div
                    className="form-select d-flex flex-wrap align-items-center gap-1"
                    style={{ minHeight: 38, cursor: "pointer" }}
                    onClick={() => setSkillMenuOpen((v) => !v)}
                  >
                    {selectedSkills.length === 0 ? (
                      <span className="text-muted">Có thể chọn nhiều chuyên ngành</span>
                    ) : (
                      selectedSkills.map((id) => {
                        const sk = skillsList.find((s) => Number(s.id) === Number(id));
                        return (
                          <span
                            key={id}
                            className="badge rounded-pill"
                            style={{ background: "#eaf6fb", color: "#0077a8", fontWeight: 600 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedSkills((prev) => prev.filter((x) => x !== id));
                            }}
                          >
                            {sk?.name || id} ×
                          </span>
                        );
                      })
                    )}
                  </div>

                  {skillMenuOpen && (
                    <div
                      className="border rounded-3 bg-white shadow p-2 mt-1 d-flex flex-wrap gap-1"
                      style={{ maxHeight: 160, overflowY: "auto" }}
                    >
                      {filteredSkills.map((sk) => {
                        const active = selectedSkills.includes(Number(sk.id));
                        return (
                          <button
                            key={sk.id}
                            type="button"
                            className={`btn btn-sm rounded-pill ${
                              active ? "btn-primary" : "btn-light border"
                            }`}
                            style={{ fontSize: 12 }}
                            onClick={() => {
                              const num = Number(sk.id);
                              setSelectedSkills((prev) =>
                                prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num]
                              );
                            }}
                          >
                            {sk.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="mjc-field">
                  <label className="mjc-label">
                    <span className="req">*</span>Cấp bậc / Chức vụ
                  </label>
                  <select
                    className="form-select"
                    value={jlevelId}
                    onChange={(e) => setJlevelId(e.target.value)}
                  >
                    <option value="">-- Chọn cấp bậc / chức vụ --</option>
                    {filteredLevels.map((jl) => (
                      <option key={jl.id} value={jl.id}>
                        {jl.displayName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="mjc-label">
                      <span className="req">*</span>Loại công việc
                    </label>
                    <select
                      className="form-select"
                      value={jtypeId}
                      onChange={(e) => setJtypeId(e.target.value)}
                    >
                      <option value="">-- Chọn loại công việc --</option>
                      {jtypes.map((jt) => (
                        <option key={jt.id} value={jt.id}>
                          {jt.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="mjc-label">
                      <span className="req">*</span>Hình thức làm việc
                    </label>
                    <select
                      className="form-select"
                      value={workMode}
                      onChange={(e) => setWorkMode(e.target.value)}
                    >
                      <option value="">Có thể chọn nhiều hình thức</option>
                      <option value="Tại văn phòng (Onsite)">Tại văn phòng (Onsite)</option>
                      <option value="Linh hoạt (Hybrid)">Linh hoạt (Hybrid)</option>
                      <option value="Từ xa (Remote)">Từ xa (Remote)</option>
                    </select>
                  </div>
                </div>

                {/* Dòng cấu hình Thu nhập / VND / Thỏa thuận */}
                <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
                  <select
                    className="form-select"
                    style={{ width: 155 }}
                    value={salaryType}
                    onChange={(e) => setSalaryType(e.target.value)}
                  >
                    <option value="Thu nhập">Thu nhập</option>
                    <option value="Trong khoảng">Trong khoảng</option>
                    <option value="Từ mức">Từ mức</option>
                    <option value="Đến mức">Đến mức</option>
                  </select>

                  <select
                    className="form-select"
                    style={{ width: 120 }}
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    <option value="VND">VND (₫)</option>
                    <option value="USD">USD ($)</option>
                  </select>

                  <label className="form-check d-inline-flex align-items-center gap-2 mb-0">
                    <input
                      type="checkbox"
                      className="form-check-input mt-0"
                      checked={negotiable}
                      onChange={(e) => setNegotiable(e.target.checked)}
                    />
                    <span className="small fw-semibold text-dark">Thỏa thuận</span>
                  </label>
                </div>

                {!negotiable && (
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="mjc-label fw-semibold">Từ mức</label>
                      <div className="mjc-input-wrap">
                        <input
                          type="text"
                          className="form-control pe-5"
                          placeholder="10.000.000"
                          value={minSalaryRaw}
                          onChange={(e) => setMinSalaryRaw(e.target.value)}
                        />
                        <span className="mjc-vnd-suffix">{currency}</span>
                      </div>
                    </div>

                    <div className="col-md-6">
                      <label className="mjc-label fw-semibold">Đến mức</label>
                      <div className="mjc-input-wrap">
                        <input
                          type="text"
                          className="form-control pe-5"
                          placeholder="30.000.000"
                          value={maxSalaryRaw}
                          onChange={(e) => setMaxSalaryRaw(e.target.value)}
                        />
                        <span className="mjc-vnd-suffix">{currency}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ---------- MỤC 2: MÔ TẢ CÔNG VIỆC ---------- */}
          <div className="mjc-sec-card" ref={secRefs[2]}>
            <div
              className={`mjc-sec-head ${openSec[2] ? "open" : ""}`}
              onClick={() => setOpenSec((p) => ({ ...p, 2: !p[2] }))}
            >
              <div>
                <span className="mjc-sec-badge">2</span>
                Mô tả công việc
              </div>
              <div className="d-flex align-items-center gap-2" style={{ fontSize: 13 }}>
                <span>{c2}/4</span>
                {openSec[2] ? <BsChevronUp /> : <BsChevronDown />}
              </div>
            </div>

            {openSec[2] && (
              <div className="mjc-sec-body">
                <div className="mjc-field">
                  <label className="mjc-label">
                    <span className="req">*</span>Mô tả công việc
                  </label>
                  <textarea
                    rows={4}
                    className="form-control"
                    placeholder="Nhập các đầu việc và trách nhiệm chính của vị trí này..."
                    value={descPart}
                    onChange={(e) => setDescPart(e.target.value)}
                  />
                </div>

                <div className="mjc-field">
                  <label className="mjc-label">
                    <span className="req">*</span>Yêu cầu ứng viên
                  </label>
                  <textarea
                    rows={4}
                    className="form-control"
                    placeholder="Kỹ năng chuyên môn, công cụ và tố chất cần thiết..."
                    value={reqPart}
                    onChange={(e) => setReqPart(e.target.value)}
                  />
                </div>

                <div className="mjc-field">
                  <label className="mjc-label">
                    <span className="req">*</span>Quyền lợi ứng viên
                  </label>
                  <textarea
                    rows={4}
                    className="form-control"
                    placeholder="Chế độ thưởng, bảo hiểm, phụ cấp, lộ trình thăng tiến..."
                    value={benPart}
                    onChange={(e) => setBenPart(e.target.value)}
                  />
                </div>

                <div className="row g-3">
                  <div className="col-md-5">
                    <label className="mjc-label">
                      <span className="req">*</span>Tỉnh / Thành phố
                    </label>
                    <select
                      className="form-select"
                      value={locationId}
                      onChange={(e) => setLocationId(e.target.value)}
                    >
                      <option value="">-- Chọn Tỉnh / Thành phố --</option>
                      {locations.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {loc.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-7">
                    <label className="mjc-label">
                      <span className="req">*</span>Địa điểm làm việc cụ thể
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Số nhà, đường, tòa nhà, quận/huyện..."
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ---------- MỤC 3: KỲ VỌNG VỀ ỨNG VIÊN ---------- */}
          <div className="mjc-sec-card" ref={secRefs[3]}>
            <div
              className={`mjc-sec-head ${openSec[3] ? "open" : ""}`}
              onClick={() => setOpenSec((p) => ({ ...p, 3: !p[3] }))}
            >
              <div>
                <span className="mjc-sec-badge">3</span>
                Kỳ vọng về ứng viên
              </div>
              <div className="d-flex align-items-center gap-2" style={{ fontSize: 13 }}>
                <span>{c3}/4</span>
                {openSec[3] ? <BsChevronUp /> : <BsChevronDown />}
              </div>
            </div>

            {openSec[3] && (
              <div className="mjc-sec-body">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="mjc-label">Học vấn</label>
                    <select
                      className="form-select"
                      value={eduLevel}
                      onChange={(e) => setEduLevel(e.target.value)}
                    >
                      <option value="">-- Chọn trình độ học vấn --</option>
                      <option value="Không yêu cầu">Không yêu cầu</option>
                      <option value="Trung cấp / Nghề">Trung cấp / Nghề</option>
                      <option value="Cao đẳng">Cao đẳng</option>
                      <option value="Đại học">Đại học</option>
                      <option value="Sau đại học">Sau đại học</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="mjc-label">Kinh nghiệm</label>
                    <select
                      className="form-select"
                      value={expSelect}
                      onChange={(e) => setExpSelect(e.target.value)}
                    >
                      <option value="">-- Chọn số năm kinh nghiệm --</option>
                      <option value="Không yêu cầu kinh nghiệm">Không yêu cầu kinh nghiệm</option>
                      <option value="Dưới 1 năm">Dưới 1 năm</option>
                      <option value="1 năm">1 năm</option>
                      <option value="2 năm">2 năm</option>
                      <option value="3 năm">3 năm</option>
                      <option value="Từ 5 năm trở lên">Từ 5 năm trở lên</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="mjc-label">Độ tuổi</label>
                    <select
                      className="form-select"
                      value={ageRange}
                      onChange={(e) => setAgeRange(e.target.value)}
                    >
                      <option value="">-- Chọn độ tuổi --</option>
                      <option value="Không giới hạn tuổi">Không giới hạn tuổi</option>
                      <option value="18 - 25 tuổi">18 - 25 tuổi</option>
                      <option value="22 - 32 tuổi">22 - 32 tuổi</option>
                      <option value="25 - 40 tuổi">25 - 40 tuổi</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="mjc-label">Ngoại ngữ</label>
                    <select
                      className="form-select"
                      value={foreignLang}
                      onChange={(e) => setForeignLang(e.target.value)}
                    >
                      <option value="">-- Chọn yêu cầu ngoại ngữ --</option>
                      <option value="Không yêu cầu">Không yêu cầu</option>
                      <option value="Tiếng Anh đọc hiểu tài liệu">Tiếng Anh đọc hiểu tài liệu</option>
                      <option value="Tiếng Anh giao tiếp tốt">Tiếng Anh giao tiếp tốt</option>
                      <option value="Tiếng Nhật (N3 trở lên)">Tiếng Nhật (N3 trở lên)</option>
                      <option value="Tiếng Trung giao tiếp">Tiếng Trung giao tiếp</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ---------- MỤC 4: THÔNG TIN NHẬN HỒ SƠ ---------- */}
          <div className="mjc-sec-card" ref={secRefs[4]}>
            <div
              className={`mjc-sec-head ${openSec[4] ? "open" : ""}`}
              onClick={() => setOpenSec((p) => ({ ...p, 4: !p[4] }))}
            >
              <div>
                <span className="mjc-sec-badge">4</span>
                Thông tin nhận hồ sơ
              </div>
              <div className="d-flex align-items-center gap-2" style={{ fontSize: 13 }}>
                <span>{c4}/5</span>
                {openSec[4] ? <BsChevronUp /> : <BsChevronDown />}
              </div>
            </div>

            {openSec[4] && (
              <div className="mjc-sec-body">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="mjc-label">
                      <span className="req">*</span>Hạn nhận hồ sơ
                    </label>
                    <input
                      type="date"
                      className="form-control"
                      value={expireAt}
                      onChange={(e) => setExpireAt(e.target.value)}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="mjc-label">
                      <span className="req">*</span>Số lượng tuyển
                    </label>
                    <input
                      type="number"
                      min={1}
                      className="form-control"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="mjc-label">
                      <span className="req">*</span>Người nhận hồ sơ
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={receiverName}
                      onChange={(e) => setReceiverName(e.target.value)}
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="mjc-label">
                      <span className="req">*</span>Số điện thoại
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={receiverPhone}
                      onChange={(e) => setReceiverPhone(e.target.value)}
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="mjc-label">
                      <span className="req">*</span>Email nhận hồ sơ
                    </label>
                    <input
                      type="email"
                      className="form-control"
                      value={receiverEmail}
                      onChange={(e) => setReceiverEmail(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Thanh hành động Lưu nháp / Đăng tin dính dưới */}
          <div className="mjc-bottom-bar">
            <button
              type="button"
              className="mjc-btn-draft"
              disabled={submitting}
              onClick={() => handleSave(0)}
            >
              <BsFloppy /> Lưu nháp
            </button>
            <button
              type="button"
              className="mjc-btn-pub"
              disabled={submitting}
              onClick={() => handleSave(1)}
            >
              <BsSend /> {submitting ? "Đang đăng..." : "Đăng tin"}
            </button>
          </div>
        </div>

        {/* ==================== CỘT PHẢI: XEM TRƯỚC TIN ĐĂNG ==================== */}
        <aside className="mjc-right">
          <div className="fw-bold text-dark mb-2" style={{ fontSize: 15 }}>
            Xem trước tin đăng
          </div>
          <div className="text-muted mb-2" style={{ fontSize: 12 }}>
            Trên trang:
          </div>

          <div className="mjc-prev-tabs">
            <button
              type="button"
              className={`mjc-prev-tab ${previewTab === "list" ? "active" : ""}`}
              onClick={() => setPreviewTab("list")}
            >
              Danh sách việc làm
            </button>
            <button
              type="button"
              className={`mjc-prev-tab ${previewTab === "detail" ? "active" : ""}`}
              onClick={() => setPreviewTab("detail")}
            >
              Chi tiết tin tuyển dụng
            </button>
          </div>

          {previewTab === "list" ? (
            <div className="mjc-prev-card">
              <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
                <div className="d-flex align-items-start gap-2 overflow-hidden">
                  <div
                    className="rounded-3 d-grid place-items-center fw-bold flex-shrink-0"
                    style={{
                      width: 40,
                      height: 40,
                      background: "#eaf6fb",
                      color: "#0077a8",
                      fontSize: 15,
                    }}
                  >
                    {(company?.name || "C").charAt(0).toUpperCase()}
                  </div>
                  <div className="overflow-hidden">
                    <div className="fw-bold text-dark text-truncate" style={{ fontSize: 13.5 }}>
                      {jname || "Tiêu đề tin tuyển dụng"}
                    </div>
                    <div
                      className="text-muted text-uppercase text-truncate"
                      style={{ fontSize: 11 }}
                    >
                      {company?.name || "CÔNG TY CỦA BẠN"}
                    </div>
                  </div>
                </div>
                <span
                  className="fw-bold flex-shrink-0"
                  style={{ color: "#0077a8", fontSize: 12.2 }}
                >
                  {salaryDisplay}
                </span>
              </div>

              <div className="d-flex flex-wrap gap-1 mb-2">
                <span
                  className="badge rounded-pill fw-medium"
                  style={{ background: "#eaf6fb", color: "#0077a8", fontSize: 11 }}
                >
                  <BsGeoAlt className="me-1" />
                  {selectedLocName}
                </span>
                <span
                  className="badge rounded-pill fw-medium"
                  style={{ background: "#f1f5f9", color: "#475569", fontSize: 11 }}
                >
                  <BsPerson className="me-1" />
                  {expSelect || "Kinh nghiệm làm việc"}
                </span>
              </div>

              <div className="text-muted mb-2" style={{ fontSize: 11.5 }}>
                {workMode || "Kinh nghiệm làm việc"}
              </div>

              <div className="d-flex align-items-center justify-content-between pt-2 border-top text-muted" style={{ fontSize: 11.5 }}>
                <span>Đăng hôm nay</span>
                <span
                  className="rounded-circle border d-grid place-items-center"
                  style={{ width: 24, height: 24 }}
                >
                  <BsHeart style={{ fontSize: 11 }} />
                </span>
              </div>
            </div>
          ) : (
            <div
              className="mjc-prev-card"
              style={{ maxHeight: 340, overflowY: "auto", fontSize: 12.2, lineHeight: 1.55 }}
            >
              <div className="fw-bold text-dark mb-1" style={{ fontSize: 14 }}>
                {jname || "Tiêu đề tin tuyển dụng"}
              </div>
              <div className="fw-bold mb-2" style={{ color: "#0077a8" }}>
                {salaryDisplay} • {selectedLocName}
              </div>
              <div className="fw-bold text-dark mt-2">Mô tả công việc</div>
              <div className="text-secondary" style={{ whiteSpace: "pre-line" }}>
                {descPart || "Chưa nhập mô tả công việc."}
              </div>
              <div className="fw-bold text-dark mt-2">Yêu cầu ứng viên</div>
              <div className="text-secondary" style={{ whiteSpace: "pre-line" }}>
                {reqPart || "Chưa nhập yêu cầu ứng viên."}
              </div>
              <div className="fw-bold text-dark mt-2">Quyền lợi</div>
              <div className="text-secondary" style={{ whiteSpace: "pre-line" }}>
                {benPart || "Chưa nhập quyền lợi."}
              </div>
            </div>
          )}

          <button
            type="button"
            className="mjc-full-prev-btn"
            onClick={() => setFullPreviewOpen(true)}
          >
            Mở bản xem trước đầy đủ
          </button>
        </aside>
      </div>

      {/* Modal xem trước đầy đủ */}
      {fullPreviewOpen && (
        <div
          className="position-fixed top-0 start-0 end-0 bottom-0 d-flex align-items-center justify-content-center p-3"
          style={{ background: "rgba(15,23,42,.6)", zIndex: 1060 }}
          onClick={() => setFullPreviewOpen(false)}
        >
          <div
            className="bg-white rounded-4 shadow-lg p-4 overflow-auto"
            style={{ maxWidth: 780, width: "100%", maxHeight: "90vh" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom">
              <div>
                <h5 className="fw-bold mb-1">{jname || "Tiêu đề tin tuyển dụng"}</h5>
                <div className="text-muted small">
                  {company?.name || "Doanh nghiệp"} • {selectedLocName} •{" "}
                  <b style={{ color: "#0077a8" }}>{salaryDisplay}</b>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-light border rounded-pill px-3"
                onClick={() => setFullPreviewOpen(false)}
              >
                Đóng
              </button>
            </div>

            <div className="d-grid gap-3 small">
              <div>
                <h6 className="fw-bold text-dark">1. Mô tả công việc</h6>
                <div style={{ whiteSpace: "pre-line" }}>
                  {descPart || "Chưa nhập nội dung mô tả công việc."}
                </div>
              </div>
              <div>
                <h6 className="fw-bold text-dark">2. Yêu cầu ứng viên</h6>
                <div style={{ whiteSpace: "pre-line" }}>
                  {reqPart || "Chưa nhập nội dung yêu cầu ứng viên."}
                </div>
              </div>
              <div>
                <h6 className="fw-bold text-dark">3. Quyền lợi được hưởng</h6>
                <div style={{ whiteSpace: "pre-line" }}>
                  {benPart || "Chưa nhập nội dung quyền lợi."}
                </div>
              </div>
              <div>
                <h6 className="fw-bold text-dark">4. Địa điểm &amp; Nhận hồ sơ</h6>
                <div>Địa chỉ: {address || selectedLocName}</div>
                <div>
                  Hạn nộp: {expireAt} • Số lượng: {amount} người • Liên hệ: {receiverName} ({receiverPhone})
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
