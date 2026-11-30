import { useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  BsGrid,
  BsFileEarmarkText,
  BsLayoutTextWindowReverse,
  BsStar,
  BsLightbulb,
  BsFileText,
  BsLightningCharge,
  BsPerson,
  BsBriefcase,
  BsAward,
  BsCodeSlash,
  BsMegaphone,
  BsGraphUp,
  BsCalculator,
  BsPeople,
  BsCheck2Circle,
  BsWindow,
  BsChevronLeft,
  BsChevronRight,
  BsChevronDown,
  BsPersonFill,
  BsArrowLeft,
  BsUpload,
  BsPrinter,
  BsCheckLg,
} from "react-icons/bs";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { AppContext } from "../../App";

const CATEGORIES = [
  { key: "Tất cả", slug: "tat-ca", icon: <BsGrid /> },
  { key: "Đơn giản", slug: "don-gian", icon: <BsFileEarmarkText /> },
  { key: "Hiện đại", slug: "hien-dai", icon: <BsLayoutTextWindowReverse /> },
  { key: "Chuyên nghiệp", slug: "chuyen-nghiep", icon: <BsStar /> },
  { key: "Sáng tạo", slug: "sang-tao", icon: <BsLightbulb /> },
  { key: "Tối giản", slug: "toi-gian", icon: <BsFileText /> },
  { key: "Cổ điển", slug: "co-dien", icon: <BsLightningCharge /> },
  { key: "Sinh viên & thực tập sinh", slug: "sinh-vien", icon: <BsPerson /> },
  { key: "Có kinh nghiệm", slug: "co-kinh-nghiem", icon: <BsBriefcase /> },
  { key: "Quản lý & điều hành", slug: "quan-ly", icon: <BsAward /> },
  { key: "Công nghệ thông tin", slug: "cong-nghe-thong-tin", icon: <BsCodeSlash /> },
  { key: "Marketing", slug: "marketing", icon: <BsMegaphone /> },
  { key: "Kinh doanh", slug: "kinh-doanh", icon: <BsGraphUp /> },
  { key: "Kế toán", slug: "ke-toan", icon: <BsCalculator /> },
  { key: "Nhân sự", slug: "nhan-su", icon: <BsPeople /> },
  { key: "Thân thiện ATS", slug: "than-thien-ats", icon: <BsCheck2Circle /> },
  { key: "Header nổi bật", slug: "header-noi-bat", icon: <BsWindow /> },
];

export const CV_TEMPLATES = [
  {
    slug: "thanh-lich",
    name: "Thanh Lịch",
    enName: "Elegant",
    variant: "clean-1col",
    hasAvatar: false,
    columns: 1,
    premium: false,
    colors: ["#0099cc", "#0d6efd", "#1e293b", "#0f766e", "#7c3aed"],
    tags: ["Đơn giản", "Sinh viên & thực tập sinh", "Thân thiện ATS"],
  },
  {
    slug: "chuyen-nghiep",
    name: "Chuyên Nghiệp",
    enName: "Professional",
    variant: "right-sidebar",
    hasAvatar: true,
    columns: 2,
    premium: false,
    colors: ["#1e293b", "#0099cc", "#0d6efd", "#334155", "#0f766e"],
    tags: ["Chuyên nghiệp", "Có kinh nghiệm", "Nhân sự"],
  },
  {
    slug: "hien-dai",
    name: "Hiện Đại",
    enName: "Modern",
    variant: "bold-header",
    hasAvatar: true,
    columns: 2,
    premium: false,
    colors: ["#0e7490", "#0099cc", "#0d6efd", "#1e3a8a", "#4338ca"],
    tags: ["Hiện đại", "Có kinh nghiệm", "Header nổi bật"],
  },
  {
    slug: "ky-thuat",
    name: "Kỹ Thuật",
    enName: "Tech Pro",
    variant: "left-sidebar",
    hasAvatar: true,
    columns: 2,
    premium: false,
    colors: ["#0077a8", "#0f172a", "#0d6efd", "#0369a1", "#374151"],
    tags: ["Hiện đại", "Công nghệ thông tin", "Có kinh nghiệm"],
  },
  {
    slug: "toi-gian",
    name: "Tối Giản",
    enName: "Minimalist",
    variant: "minimal-1col",
    hasAvatar: false,
    columns: 1,
    premium: true,
    colors: ["#0f172a", "#0099cc", "#334155", "#1d4ed8", "#475569"],
    tags: ["Tối giản", "Thân thiện ATS", "Có kinh nghiệm"],
  },
  {
    slug: "dinh-cao",
    name: "Đỉnh Cao",
    enName: "Executive",
    variant: "exec-2col",
    hasAvatar: true,
    columns: 2,
    premium: true,
    colors: ["#1e3a8a", "#0f172a", "#0099cc", "#312e81", "#0f766e"],
    tags: ["Chuyên nghiệp", "Quản lý & điều hành", "Có kinh nghiệm"],
  },
  {
    slug: "an-tuong",
    name: "Ấn Tượng",
    enName: "Creative Impact",
    variant: "split-header",
    hasAvatar: true,
    columns: 2,
    premium: false,
    colors: ["#0284c7", "#0d6efd", "#6366f1", "#0891b2", "#db2777"],
    tags: ["Sáng tạo", "Marketing", "Header nổi bật"],
  },
  {
    slug: "nang-dong",
    name: "Năng Động",
    enName: "Dynamic",
    variant: "pill-2col",
    hasAvatar: true,
    columns: 2,
    premium: false,
    colors: ["#0099cc", "#2563eb", "#0891b2", "#4f46e5", "#0d9488"],
    tags: ["Sáng tạo", "Sinh viên & thực tập sinh", "Marketing"],
  },
  {
    slug: "tin-cay",
    name: "Tin Cậy",
    enName: "Trusted Classic",
    variant: "classic-1col",
    hasAvatar: false,
    columns: 1,
    premium: false,
    colors: ["#1e40af", "#1e293b", "#0099cc", "#374151", "#0f766e"],
    tags: ["Cổ điển", "Kế toán", "Thân thiện ATS"],
  },
  {
    slug: "tinh-gon",
    name: "Tinh Gọn",
    enName: "Compact",
    variant: "compact-1col",
    hasAvatar: true,
    columns: 1,
    premium: false,
    colors: ["#0099cc", "#0f172a", "#0d6efd", "#0369a1", "#4f46e5"],
    tags: ["Đơn giản", "Kinh doanh", "Thân thiện ATS"],
  },
];

const ROLE_PRESETS = {
  frontend: {
    viLabel: "Lập trình viên Frontend",
    enLabel: "Frontend Developer",
    vi: {
      name: "Nguyễn Minh Anh",
      role: "Lập trình viên Frontend",
      email: "minhanh@example.com",
      phone: "0901 234 567",
      address: "Quận 1, TP. Hồ Chí Minh",
      objectiveTitle: "MỤC TIÊU NGHỀ NGHIỆP",
      objective:
        "Lập trình viên Frontend với kinh nghiệm phát triển giao diện web bằng React, Next.js và TypeScript. Có khả năng chuyển thiết kế thành giao diện đáp ứng, tối ưu hiệu năng tải trang và phối hợp tốt với đội thiết kế, backend trong quy trình Agile. Mong muốn phát triển chuyên sâu về kiến trúc frontend và trải nghiệm người dùng.",
      expTitle: "KINH NGHIỆM LÀM VIỆC",
      expPeriod: "2024-03 – Hiện tại",
      expRole: "Lập trình viên Frontend",
      expCompany: "Công ty Công nghệ ABC",
      bullets: [
        "Phát triển hơn 15 màn hình cho ứng dụng quản lý bán hàng bằng React và TypeScript, bám sát thiết kế với độ chính xác cao.",
        "Chuyển 8 trang marketing sang Next.js với kết xuất phía máy chủ, giúp thời gian tải trang giảm khoảng 35%.",
        "Xây dựng 20 thành phần giao diện dùng chung, giảm khoảng 25% thời gian phát triển tính năng mới.",
        "Viết kiểm thử đơn vị đạt độ bao phủ 70% cho các thành phần chính, giảm lỗi phát sinh sau triển khai.",
        "Tham gia đánh giá mã qua Git, xử lý hơn 40 yêu cầu sửa lỗi giao diện trên nhiều trình duyệt.",
      ],
      eduTitle: "HỌC VẤN",
      eduPeriod: "2020-09 – 2024-06",
      eduDegree: "Cử nhân Công nghệ Thông tin",
      eduSchool: "Trường Đại học Công nghệ XYZ",
      skillTitle: "KỸ NĂNG",
      skills: [
        ["JavaScript", 5],
        ["TypeScript", 4],
        ["React", 5],
        ["HTML / CSS", 5],
        ["Next.js", 4],
        ["Git", 4],
      ],
      specTitle: "THÔNG TIN CHUYÊN MÔN",
      specLabel: "Công nghệ chính",
      specText: "JavaScript, TypeScript, React, Next.js, HTML, CSS, Git",
    },
    en: {
      name: "Minh Anh Nguyen",
      role: "Frontend Software Engineer",
      email: "minhanh@example.com",
      phone: "+84 901 234 567",
      address: "District 1, Ho Chi Minh City",
      objectiveTitle: "CAREER OBJECTIVE",
      objective:
        "Frontend Developer experienced in building responsive web applications with React, Next.js, and TypeScript. Skilled in translating Figma designs into pixel-perfect UI, optimizing Core Web Vitals, and collaborating effectively in Agile teams.",
      expTitle: "WORK EXPERIENCE",
      expPeriod: "2024-03 – Present",
      expRole: "Frontend Developer",
      expCompany: "ABC Technology Corp",
      bullets: [
        "Developed 15+ interactive dashboard screens using React and TypeScript with high design fidelity.",
        "Migrated 8 marketing pages to Next.js SSR, reducing page load times by ~35%.",
        "Built a reusable UI component library of 20+ components, cutting feature delivery time by 25%.",
        "Maintained 70% unit test coverage across core modules, minimizing post-release regressions.",
      ],
      eduTitle: "EDUCATION",
      eduPeriod: "2020-09 – 2024-06",
      eduDegree: "B.Sc. in Information Technology",
      eduSchool: "XYZ University of Technology",
      skillTitle: "SKILLS",
      skills: [
        ["JavaScript", 5],
        ["TypeScript", 4],
        ["React", 5],
        ["HTML / CSS", 5],
        ["Next.js", 4],
        ["Git", 4],
      ],
      specTitle: "TECHNICAL SUMMARY",
      specLabel: "Core Stack",
      specText: "JavaScript, TypeScript, React, Next.js, HTML5, CSS3, Git",
    },
  },
  ai: {
    viLabel: "AI / Machine Learning Engineer",
    enLabel: "AI / Machine Learning Engineer",
    vi: {
      name: "Nguyễn Minh Anh",
      role: "Kỹ sư AI / Học máy",
      email: "minhanh@example.com",
      phone: "0901 234 567",
      address: "Quận 1, TP. Hồ Chí Minh",
      objectiveTitle: "MỤC TIÊU NGHỀ NGHIỆP",
      objective:
        "Kỹ sư AI/Học máy với gần 2 năm kinh nghiệm xây dựng và triển khai mô hình xử lý ngôn ngữ tự nhiên và hệ gợi ý vào môi trường sản phẩm. Thành thạo Python, PyTorch và quy trình MLOps từ huấn luyện, đánh giá đến đóng gói và giám sát mô hình.",
      expTitle: "KINH NGHIỆM LÀM VIỆC",
      expPeriod: "2025-01 – Hiện tại",
      expRole: "Kỹ sư Học máy",
      expCompany: "Công ty Công nghệ ABC",
      bullets: [
        "Xây dựng mô hình phân loại ý định khách hàng bằng PyTorch, nâng độ chính xác từ 82% lên 91%.",
        "Phát triển hệ thống gợi ý sản phẩm kết hợp lọc cộng tác và nhúng nội dung, tăng CTR thêm 14%.",
        "Đóng gói mô hình bằng Docker và FastAPI, giảm độ trễ suy luận trung bình từ 320ms xuống 110ms.",
        "Xây dựng pipeline dữ liệu bằng SQL và Python tự động làm sạch dữ liệu huấn luyện hằng tuần.",
      ],
      eduTitle: "HỌC VẤN",
      eduPeriod: "2020-09 – 2024-06",
      eduDegree: "Cử nhân Khoa học Máy tính",
      eduSchool: "Trường Đại học Kỹ thuật XYZ",
      skillTitle: "KỸ NĂNG",
      skills: [
        ["Python", 5],
        ["PyTorch", 5],
        ["TensorFlow", 4],
        ["SQL", 4],
        ["Docker", 4],
        ["NLP / MLOps", 4],
      ],
      specTitle: "THÔNG TIN CHUYÊN MÔN",
      specLabel: "Framework",
      specText: "PyTorch, TensorFlow, Hugging Face, Scikit-learn, FastAPI, MLflow",
    },
    en: {
      name: "Minh Anh Nguyen",
      role: "AI / Machine Learning Engineer",
      email: "minhanh@example.com",
      phone: "+84 901 234 567",
      address: "District 1, Ho Chi Minh City",
      objectiveTitle: "CAREER OBJECTIVE",
      objective:
        "AI/ML Engineer with 2 years of hands-on experience building and deploying NLP and recommendation models into production using Python, PyTorch, Docker, and MLOps pipelines.",
      expTitle: "WORK EXPERIENCE",
      expPeriod: "2025-01 – Present",
      expRole: "Machine Learning Engineer",
      expCompany: "ABC Technology Corp",
      bullets: [
        "Built customer intent classification models in PyTorch, improving test accuracy from 82% to 91%.",
        "Designed hybrid recommendation engine that lifted click-through rate by 14% in A/B testing.",
        "Containerized inference APIs with Docker and FastAPI, cutting latency from 320ms to 110ms.",
      ],
      eduTitle: "EDUCATION",
      eduPeriod: "2020-09 – 2024-06",
      eduDegree: "B.Sc. in Computer Science",
      eduSchool: "XYZ University of Technology",
      skillTitle: "SKILLS",
      skills: [
        ["Python", 5],
        ["PyTorch", 5],
        ["TensorFlow", 4],
        ["SQL", 4],
        ["Docker", 4],
        ["MLOps", 4],
      ],
      specTitle: "TECHNICAL SUMMARY",
      specLabel: "Frameworks",
      specText: "PyTorch, TensorFlow, Hugging Face, Scikit-learn, FastAPI",
    },
  },
  marketing: {
    viLabel: "Chuyên viên Digital Marketing",
    enLabel: "Digital Marketing Specialist",
    vi: {
      name: "Nguyễn Minh Anh",
      role: "Chuyên viên Digital Marketing",
      email: "minhanh@example.com",
      phone: "0901 234 567",
      address: "Quận 3, TP. Hồ Chí Minh",
      objectiveTitle: "MỤC TIÊU NGHỀ NGHIỆP",
      objective:
        "Chuyên viên Digital Marketing có kinh nghiệm triển khai chiến dịch quảng cáo đa kênh (Google Ads, Meta Ads, SEO, Content), tối ưu tỷ lệ chuyển đổi và chi phí thu hút khách hàng (CAC) dựa trên phân tích dữ liệu.",
      expTitle: "KINH NGHIỆM LÀM VIỆC",
      expPeriod: "2024-02 – Hiện tại",
      expRole: "Digital Marketing Executive",
      expCompany: "Agency Truyền thông Sáng tạo XYZ",
      bullets: [
        "Quản lý ngân sách quảng cáo 300 triệu/tháng trên Facebook & Google Ads, đạt ROAS trung bình 4.2x.",
        "Tối ưu chiến lược SEO Onpage/Offpage giúp lưu lượng truy cập tự nhiên tăng 120% sau 6 tháng.",
        "Xây dựng phễu nội dung đa kênh mang về hơn 1.800 khách hàng tiềm năng mỗi quý.",
      ],
      eduTitle: "HỌC VẤN",
      eduPeriod: "2020-09 – 2024-06",
      eduDegree: "Cử nhân Marketing",
      eduSchool: "Trường Đại học Kinh tế TP.HCM",
      skillTitle: "KỸ NĂNG",
      skills: [
        ["Google Ads", 5],
        ["Meta Ads", 5],
        ["SEO / SEM", 4],
        ["GA4", 4],
        ["Content", 5],
        ["Canva/Figma", 4],
      ],
      specTitle: "THÔNG TIN CHUYÊN MÔN",
      specLabel: "Công cụ chính",
      specText: "Google Analytics 4, Meta Business Suite, Search Console, Ahrefs",
    },
    en: {
      name: "Minh Anh Nguyen",
      role: "Digital Marketing Specialist",
      email: "minhanh@example.com",
      phone: "+84 901 234 567",
      address: "District 3, Ho Chi Minh City",
      objectiveTitle: "CAREER OBJECTIVE",
      objective:
        "Performance-driven Digital Marketing Specialist skilled in multi-channel paid acquisition, SEO content strategy, and conversion rate optimization.",
      expTitle: "WORK EXPERIENCE",
      expPeriod: "2024-02 – Present",
      expRole: "Digital Marketing Executive",
      expCompany: "XYZ Creative Media",
      bullets: [
        "Managed $12k/month paid media budget across Google & Meta Ads with 4.2x average ROAS.",
        "Grew organic search traffic by 120% within 6 months via technical and content SEO.",
      ],
      eduTitle: "EDUCATION",
      eduPeriod: "2020-09 – 2024-06",
      eduDegree: "B.A. in Marketing",
      eduSchool: "University of Economics HCMC",
      skillTitle: "SKILLS",
      skills: [
        ["Google Ads", 5],
        ["Meta Ads", 5],
        ["SEO / SEM", 4],
        ["GA4", 4],
        ["Copywriting", 5],
      ],
      specTitle: "TOOLS",
      specLabel: "Marketing Stack",
      specText: "GA4, Google Ads, Meta Business Suite, Ahrefs, HubSpot",
    },
  },
  sales: {
    viLabel: "Chuyên viên Kinh doanh B2B",
    enLabel: "B2B Sales Executive",
    vi: {
      name: "Nguyễn Minh Anh",
      role: "Chuyên viên Kinh doanh B2B",
      email: "minhanh@example.com",
      phone: "0901 234 567",
      address: "Cầu Giấy, Hà Nội",
      objectiveTitle: "MỤC TIÊU NGHỀ NGHIỆP",
      objective:
        "Chuyên viên Kinh doanh B2B năng động với kỹ năng tư vấn giải pháp, đàm phán hợp đồng và phát triển mạng lưới khách hàng doanh nghiệp bền vững, liên tục vượt chỉ tiêu doanh số quý.",
      expTitle: "KINH NGHIỆM LÀM VIỆC",
      expPeriod: "2023-08 – Hiện tại",
      expRole: "Senior B2B Sales Executive",
      expCompany: "Công ty Giải pháp Doanh nghiệp Sao Việt",
      bullets: [
        "Đạt 128% KPI doanh số năm 2025, ký mới hơn 45 hợp đồng khách hàng doanh nghiệp vừa và lớn.",
        "Duy trì tỷ lệ gia hạn hợp đồng khách hàng hiện hữu ở mức 88% nhờ quy trình chăm sóc định kỳ.",
        "Phối hợp bộ phận kỹ thuật xây dựng gói đề xuất giải pháp rút ngắn chu kỳ chốt đơn 20%.",
      ],
      eduTitle: "HỌC VẤN",
      eduPeriod: "2019-09 – 2023-06",
      eduDegree: "Cử nhân Quản trị Kinh doanh",
      eduSchool: "Trường Đại học Kinh tế Quốc dân",
      skillTitle: "KỸ NĂNG",
      skills: [
        ["Đàm phán", 5],
        ["B2B Sales", 5],
        ["CRM", 4],
        ["Thuyết trình", 5],
        ["Chăm sóc KH", 5],
      ],
      specTitle: "THÔNG TIN CHUYÊN MÔN",
      specLabel: "Phần mềm CRM",
      specText: "HubSpot CRM, Salesforce, Base CRM, MS Office",
    },
    en: {
      name: "Minh Anh Nguyen",
      role: "B2B Sales Executive",
      email: "minhanh@example.com",
      phone: "+84 901 234 567",
      address: "Cau Giay, Hanoi",
      objectiveTitle: "CAREER OBJECTIVE",
      objective:
        "Results-oriented B2B Sales Executive experienced in consultative selling, enterprise account acquisition, and long-term client retention.",
      expTitle: "WORK EXPERIENCE",
      expPeriod: "2023-08 – Present",
      expRole: "Senior B2B Sales Executive",
      expCompany: "Sao Viet Enterprise Solutions",
      bullets: [
        "Achieved 128% of annual sales quota in 2025 by closing 45+ mid-market B2B contracts.",
        "Maintained an 88% annual client renewal rate through proactive account management.",
      ],
      eduTitle: "EDUCATION",
      eduPeriod: "2019-09 – 2023-06",
      eduDegree: "B.B.A. in Business Administration",
      eduSchool: "National Economics University",
      skillTitle: "SKILLS",
      skills: [
        ["Negotiation", 5],
        ["B2B Sales", 5],
        ["CRM", 4],
        ["Presentation", 5],
      ],
      specTitle: "TOOLS",
      specLabel: "CRM Stack",
      specText: "HubSpot, Salesforce, LinkedIn Sales Navigator",
    },
  },
};

const css = `
.cvt-page{background:#f8fafc;min-height:100vh;padding-bottom:64px}
.cvt-container{max-width:1180px;margin:0 auto;padding:0 16px}
.cvt-hero{padding:28px 0 18px;display:flex;align-items:center;justify-content:space-between;gap:24px}
.cvt-bc{font-size:13.5px;color:#64748b;margin-bottom:10px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.cvt-bc a{color:#0099cc;text-decoration:none;font-weight:500}
.cvt-bc a:hover{text-decoration:underline}
.cvt-bc strong{color:#1e293b;font-weight:600}
.cvt-hero h1{font-size:clamp(24px,2.6vw,32px);font-weight:800;color:#0f172a;margin:0 0 8px;letter-spacing:-.4px}
.cvt-hero p{font-size:15px;color:#64748b;margin:0;max-width:650px;line-height:1.55}
.cvt-mascot{width:130px;height:110px;flex-shrink:0;display:grid;place-items:center}

.cvt-filter-bar{display:flex;align-items:center;gap:10px;margin-bottom:14px}
.cvt-cats-scroll{
  display:flex;align-items:center;gap:8px;overflow-x:auto;scrollbar-width:none;
  flex:1;padding:2px 0;scroll-behavior:smooth;
}
.cvt-cats-scroll::-webkit-scrollbar{display:none}
.cvt-cat-pill{
  border:1px solid #e2e8f0;background:#fff;color:#334155;border-radius:999px;
  padding:8px 15px;font-size:13.5px;font-weight:600;white-space:nowrap;
  display:inline-flex;align-items:center;gap:7px;cursor:pointer;transition:all .15s;
}
.cvt-cat-pill:hover{border-color:#0099cc;color:#0099cc}
.cvt-cat-pill.active{background:#0099cc;border-color:#0099cc;color:#fff;box-shadow:0 3px 10px rgba(0,153,204,.22)}
.cvt-scroll-btn{
  width:34px;height:34px;border-radius:50%;border:1px solid #e2e8f0;background:#fff;
  color:#475569;display:grid;place-items:center;cursor:pointer;flex-shrink:0;
  box-shadow:0 2px 6px rgba(15,23,42,.05);
}
.cvt-scroll-btn:hover{border-color:#0099cc;color:#0099cc}
.cvt-lang-wrap{position:relative;flex-shrink:0}
.cvt-lang-btn{
  border:1.5px solid #0099cc;background:#fff;color:#0f172a;border-radius:999px;
  padding:7px 15px;font-size:13.5px;font-weight:600;display:inline-flex;align-items:center;gap:8px;cursor:pointer;
}
.cvt-lang-menu{
  position:absolute;right:0;top:calc(100% + 6px);background:#fff;border:1px solid #e2e8f0;
  border-radius:12px;box-shadow:0 10px 26px rgba(15,23,42,.1);padding:6px;min-width:165px;z-index:30;
}
.cvt-lang-item{
  width:100%;border:0;background:transparent;padding:8px 12px;border-radius:8px;
  text-align:left;font-size:13.5px;font-weight:600;color:#334155;display:flex;align-items:center;justify-content:space-between;cursor:pointer;
}
.cvt-lang-item:hover,.cvt-lang-item.active{background:#e7f4fb;color:#0099cc}

.cvt-subfilters{display:flex;flex-wrap:wrap;align-items:center;gap:22px;margin-bottom:24px;font-size:13.5px;color:#64748b}
.cvt-sub-group{display:flex;align-items:center;gap:8px}
.cvt-sub-chip{
  border:1px solid #e2e8f0;background:#fff;color:#334155;border-radius:999px;
  padding:5px 13px;font-size:13px;font-weight:500;cursor:pointer;transition:all .15s;
}
.cvt-sub-chip:hover{border-color:#0099cc;color:#0099cc}
.cvt-sub-chip.active{background:#e7f4fb;border-color:#0099cc;color:#0077a8;font-weight:700}

.cvt-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:26px}
.cvt-card{display:flex;flex-direction:column;gap:10px}
.cvt-sheet-frame{
  position:relative;background:#fff;border:1px solid #e5eaf2;border-radius:16px;
  overflow:hidden;box-shadow:0 4px 16px rgba(15,23,42,.05);transition:transform .2s,box-shadow .2s;
  aspect-ratio:210/285;display:flex;flex-direction:column;
}
.cvt-card:hover .cvt-sheet-frame{transform:translateY(-4px);box-shadow:0 14px 30px rgba(0,153,204,.13);border-color:#bae6fd}
.cvt-hover-mask{
  position:absolute;inset:0;background:rgba(15,23,42,.42);backdrop-filter:blur(1.5px);
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;
  opacity:0;transition:opacity .18s;padding:20px;
}
.cvt-sheet-frame:hover .cvt-hover-mask{opacity:1}
.cvt-use-btn{
  background:#0099cc;color:#fff;border:0;border-radius:999px;padding:10px 24px;
  font-size:14px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(0,153,204,.35);
}
.cvt-use-btn:hover{background:#007ea8}
.cvt-detail-btn{
  background:#fff;color:#0f172a;border:0;border-radius:999px;padding:8px 20px;
  font-size:13px;font-weight:600;text-decoration:none;
}
.cvt-premium-badge{
  position:absolute;top:12px;right:12px;z-index:3;
  background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;
  font-size:10px;font-weight:800;padding:3px 9px;border-radius:999px;letter-spacing:.5px;
}

.cvt-swatches{display:flex;align-items:center;gap:6px;padding:2px 2px 0}
.cvt-swatch{
  width:15px;height:15px;border-radius:50%;border:2px solid #fff;cursor:pointer;
  box-shadow:0 0 0 1px #cbd5e1;transition:transform .12s;padding:0;
}
.cvt-swatch.active{transform:scale(1.22);box-shadow:0 0 0 2px #0099cc}
.cvt-card-title{
  font-size:16px;font-weight:700;color:#0f172a;text-decoration:none;display:inline-flex;align-items:center;gap:8px;
}
.cvt-card-title:hover{color:#0099cc}
.cvt-tags{display:flex;flex-wrap:wrap;gap:6px}
.cvt-tag{background:#eef2f6;color:#475569;border-radius:6px;padding:3px 9px;font-size:11.5px;font-weight:500}

/* Trang chi tiết /mau-cv/chi-tiet/:slug */
.cvd-layout{display:grid;grid-template-columns:1.35fr 1fr;gap:28px;align-items:start;margin-top:16px}
.cvd-preview-box{background:#fff;border:1px solid #e2e8f0;border-radius:18px;padding:20px;box-shadow:0 6px 24px rgba(15,23,42,.06)}
.cvd-panel{background:#fff;border:1px solid #e2e8f0;border-radius:18px;padding:22px;box-shadow:0 4px 18px rgba(15,23,42,.05);position:sticky;top:86px}
.cvd-opt{
  border:1.5px solid #e2e8f0;border-radius:14px;padding:14px 16px;margin-bottom:12px;cursor:pointer;transition:all .15s;
}
.cvd-opt.active{border-color:#0099cc;background:#f4fbff}

@media(max-width:991px){
  .cvt-grid{grid-template-columns:repeat(2,1fr)}
  .cvd-layout{grid-template-columns:1fr}
  .cvt-mascot{display:none}
}
@media(max-width:600px){
  .cvt-grid{grid-template-columns:1fr}
}
`;

function DotMeter({ level = 4, color = "#0099cc", size = 4.5 }) {
  return (
    <span style={{ display: "inline-flex", gap: 2.5 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          style={{
            width: size,
            height: size,
            borderRadius: "50%",
            backgroundColor: n <= level ? color : "#cbd5e1",
          }}
        />
      ))}
    </span>
  );
}

/* ============================================================================
   BẢN VẼ TỜ CV A4 TRỰC QUAN (MINIATURE & FULL PREVIEW)
   ============================================================================ */
export function CvPaperPreview({ template, color, data, scale = "mini" }) {
  const isFull = scale === "full";
  const baseFont = isFull ? 11.5 : 6.7;
  const headingFont = isFull ? 12 : 7.2;
  const nameFont = isFull ? 22 : 13;
  const roleFont = isFull ? 13 : 7.8;
  const pad = isFull ? 28 : 16;
  const dotSize = isFull ? 7 : 4.2;

  const SectionHead = ({ children }) => (
    <div
      style={{
        color,
        fontWeight: 800,
        fontSize: headingFont,
        letterSpacing: ".4px",
        borderBottom: `1px solid ${color}33`,
        paddingBottom: isFull ? 4 : 2,
        marginBottom: isFull ? 7 : 4,
        marginTop: isFull ? 12 : 7,
      }}
    >
      {children}
    </div>
  );

  const AvatarCircle = ({ bg = "#e2e8f0", fg = "#94a3b8", sz = isFull ? 66 : 38 }) => (
    <div
      style={{
        width: sz,
        height: sz,
        borderRadius: "50%",
        background: bg,
        color: fg,
        display: "grid",
        placeItems: "center",
        fontSize: sz * 0.52,
        flexShrink: 0,
      }}
    >
      <BsPersonFill />
    </div>
  );

  const MainSections = () => (
    <>
      <SectionHead>{data.objectiveTitle}</SectionHead>
      <div style={{ color: "#334155", lineHeight: 1.45 }}>{data.objective}</div>

      <SectionHead>{data.expTitle}</SectionHead>
      <div style={{ color: "#64748b", fontSize: baseFont * 0.92 }}>{data.expPeriod}</div>
      <div style={{ fontWeight: 700, color: "#0f172a" }}>{data.expRole}</div>
      <div style={{ color: "#475569", marginBottom: 3 }}>{data.expCompany}</div>
      <ul style={{ paddingLeft: isFull ? 16 : 11, margin: 0, color: "#334155", lineHeight: 1.42 }}>
        {data.bullets.map((b, i) => (
          <li key={i} style={{ marginBottom: isFull ? 3 : 1.5 }}>
            {b}
          </li>
        ))}
      </ul>

      <SectionHead>{data.eduTitle}</SectionHead>
      <div style={{ color: "#64748b", fontSize: baseFont * 0.92 }}>{data.eduPeriod}</div>
      <div style={{ fontWeight: 700, color: "#0f172a" }}>{data.eduDegree}</div>
      <div style={{ color: "#475569" }}>{data.eduSchool}</div>
    </>
  );

  const SkillsBlock = ({ darkBg = false }) => (
    <>
      <div
        style={{
          color: darkBg ? "#fff" : color,
          fontWeight: 800,
          fontSize: headingFont,
          borderBottom: `1px solid ${darkBg ? "rgba(255,255,255,.25)" : color + "33"}`,
          paddingBottom: 3,
          marginBottom: isFull ? 8 : 5,
          marginTop: isFull ? 12 : 7,
        }}
      >
        {data.skillTitle}
      </div>
      <div style={{ display: "grid", gap: isFull ? 6 : 3.5 }}>
        {data.skills.map(([sk, lv]) => (
          <div key={sk} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4 }}>
            <span style={{ color: darkBg ? "#e2e8f0" : "#1e293b", fontWeight: 500 }}>{sk}</span>
            <DotMeter level={lv} color={darkBg ? "#38bdf8" : color} size={dotSize} />
          </div>
        ))}
      </div>

      <div
        style={{
          color: darkBg ? "#fff" : color,
          fontWeight: 800,
          fontSize: headingFont,
          borderBottom: `1px solid ${darkBg ? "rgba(255,255,255,.25)" : color + "33"}`,
          paddingBottom: 3,
          marginBottom: 4,
          marginTop: isFull ? 14 : 8,
        }}
      >
        {data.specTitle}
      </div>
      <div style={{ color: darkBg ? "#cbd5e1" : "#64748b", fontSize: baseFont * 0.92 }}>{data.specLabel}</div>
      <div style={{ color: darkBg ? "#fff" : "#1e293b", fontWeight: 600, lineHeight: 1.4 }}>{data.specText}</div>
    </>
  );

  // Variant 3: Header khối màu nổi bật (Hiện Đại / Ấn Tượng)
  if (template.variant === "bold-header" || template.variant === "split-header") {
    return (
      <div style={{ fontSize: baseFont, background: "#fff", height: "100%", display: "flex", flexDirection: "column" }}>
        <div
          style={{
            background:
              template.variant === "split-header"
                ? `linear-gradient(125deg, ${color} 0%, #0f172a 100%)`
                : color,
            color: "#fff",
            padding: `${pad * 0.85}px ${pad}px`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: isFull ? 14 : 8 }}>
            <AvatarCircle bg="rgba(255,255,255,.88)" fg={color} />
            <div>
              <div style={{ fontSize: nameFont * 0.92, fontWeight: 800, lineHeight: 1.15 }}>{data.name}</div>
              <div style={{ fontSize: roleFont, opacity: 0.92, fontWeight: 600 }}>{data.role}</div>
            </div>
          </div>
          <div style={{ textAlign: "right", fontSize: baseFont * 0.92, opacity: 0.92, lineHeight: 1.45 }}>
            <div>{data.email}</div>
            <div>{data.phone}</div>
            <div>{data.address}</div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.65fr 1fr", gap: isFull ? 20 : 12, padding: pad, flex: 1 }}>
          <div>
            <MainSections />
          </div>
          <div>
            <SkillsBlock />
          </div>
        </div>
      </div>
    );
  }

  // Variant 2: Cột phải nền xám nhạt (Chuyên Nghiệp / Đỉnh Cao / Năng Động)
  if (
    template.variant === "right-sidebar" ||
    template.variant === "exec-2col" ||
    template.variant === "pill-2col"
  ) {
    return (
      <div style={{ fontSize: baseFont, background: "#fff", height: "100%", display: "grid", gridTemplateColumns: "1.65fr 1fr" }}>
        <div style={{ padding: pad }}>
          {template.variant === "exec-2col" && (
            <div style={{ height: 4, width: 42, background: color, borderRadius: 3, marginBottom: 6 }} />
          )}
          <div style={{ fontSize: nameFont, fontWeight: 800, color: "#0f172a", lineHeight: 1.15 }}>{data.name}</div>
          <div style={{ fontSize: roleFont, fontWeight: 700, color, marginBottom: 5 }}>{data.role}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, color: "#475569", fontSize: baseFont * 0.92 }}>
            <span>{data.email}</span>
            <span>• {data.phone}</span>
            <span>• {data.address}</span>
          </div>
          <MainSections />
        </div>
        <div style={{ background: "#f1f5f9", padding: pad, borderLeft: "1px solid #e2e8f0" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: isFull ? 10 : 6 }}>
            <AvatarCircle bg="#e2e8f0" fg="#94a3b8" sz={isFull ? 74 : 44} />
          </div>
          <SkillsBlock />
        </div>
      </div>
    );
  }

  // Variant 4: Cột trái tối màu cho IT (Kỹ Thuật)
  if (template.variant === "left-sidebar") {
    return (
      <div style={{ fontSize: baseFont, background: "#fff", height: "100%", display: "grid", gridTemplateColumns: "1fr 1.75fr" }}>
        <div style={{ background: color, color: "#fff", padding: pad }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}>
            <AvatarCircle bg="rgba(255,255,255,.9)" fg={color} />
          </div>
          <div style={{ textAlign: "center", fontWeight: 800, fontSize: roleFont * 1.05 }}>{data.name}</div>
          <div style={{ textAlign: "center", fontSize: baseFont * 0.92, opacity: 0.85, marginBottom: 6 }}>{data.role}</div>
          <div style={{ fontSize: baseFont * 0.88, opacity: 0.9, lineHeight: 1.45 }}>
            <div>{data.email}</div>
            <div>{data.phone}</div>
            <div>{data.address}</div>
          </div>
          <SkillsBlock darkBg />
        </div>
        <div style={{ padding: pad }}>
          <MainSections />
        </div>
      </div>
    );
  }

  // Variant 1: 1 cột chuẩn ATS / Thanh Lịch / Tối Giản / Tin Cậy / Tinh Gọn
  return (
    <div style={{ fontSize: baseFont, background: "#fff", height: "100%", padding: pad }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <div>
          <div
            style={{
              fontSize: nameFont,
              fontWeight: 800,
              color: "#0f172a",
              lineHeight: 1.15,
              fontFamily: template.variant === "classic-1col" ? "Georgia, serif" : "inherit",
            }}
          >
            {data.name}
          </div>
          <div style={{ fontSize: roleFont, fontWeight: 700, color, marginTop: 2 }}>{data.role}</div>
        </div>
        {template.hasAvatar && <AvatarCircle bg="#e7f4fb" fg={color} />}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 6,
          color: "#475569",
          fontSize: baseFont * 0.92,
          marginTop: 5,
          paddingBottom: 5,
          borderBottom: template.variant === "minimal-1col" ? "1px solid #0f172a" : "1px solid #e2e8f0",
        }}
      >
        <span>{data.email}</span>
        <span>{data.phone}</span>
        <span>{data.address}</span>
      </div>

      <MainSections />

      <SectionHead>{data.skillTitle}</SectionHead>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 16, rowGap: 3 }}>
        {data.skills.slice(0, 4).map(([sk, lv]) => (
          <div key={sk} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ color: "#1e293b", fontWeight: 500 }}>{sk}</span>
            <DotMeter level={lv} color={color} size={dotSize} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   MASCOT ROBOT SVG (GÓC PHẢI HEADER GIỐNG PROCV/MAU-CV)
   ============================================================================ */
function CvRobotMascot() {
  return (
    <svg width="124" height="106" viewBox="0 0 124 106" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="62" cy="96" rx="46" ry="7" fill="#dbeafe" />
      <rect x="26" y="74" width="72" height="16" rx="5" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
      <circle cx="62" cy="12" r="4" fill="#0099cc" />
      <line x1="62" y1="16" x2="62" y2="24" stroke="#0099cc" strokeWidth="2.5" />
      <rect x="36" y="24" width="52" height="36" rx="16" fill="#ffffff" stroke="#0099cc" strokeWidth="2.5" />
      <rect x="43" y="31" width="38" height="20" rx="9" fill="#0f212d" />
      <circle cx="54" cy="41" r="4" fill="#38bdf8" />
      <circle cx="70" cy="41" r="4" fill="#38bdf8" />
      <path d="M57 46C59 48 65 48 67 46" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
      <rect x="44" y="61" width="36" height="18" rx="8" fill="#f0f9ff" stroke="#0099cc" strokeWidth="2" />
      <text x="62" y="73" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#0077a8">
        CV AI
      </text>
      <rect x="78" y="54" width="22" height="26" rx="3" transform="rotate(8 78 54)" fill="#fff" stroke="#0099cc" strokeWidth="1.8" />
      <line x1="82" y1="61" x2="94" y2="63" stroke="#0099cc" strokeWidth="1.8" />
      <line x1="81" y1="66" x2="93" y2="68" stroke="#94a3b8" strokeWidth="1.5" />
      <line x1="80" y1="71" x2="90" y2="73" stroke="#94a3b8" strokeWidth="1.5" />
    </svg>
  );
}

/* ============================================================================
   1. TRANG DANH SÁCH MẪU CV (/mau-cv)
   ============================================================================ */
function CvTemplates() {
  const nav = useNavigate();
  const { catSlug } = useParams();
  const { setCurrentPage } = useContext(AppContext);
  const scrollRef = useRef(null);

  const [selectedCat, setSelectedCat] = useState("Tất cả");
  const [lang, setLang] = useState("vi");
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [avatarFilter, setAvatarFilter] = useState("all"); // all | yes | no
  const [colFilter, setColFilter] = useState("all"); // all | 1 | 2
  const [cardColors, setCardColors] = useState({});

  useEffect(() => {
    setCurrentPage("cv-templates");
    window.scrollTo(0, 0);
  }, [setCurrentPage]);

  useEffect(() => {
    if (catSlug) {
      const found = CATEGORIES.find((c) => c.slug === catSlug);
      if (found) setSelectedCat(found.key);
    }
  }, [catSlug]);

  const sampleData = ROLE_PRESETS.frontend[lang];

  const filteredTemplates = useMemo(() => {
    return CV_TEMPLATES.filter((t) => {
      const matchCat = selectedCat === "Tất cả" || t.tags.includes(selectedCat);
      const matchAva =
        avatarFilter === "all" ||
        (avatarFilter === "yes" && t.hasAvatar) ||
        (avatarFilter === "no" && !t.hasAvatar);
      const matchCol =
        colFilter === "all" ||
        (colFilter === "1" && t.columns === 1) ||
        (colFilter === "2" && t.columns === 2);
      return matchCat && matchAva && matchCol;
    });
  }, [selectedCat, avatarFilter, colFilter]);

  const scrollCategories = (dir) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir * 260, behavior: "smooth" });
    }
  };

  return (
    <div className="cvt-page">
      <style>{css}</style>

      <div className="cvt-container">
        {/* Header + Mascot */}
        <div className="cvt-hero">
          <div>
            <div className="cvt-bc">
              <Link to="/">Trang chủ</Link>
              <span>›</span>
              <strong>{lang === "vi" ? "Mẫu CV tiếng Việt" : "Mẫu CV tiếng Anh"}</strong>
            </div>
            <h1>
              {lang === "vi"
                ? "Mẫu CV xin việc tiếng Việt chuẩn 2026"
                : "Mẫu CV xin việc tiếng Anh chuẩn 2026"}
            </h1>
            <p>
              Tuyển chọn 10 mẫu CV đa dạng phong cách, giúp bạn tạo dấu ấn cá nhân và kết nối mạnh mẽ hơn với nhà tuyển dụng.
            </p>
          </div>
          <div className="cvt-mascot">
            <CvRobotMascot />
          </div>
        </div>

        {/* Hàng 1: Danh mục trượt ngang + mũi tên + chọn ngôn ngữ */}
        <div className="cvt-filter-bar">
          <div className="cvt-cats-scroll" ref={scrollRef}>
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                type="button"
                className={`cvt-cat-pill ${selectedCat === c.key ? "active" : ""}`}
                onClick={() => setSelectedCat(c.key)}
              >
                {c.icon}
                <span>{c.key}</span>
              </button>
            ))}
          </div>

          <button type="button" className="cvt-scroll-btn" onClick={() => scrollCategories(-1)} title="Cuộn trái">
            <BsChevronLeft />
          </button>
          <button type="button" className="cvt-scroll-btn" onClick={() => scrollCategories(1)} title="Cuộn phải">
            <BsChevronRight />
          </button>

          <div className="cvt-lang-wrap">
            <button
              type="button"
              className="cvt-lang-btn"
              onClick={() => setLangMenuOpen((v) => !v)}
            >
              <span style={{ fontSize: 12, fontWeight: 800, color: "#0099cc" }}>
                {lang === "vi" ? "VN" : "EN"}
              </span>
              <span>{lang === "vi" ? "Tiếng Việt" : "Tiếng Anh"}</span>
              <BsChevronDown style={{ fontSize: 12 }} />
            </button>

            {langMenuOpen && (
              <div className="cvt-lang-menu">
                <button
                  type="button"
                  className={`cvt-lang-item ${lang === "vi" ? "active" : ""}`}
                  onClick={() => {
                    setLang("vi");
                    setLangMenuOpen(false);
                  }}
                >
                  <span>VN Tiếng Việt</span>
                  {lang === "vi" && <BsCheckLg />}
                </button>
                <button
                  type="button"
                  className={`cvt-lang-item ${lang === "en" ? "active" : ""}`}
                  onClick={() => {
                    setLang("en");
                    setLangMenuOpen(false);
                  }}
                >
                  <span>EN Tiếng Anh</span>
                  {lang === "en" && <BsCheckLg />}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Hàng 2: Bộ lọc Ảnh đại diện & Bố cục */}
        <div className="cvt-subfilters">
          <div className="cvt-sub-group">
            <span>Ảnh đại diện:</span>
            <button
              type="button"
              className={`cvt-sub-chip ${avatarFilter === "yes" ? "active" : ""}`}
              onClick={() => setAvatarFilter(avatarFilter === "yes" ? "all" : "yes")}
            >
              Có ảnh
            </button>
            <button
              type="button"
              className={`cvt-sub-chip ${avatarFilter === "no" ? "active" : ""}`}
              onClick={() => setAvatarFilter(avatarFilter === "no" ? "all" : "no")}
            >
              Không ảnh
            </button>
          </div>

          <div className="cvt-sub-group">
            <span>Bố cục:</span>
            <button
              type="button"
              className={`cvt-sub-chip ${colFilter === "1" ? "active" : ""}`}
              onClick={() => setColFilter(colFilter === "1" ? "all" : "1")}
            >
              Một cột
            </button>
            <button
              type="button"
              className={`cvt-sub-chip ${colFilter === "2" ? "active" : ""}`}
              onClick={() => setColFilter(colFilter === "2" ? "all" : "2")}
            >
              Hai cột
            </button>
          </div>
        </div>

        {/* Lưới 3 cột hiển thị trực tiếp bản CV thu nhỏ */}
        {filteredTemplates.length === 0 ? (
          <div className="bg-white rounded-4 border p-5 text-center">
            <h5 className="fw-bold mb-2">Không tìm thấy mẫu CV phù hợp bộ lọc</h5>
            <p className="text-muted mb-3">Hãy thử bỏ bớt điều kiện lọc ảnh đại diện hoặc bố cục cột.</p>
            <button
              type="button"
              className="cvt-use-btn"
              onClick={() => {
                setSelectedCat("Tất cả");
                setAvatarFilter("all");
                setColFilter("all");
              }}
            >
              Đặt lại bộ lọc
            </button>
          </div>
        ) : (
          <div className="cvt-grid">
            {filteredTemplates.map((tpl) => {
              const activeColor = cardColors[tpl.slug] || tpl.colors[0];
              return (
                <div key={tpl.slug} className="cvt-card">
                  <div className="cvt-sheet-frame">
                    {tpl.premium && <span className="cvt-premium-badge">PREMIUM</span>}

                    <CvPaperPreview
                      template={tpl}
                      color={activeColor}
                      data={sampleData}
                      scale="mini"
                    />

                    <div className="cvt-hover-mask">
                      <button
                        type="button"
                        className="cvt-use-btn"
                        onClick={() => nav(`/mau-cv/chi-tiet/${tpl.slug}?lang=${lang}`)}
                      >
                        Dùng mẫu
                      </button>
                      <Link
                        to={`/mau-cv/chi-tiet/${tpl.slug}?lang=${lang}`}
                        className="cvt-detail-btn"
                      >
                        Xem chi tiết
                      </Link>
                    </div>
                  </div>

                  {/* Bảng chấm màu đổi màu trực tiếp trên card */}
                  <div className="cvt-swatches">
                    {tpl.colors.map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`cvt-swatch ${activeColor === c ? "active" : ""}`}
                        style={{ backgroundColor: c }}
                        onClick={() => setCardColors((prev) => ({ ...prev, [tpl.slug]: c }))}
                        title="Đổi tông màu CV"
                      />
                    ))}
                  </div>

                  <Link
                    to={`/mau-cv/chi-tiet/${tpl.slug}?lang=${lang}`}
                    className="cvt-card-title"
                  >
                    <span>{lang === "vi" ? tpl.name : `${tpl.name} (${tpl.enName})`}</span>
                  </Link>

                  <div className="cvt-tags">
                    {tpl.tags.map((tg) => (
                      <span key={tg} className="cvt-tag">
                        {tg}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   2. TRANG CHI TIẾT & TÙY CHỈNH MẪU CV (/mau-cv/chi-tiet/:slug)
   ============================================================================ */
export function CvTemplateDetail() {
  const { slug } = useParams();
  const nav = useNavigate();
  const isAuth = useSelector((state) => state.candAuth.isAuth);
  const printRef = useRef(null);

  const template = useMemo(
    () => CV_TEMPLATES.find((t) => t.slug === slug) || CV_TEMPLATES[0],
    [slug]
  );

  const [color, setColor] = useState(template.colors[0]);
  const [sourceMode, setSourceMode] = useState("suggested"); // suggested | upload | blank
  const [lang, setLang] = useState("vi");
  const [roleKey, setRoleKey] = useState("frontend");
  const [expLevel, setExpLevel] = useState("1–2 năm");
  const [uploadedName, setUploadedName] = useState("");

  useEffect(() => {
    setColor(template.colors[0]);
    window.scrollTo(0, 0);
  }, [template]);

  const rolePreset = ROLE_PRESETS[roleKey][lang];
  const previewData = useMemo(() => {
    if (sourceMode === "blank") {
      return {
        ...rolePreset,
        name: lang === "vi" ? "Họ và Tên của bạn" : "Your Full Name",
        objective:
          lang === "vi"
            ? "Điền mục tiêu nghề nghiệp ngắn gọn, nêu bật định hướng và giá trị bạn mang lại cho doanh nghiệp..."
            : "Write a concise career objective highlighting your strengths and goals...",
      };
    }
    return {
      ...rolePreset,
      objective: `[Kinh nghiệm: ${expLevel}] ${rolePreset.objective}`,
    };
  }, [rolePreset, sourceMode, lang, expLevel]);

  const handleStartCreate = () => {
    const payload = {
      templateSlug: template.slug,
      templateName: template.name,
      color,
      sourceMode,
      lang,
      roleKey,
      expLevel,
      presetData: sourceMode === "suggested" ? previewData : null,
    };
    localStorage.setItem("selected_cv_preset", JSON.stringify(payload));

    if (!isAuth) {
      toast.info("Vui lòng đăng nhập ứng viên để lưu và chỉnh sửa CV trực tuyến!");
      nav("/dang-nhap");
      return;
    }
    nav("/candidate/resumes/create");
  };

  const related = CV_TEMPLATES.filter((t) => t.slug !== template.slug).slice(0, 3);

  return (
    <div className="cvt-page">
      <style>{css}</style>
      <div className="cvt-container pt-4">
        <div className="cvt-bc">
          <Link to="/">Trang chủ</Link>
          <span>/</span>
          <Link to="/mau-cv">Mẫu CV tiếng Việt</Link>
          <span>/</span>
          <span>{template.tags[0]}</span>
          <span>/</span>
          <strong>
            Mẫu CV {ROLE_PRESETS[roleKey].viLabel} - {template.name}
          </strong>
        </div>

        <h2 className="fw-bold mb-3" style={{ fontSize: 24, color: "#0f172a" }}>
          Mẫu CV {ROLE_PRESETS[roleKey].viLabel} {lang === "vi" ? "tiếng Việt" : "tiếng Anh"} -{" "}
          {template.name}
        </h2>

        <div className="cvd-layout">
          {/* Cột trái: Xem trực tiếp CV khổ lớn */}
          <div className="cvd-preview-box">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 pb-2 border-bottom">
              <div className="d-flex align-items-center gap-2">
                <span className="fw-semibold small text-secondary">Tông màu:</span>
                {template.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`cvt-swatch ${color === c ? "active" : ""}`}
                    style={{ width: 20, height: 20, backgroundColor: c }}
                    onClick={() => setColor(c)}
                  />
                ))}
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                onClick={() => window.print()}
              >
                <BsPrinter className="me-1" /> In / Xuất PDF nhanh
              </button>
            </div>

            <div
              ref={printRef}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: 10,
                overflow: "hidden",
                minHeight: 740,
              }}
            >
              <CvPaperPreview
                template={template}
                color={color}
                data={previewData}
                scale="full"
              />
            </div>
          </div>

          {/* Cột phải: Tùy chọn khởi tạo CV giống ProCV */}
          <div className="cvd-panel">
            <h5 className="fw-bold mb-3">Bạn muốn tạo CV từ?</h5>

            {/* Lựa chọn 1: Nội dung CV mẫu gợi ý */}
            <div
              className={`cvd-opt ${sourceMode === "suggested" ? "active" : ""}`}
              onClick={() => setSourceMode("suggested")}
            >
              <div className="d-flex align-items-center gap-2 fw-bold text-dark">
                <input
                  type="radio"
                  checked={sourceMode === "suggested"}
                  onChange={() => setSourceMode("suggested")}
                />
                <span>Nội dung CV mẫu gợi ý</span>
              </div>

              {sourceMode === "suggested" && (
                <div className="mt-3 d-grid gap-3" onClick={(e) => e.stopPropagation()}>
                  <div>
                    <div className="small fw-semibold text-secondary mb-1">Chọn ngôn ngữ</div>
                    <div className="d-flex gap-2">
                      {[
                        ["vi", "Tiếng Việt"],
                        ["en", "Tiếng Anh"],
                      ].map(([k, label]) => (
                        <button
                          key={k}
                          type="button"
                          className={`cvt-sub-chip ${lang === k ? "active" : ""}`}
                          onClick={() => setLang(k)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="small fw-semibold text-secondary mb-1">Chọn vị trí</div>
                    <select
                      className="form-select form-select-sm rounded-3"
                      value={roleKey}
                      onChange={(e) => setRoleKey(e.target.value)}
                    >
                      {Object.entries(ROLE_PRESETS).map(([k, val]) => (
                        <option key={k} value={k}>
                          {val.viLabel}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="small fw-semibold text-secondary mb-1">Số năm kinh nghiệm</div>
                    <div className="d-flex flex-wrap gap-2">
                      {["Dưới 1 năm", "1–2 năm", "3–4 năm", "Từ 5 năm"].map((lv) => (
                        <button
                          key={lv}
                          type="button"
                          className={`cvt-sub-chip ${expLevel === lv ? "active" : ""}`}
                          onClick={() => setExpLevel(lv)}
                        >
                          {lv}
                        </button>
                      ))}
                    </div>
                    <small className="text-muted d-block mt-1" style={{ fontSize: 12 }}>
                      Nội dung gợi ý được viết theo mức kinh nghiệm bạn chọn.
                    </small>
                  </div>
                </div>
              )}
            </div>

            {/* Lựa chọn 2: Nội dung CV từ máy tính */}
            <div
              className={`cvd-opt ${sourceMode === "upload" ? "active" : ""}`}
              onClick={() => setSourceMode("upload")}
            >
              <div className="d-flex align-items-center gap-2 fw-bold text-dark">
                <input
                  type="radio"
                  checked={sourceMode === "upload"}
                  onChange={() => setSourceMode("upload")}
                />
                <span>Nội dung CV từ máy tính của bạn</span>
              </div>
              {sourceMode === "upload" && (
                <div className="mt-2" onClick={(e) => e.stopPropagation()}>
                  <label className="btn btn-sm btn-outline-primary rounded-pill px-3 mt-1">
                    <BsUpload className="me-1" /> Chọn file PDF / DOCX
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      hidden
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          setUploadedName(f.name);
                          toast.success(`Đã chọn tệp: ${f.name}`);
                        }
                      }}
                    />
                  </label>
                  {uploadedName && (
                    <div className="small text-success mt-1">Đã tải lên: {uploadedName}</div>
                  )}
                </div>
              )}
            </div>

            {/* Lựa chọn 3: Tạo CV từ đầu */}
            <div
              className={`cvd-opt ${sourceMode === "blank" ? "active" : ""}`}
              onClick={() => setSourceMode("blank")}
            >
              <div className="d-flex align-items-center gap-2 fw-bold text-dark">
                <input
                  type="radio"
                  checked={sourceMode === "blank"}
                  onChange={() => setSourceMode("blank")}
                />
                <span>Tạo CV từ đầu</span>
              </div>
              <small className="text-muted d-block ms-4">
                Bắt đầu từ một khung CV trắng không có nội dung gợi ý
              </small>
            </div>

            <button
              type="button"
              className="cvt-use-btn w-100 py-2 mt-2"
              onClick={handleStartCreate}
            >
              Tạo CV
            </button>

            <Link
              to="/mau-cv"
              className="btn btn-link text-decoration-none w-100 mt-2 text-secondary small"
            >
              <BsArrowLeft className="me-1" /> Quay lại danh sách mẫu CV
            </Link>
          </div>
        </div>

        {/* Mẫu liên quan */}
        <div className="mt-5">
          <h4 className="fw-bold mb-3">Mẫu liên quan</h4>
          <div className="cvt-grid">
            {related.map((tpl) => (
              <div key={tpl.slug} className="cvt-card">
                <div className="cvt-sheet-frame">
                  {tpl.premium && <span className="cvt-premium-badge">PREMIUM</span>}
                  <CvPaperPreview
                    template={tpl}
                    color={tpl.colors[0]}
                    data={ROLE_PRESETS.frontend[lang]}
                    scale="mini"
                  />
                  <div className="cvt-hover-mask">
                    <button
                      type="button"
                      className="cvt-use-btn"
                      onClick={() => nav(`/mau-cv/chi-tiet/${tpl.slug}`)}
                    >
                      Dùng mẫu
                    </button>
                  </div>
                </div>
                <Link to={`/mau-cv/chi-tiet/${tpl.slug}`} className="cvt-card-title">
                  {tpl.name}
                </Link>
                <div className="cvt-tags">
                  {tpl.tags.map((tg) => (
                    <span key={tg} className="cvt-tag">
                      {tg}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CvTemplates;
