import { useEffect, useMemo, useState } from "react";
import {
  BsArrowLeft,
  BsStars,
  BsPencilSquare,
  BsCheckCircleFill,
  BsBriefcase,
  BsGeoAlt,
  BsCashStack,
  BsLightningChargeFill,
  BsPlusLg,
  BsX,
  BsFloppy,
  BsSendFill,
  BsArrowRepeat,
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

const AI_TEMPLATES = {
  backend: {
    label: "Kỹ sư Backend / Fullstack",
    title: "Kỹ sư Phần mềm Backend / Fullstack (Laravel, Node.js)",
    brief:
      "Tuyển 2 Kỹ sư Backend/Fullstack từ 2 năm kinh nghiệm phát triển RESTful API, tối ưu MySQL, Docker, lương 20 - 35 triệu, thưởng dự án và review lương 2 lần/năm.",
    minSalary: 20,
    maxSalary: 35,
    yoe: 2,
    amount: 2,
    skillKeywords: ["php", "laravel", "nodejs", "javascript", "mysql", "docker", "git", "rest"],
    industryHint: "công nghệ",
    desc: [
      "Thiết kế, phát triển và tối ưu hệ thống RESTful API hiệu năng cao phục vụ nền tảng web và mobile.",
      "Phối hợp chặt chẽ với đội ngũ Frontend, Product và QA/QC trong quy trình Agile/Scrum.",
      "Tối ưu câu truy vấn cơ sở dữ liệu MySQL, caching và đảm bảo tính bảo mật, ổn định của hệ thống.",
      "Tham gia review code, đề xuất giải pháp kiến trúc microservices và cải tiến CI/CD.",
    ].join("\n• "),
    req: [
      "Từ 2 năm kinh nghiệm lập trình Backend với PHP (Laravel) hoặc Node.js / TypeScript.",
      "Nắm vững thiết kế cơ sở dữ liệu quan hệ (MySQL/PostgreSQL), tối ưu index và truy vấn phức tạp.",
      "Thành thạo Git, Docker cơ bản và nguyên lý bảo mật RESTful API / JWT.",
      "Tư duy giải quyết vấn đề tốt, chủ động và có tinh thần trách nhiệm cao trong công việc.",
    ].join("\n• "),
    benefit: [
      "Thu nhập hấp dẫn từ 20 - 35 triệu VNĐ/tháng + thưởng hiệu suất dự án hàng quý.",
      "Lương tháng 13, xét duyệt tăng lương định kỳ 2 lần/năm theo năng lực thực tế.",
      "Cấp đầy đủ trang thiết bị làm việc hiện đại (MacBook/Laptop cấu hình cao, màn hình rời).",
      "Đóng BHXH, BHYT, BHTN đầy đủ + gói bảo hiểm sức khỏe cao cấp và 12 ngày phép/năm.",
    ].join("\n• "),
  },
  frontend: {
    label: "Lập trình viên Frontend ReactJS",
    title: "Senior / Middle Frontend Developer (ReactJS, TypeScript)",
    brief:
      "Cần tuyển 2 Frontend ReactJS/Next.js từ 1-2 năm kinh nghiệm, tối ưu UI/UX & hiệu năng web, lương 18 - 30 triệu.",
    minSalary: 18,
    maxSalary: 30,
    yoe: 2,
    amount: 2,
    skillKeywords: ["react", "javascript", "typescript", "html", "css", "git"],
    industryHint: "công nghệ",
    desc: [
      "Phát triển giao diện người dùng mượt mà, chuẩn responsive bằng ReactJS, Next.js và TypeScript.",
      "Chuyển đổi bản thiết kế Figma thành các UI component tái sử dụng với độ chính xác cao.",
      "Tối ưu tốc độ tải trang (Core Web Vitals) và trải nghiệm tương tác trên đa thiết bị.",
    ].join("\n• "),
    req: [
      "Từ 1 - 2 năm kinh nghiệm làm việc thực tế với ReactJS, Redux Toolkit, HTML5/CSS3 và ES6+.",
      "Có kinh nghiệm tích hợp RESTful API, xử lý bất đồng bộ và tối ưu render trong React.",
      "Có gu thẩm mỹ UI/UX tốt, tỉ mỉ trong từng chi tiết giao diện.",
    ].join("\n• "),
    benefit: [
      "Mức lương cạnh tranh 18 - 30 triệu VNĐ + thưởng KPI dự án.",
      "Môi trường công nghệ cởi mở, làm việc từ Thứ 2 - Thứ 6, hỗ trợ hybrid linh hoạt.",
      "Khám sức khỏe định kỳ hàng năm, du lịch công ty và ngân sách đào tạo chứng chỉ.",
    ].join("\n• "),
  },
  ai: {
    label: "Kỹ sư AI / Machine Learning",
    title: "Kỹ sư AI / Machine Learning (NLP & Recommendation)",
    brief:
      "Tuyển 1 Kỹ sư AI/ML thành thạo Python, PyTorch, triển khai mô hình gợi ý & NLP vào sản phẩm thực tế, lương 25 - 45 triệu.",
    minSalary: 25,
    maxSalary: 45,
    yoe: 2,
    amount: 1,
    skillKeywords: ["python", "ai", "sql", "docker", "data"],
    industryHint: "công nghệ",
    desc: [
      "Nghiên cứu, huấn luyện và triển khai các mô hình NLP, LLM và hệ thống gợi ý (Recommendation System).",
      "Xây dựng pipeline xử lý dữ liệu và đóng gói API suy luận tốc độ cao bằng FastAPI / Docker.",
      "Đo lường chất lượng mô hình qua A/B testing và giám sát hiệu năng trên môi trường production.",
    ].join("\n• "),
    req: [
      "Tốt nghiệp ĐH chuyên ngành Khoa học Máy tính, AI, Toán - Tin hoặc tương đương.",
      "Thành thạo Python, PyTorch/TensorFlow, SQL và các kỹ thuật xử lý ngôn ngữ tự nhiên.",
      "Ưu tiên ứng viên có kinh nghiệm triển khai MLOps, Docker hoặc tích hợp LLM/RAG.",
    ].join("\n• "),
    benefit: [
      "Thu nhập 25 - 45 triệu VNĐ + thưởng sáng kiến công nghệ.",
      "Cung cấp hạ tầng GPU server chuyên dụng phục vụ nghiên cứu và huấn luyện mô hình.",
      "Cơ hội làm việc trực tiếp với bài toán dữ liệu hàng triệu người dùng.",
    ].join("\n• "),
  },
  marketing: {
    label: "Digital Marketing",
    title: "Chuyên viên Digital Marketing (Performance Ads & SEO)",
    brief:
      "Tuyển 2 Digital Marketing vận hành Google Ads, Facebook Ads và SEO tổng thể, lương 12 - 22 triệu + thưởng KPI.",
    minSalary: 12,
    maxSalary: 22,
    yoe: 1,
    amount: 2,
    skillKeywords: ["marketing", "seo", "content", "ads", "google"],
    industryHint: "marketing",
    desc: [
      "Lập kế hoạch và trực tiếp triển khai các chiến dịch quảng cáo Google Ads, Facebook/TikTok Ads.",
      "Phối hợp đội ngũ Content tối ưu bài viết chuẩn SEO và trang đích chuyển đổi (Landing Page).",
      "Theo dõi báo cáo GA4, kiểm soát chi phí CPA/ROAS và đề xuất phương án tối ưu ngân sách.",
    ].join("\n• "),
    req: [
      "Tối thiểu 1 năm kinh nghiệm chạy Performance Marketing hoặc SEO tại doanh nghiệp/agency.",
      "Sử dụng thành thạo Google Analytics, Meta Business Suite và các công cụ đo lường từ khóa.",
      "Tư duy phân tích số liệu nhạy bén, sáng tạo và bắt kịp xu hướng thị trường.",
    ].join("\n• "),
    benefit: [
      "Lương cứng 12 - 22 triệu VNĐ + thưởng % vượt KPI chiến dịch hàng tháng.",
      "Được tài trợ các khóa học nâng cao chuyên môn Digital & AI Marketing.",
      "Đầy đủ chế độ bảo hiểm, thưởng lễ Tết, team building hàng quý.",
    ].join("\n• "),
  },
  sales: {
    label: "Chuyên viên Kinh doanh B2B",
    title: "Chuyên viên Kinh doanh Giải pháp Doanh nghiệp (B2B Sales)",
    brief:
      "Tuyển 3 Chuyên viên Kinh doanh B2B tư vấn khách hàng doanh nghiệp, lương cứng 12 - 18tr + hoa hồng hấp dẫn (thu nhập 25 - 40tr).",
    minSalary: 15,
    maxSalary: 35,
    yoe: 1,
    amount: 3,
    skillKeywords: ["sales", "kinh doanh", "giao tiếp", "đàm phán", "crm"],
    industryHint: "kinh doanh",
    desc: [
      "Tìm kiếm, tiếp cận và tư vấn giải pháp dịch vụ cho nhóm khách hàng doanh nghiệp (B2B).",
      "Xây dựng báo giá, thuyết trình giải pháp, đàm phán và ký kết hợp đồng thương mại.",
      "Chăm sóc khách hàng hiện hữu, duy trì tỷ lệ tái ký và mở rộng doanh thu trên tập khách hàng.",
    ].join("\n• "),
    req: [
      "Từ 1 năm kinh nghiệm B2B Sales, Tư vấn giải pháp, Phần mềm, Tài chính hoặc lĩnh vực tương đương.",
      "Kỹ năng giao tiếp, thuyết trình và đàm phán thương lượng thuyết phục.",
      "Nhiệt huyết, chủ động và định hướng mục tiêu doanh số rõ ràng.",
    ].join("\n• "),
    benefit: [
      "Thu nhập không giới hạn từ 15 - 35+ triệu VNĐ (Lương cứng đảm bảo + Hoa hồng lũy tiến cao).",
      "Được cung cấp sẵn nguồn data khách hàng tiềm năng từ bộ phận Marketing.",
      "Lộ trình thăng tiến rõ ràng lên Team Leader / Sales Manager sau 6 - 12 tháng.",
    ].join("\n• "),
  },
};

const pageCss = `
.jcp-wrap{max-width:1280px;margin:0 auto;display:grid;gap:18px;padding-bottom:48px}
.jcp-topbar{
  background:#fff;border:1px solid #e6edf5;border-radius:16px;padding:16px 22px;
  display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;
  box-shadow:0 2px 10px rgba(15,23,42,.04);
}
.jcp-mode-tabs{display:inline-flex;background:#f1f5f9;border-radius:12px;padding:4px;gap:4px}
.jcp-mode-tab{
  border:0;background:transparent;border-radius:9px;padding:8px 16px;font-size:13.5px;
  font-weight:700;color:#475569;display:inline-flex;align-items:center;gap:7px;cursor:pointer;transition:all .15s;
}
.jcp-mode-tab.active{background:#fff;color:#0077a8;box-shadow:0 2px 8px rgba(15,23,42,.08)}

.jcp-ai-hero{
  background:linear-gradient(125deg,#082032 0%,#0b3b54 55%,#0088be 100%);
  border-radius:18px;padding:22px 26px;color:#fff;box-shadow:0 10px 26px rgba(8,32,50,.16);
}
.jcp-ai-chip{
  border:1px solid rgba(255,255,255,.24);background:rgba(255,255,255,.1);color:#fff;
  border-radius:999px;padding:5px 13px;font-size:12.5px;font-weight:600;cursor:pointer;transition:all .15s;
}
.jcp-ai-chip:hover,.jcp-ai-chip.active{background:#fff;color:#082032;border-color:#fff}
.jcp-ai-input{
  width:100%;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.11);
  border-radius:12px;padding:12px 14px;color:#fff;font-size:13.5px;outline:none;resize:vertical;
}
.jcp-ai-input::placeholder{color:rgba(255,255,255,.65)}
.jcp-ai-input:focus{background:rgba(255,255,255,.16);border-color:#7dd3fc}

.jcp-grid{display:grid;grid-template-columns:1.7fr 1fr;gap:20px;align-items:start}
.jcp-card{
  background:#fff;border:1px solid #e6edf5;border-radius:16px;padding:22px 24px;
  box-shadow:0 2px 10px rgba(15,23,42,.03);
}
.jcp-card h5{font-size:16px;font-weight:800;color:#0f172a;margin:0 0 4px;display:flex;align-items:center;gap:8px}
.jcp-card-sub{font-size:12.5px;color:#64748b;margin-bottom:16px}
.jcp-label{font-size:13px;font-weight:700;color:#1e293b;margin-bottom:6px;display:block}
.jcp-pill{
  border:1px solid #dbe3ed;background:#f8fafc;color:#334155;border-radius:999px;
  padding:5px 12px;font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px;transition:all .14s;
}
.jcp-pill:hover{border-color:#0099cc;color:#0077a8}
.jcp-pill.active{background:#e7f4fb;border-color:#0099cc;color:#0077a8;font-weight:700}

.jcp-btn-primary{
  height:40px;border-radius:10px;border:0;background:#0099cc;color:#fff;
  padding:0 20px;font-size:13.5px;font-weight:700;display:inline-flex;align-items:center;gap:7px;
  cursor:pointer;box-shadow:0 4px 12px rgba(0,153,204,.25);
}
.jcp-btn-primary:hover:not(:disabled){background:#007ea8}
.jcp-btn-ghost{
  height:40px;border-radius:10px;border:1px solid #d0dbe7;background:#fff;color:#334155;
  padding:0 16px;font-size:13.5px;font-weight:600;display:inline-flex;align-items:center;gap:7px;cursor:pointer;
}
.jcp-btn-ghost:hover{border-color:#0099cc;color:#0077a8}

.jcp-sticky{position:sticky;top:78px;display:grid;gap:16px}
@media(max-width:1050px){
  .jcp-grid{grid-template-columns:1fr}
  .jcp-sticky{position:static}
}
`;

function randomGenId() {
  return "jaig_" + Math.random().toString(16).slice(2, 14);
}

export default function JobCreatePage() {
  const nav = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const company = useSelector((state) => state.employerAuth.current.employer);

  const initialMode = searchParams.get("mode") === "manual" ? "manual" : "ai_brief";
  const initialGen = searchParams.get("generation") || "";

  const [mode, setMode] = useState(initialMode);
  const [genId, setGenId] = useState(initialGen || randomGenId());
  const [activePreset, setActivePreset] = useState("backend");
  const [aiBriefText, setAiBriefText] = useState(AI_TEMPLATES.backend.brief);
  const [aiTone, setAiTone] = useState("Chuyên nghiệp");
  const [isGenerating, setIsGenerating] = useState(false);

  // Danh mục từ CSDL
  const [jtypes, setJtypes] = useState([]);
  const [jlevels, setJlevels] = useState([]);
  const [industries, setIndustries] = useState([]);
  const [locations, setLocations] = useState([]);
  const [skillsList, setSkillsList] = useState([]);
  const [skillKw, setSkillKw] = useState("");

  // State biểu mẫu JD
  const [jname, setJname] = useState(AI_TEMPLATES.backend.title);
  const [selectedIndustries, setSelectedIndustries] = useState([]);
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [jtypeId, setJtypeId] = useState("");
  const [jlevelId, setJlevelId] = useState("");
  const [amount, setAmount] = useState(AI_TEMPLATES.backend.amount);
  const [yoe, setYoe] = useState(AI_TEMPLATES.backend.yoe);
  const [negotiable, setNegotiable] = useState(false);
  const [minSalary, setMinSalary] = useState(AI_TEMPLATES.backend.minSalary);
  const [maxSalary, setMaxSalary] = useState(AI_TEMPLATES.backend.maxSalary);
  const [address, setAddress] = useState(company?.address || "Tầng 12, Tòa nhà Văn phòng Trung tâm");
  const [expireAt, setExpireAt] = useState(() => dayjs().add(30, "day").format("YYYY-MM-DD"));

  const [descPart, setDescPart] = useState("• " + AI_TEMPLATES.backend.desc);
  const [reqPart, setReqPart] = useState("• " + AI_TEMPLATES.backend.req);
  const [benPart, setBenPart] = useState("• " + AI_TEMPLATES.backend.benefit);
  const [submitting, setSubmitting] = useState(false);

  // Tải dữ liệu danh mục từ API
  useEffect(() => {
    Promise.all([
      jtypeApi.getAll().catch(() => ({ inf: [] })),
      jlevelApi.getAll().catch(() => ({ inf: [] })),
      industryApi.getAll().catch(() => ({ inf: [] })),
      locationApi.getAll().catch(() => []),
      skillApi.getReqSkills().catch(() => []),
    ]).then(([jtRes, jlRes, indRes, locRes, skRes]) => {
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

      if (jt[0]) setJtypeId(jt[0].id);
      if (jl[0]) setJlevelId(jl[0].id);
      if (inds[0]) setSelectedIndustries([inds[0].id]);
      if (locs[0]) setSelectedLocations([locs[0].id]);

      // Tự động khớp kỹ năng mặc định cho mẫu AI Brief ban đầu
      const matchedSk = sks
        .filter((s) =>
          AI_TEMPLATES.backend.skillKeywords.some((kw) =>
            s.name.toLowerCase().includes(kw)
          )
        )
        .slice(0, 6)
        .map((s) => s.id);
      if (matchedSk.length > 0) setSelectedSkills(matchedSk);
    });
  }, []);

  useEffect(() => {
    if (company?.address && !address) {
      setAddress(company.address);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [company?.address]);

  // Đồng bộ URL query khi mở bằng mode=ai_brief
  useEffect(() => {
    if (mode === "ai_brief" && !searchParams.get("generation")) {
      setSearchParams({ mode: "ai_brief", generation: genId }, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    if (nextMode === "ai_brief") {
      setSearchParams({ mode: "ai_brief", generation: genId });
    } else {
      setSearchParams({ mode: "manual" });
    }
  };

  // Trình sinh JD thông minh từ AI Brief
  const handleGenerateFromBrief = (presetKeyOverride = null) => {
    const key = presetKeyOverride || activePreset;
    const tpl = AI_TEMPLATES[key] || AI_TEMPLATES.backend;
    const brief = presetKeyOverride ? tpl.brief : aiBriefText;

    setIsGenerating(true);
    const nextGen = randomGenId();
    setGenId(nextGen);
    setSearchParams({ mode: "ai_brief", generation: nextGen });

    setTimeout(() => {
      // Trích xuất lương / năm KN nếu người dùng gõ tự do trong brief
      const salMatch = brief.match(/(\d{1,2})\s*[-–đến]+\s*(\d{1,3})\s*(tr|triệu)/i);
      const yoeMatch = brief.match(/(\d+)\s*năm/i);
      const amountMatch = brief.match(/tuyển\s*(\d+)/i);

      setJname(tpl.title);
      setMinSalary(salMatch ? Number(salMatch[1]) : tpl.minSalary);
      setMaxSalary(salMatch ? Number(salMatch[2]) : tpl.maxSalary);
      setNegotiable(false);
      setYoe(yoeMatch ? Number(yoeMatch[1]) : tpl.yoe);
      setAmount(amountMatch ? Number(amountMatch[1]) : tpl.amount);

      const tonePrefix =
        aiTone === "Trẻ trung năng động"
          ? "• Gia nhập đội ngũ trẻ trung, giàu nhiệt huyết để cùng xây dựng sản phẩm đột phá.\n• "
          : "• ";

      setDescPart(tonePrefix + tpl.desc);
      setReqPart("• " + tpl.req);
      setBenPart("• " + tpl.benefit);

      // Gợi ý ngành nghề & kỹ năng tự động từ CSDL
      if (industries.length > 0) {
        const indMatch = industries.find((ind) =>
          ind.name.toLowerCase().includes(tpl.industryHint)
        );
        if (indMatch) setSelectedIndustries([indMatch.id]);
      }

      if (skillsList.length > 0) {
        const autoSkills = skillsList
          .filter((s) =>
            tpl.skillKeywords.some((kw) => s.name.toLowerCase().includes(kw)) ||
            brief.toLowerCase().includes(s.name.toLowerCase())
          )
          .slice(0, 7)
          .map((s) => s.id);
        if (autoSkills.length > 0) setSelectedSkills(autoSkills);
      }

      setIsGenerating(false);
      toast.success(`AI Brief (${nextGen}) đã tạo xong nội dung tin tuyển dụng!`);
    }, 350);
  };

  const toggleItem = (list, setList, id) => {
    const numId = Number(id);
    if (list.includes(numId)) {
      setList(list.filter((x) => x !== numId));
    } else {
      setList([...list, numId]);
    }
  };

  // Tính điểm chất lượng JD
  const jdQuality = useMemo(() => {
    let score = 20;
    if (jname.trim().length >= 10) score += 20;
    if (!negotiable && minSalary > 0 && maxSalary >= minSalary) score += 20;
    if (descPart.length > 50 && reqPart.length > 50 && benPart.length > 40) score += 20;
    if (selectedSkills.length >= 3) score += 20;
    return Math.min(100, score);
  }, [jname, negotiable, minSalary, maxSalary, descPart, reqPart, benPart, selectedSkills]);

  const handleSaveJob = async (isActiveStatus = 1) => {
    if (!jname.trim()) {
      toast.warning("Vui lòng nhập tiêu đề tin tuyển dụng!");
      return;
    }
    if (selectedIndustries.length === 0) {
      toast.warning("Vui lòng chọn ít nhất 1 ngành nghề!");
      return;
    }
    if (selectedLocations.length === 0) {
      toast.warning("Vui lòng chọn ít nhất 1 tỉnh/thành phố làm việc!");
      return;
    }

    const fullDescription = [
      "MÔ TẢ CÔNG VIỆC:",
      descPart.trim(),
      "",
      "YÊU CẦU ỨNG VIÊN:",
      reqPart.trim(),
      "",
      "QUYỀN LỢI ĐƯỢC HƯỞNG:",
      benPart.trim(),
    ].join("\n");

    const payload = {
      jname: jname.trim(),
      jtype_id: Number(jtypeId || jtypes[0]?.id || 1),
      jlevel_id: Number(jlevelId || jlevels[0]?.id || 1),
      address: address.trim() || "Theo địa chỉ văn phòng công ty",
      amount: Math.max(1, Number(amount) || 1),
      yoe: Math.max(0, Number(yoe) || 0),
      expire_at: expireAt || dayjs().add(30, "day").format("YYYY-MM-DD"),
      industries: selectedIndustries,
      locations: selectedLocations,
      skills: selectedSkills,
      description: fullDescription,
      is_active: isActiveStatus,
    };

    if (!negotiable && minSalary !== "" && maxSalary !== "") {
      payload.min_salary = Math.max(0, Number(minSalary));
      payload.max_salary = Math.max(payload.min_salary, Number(maxSalary));
    }

    setSubmitting(true);
    try {
      await jobApi.create(payload);
      toast.success(
        isActiveStatus === 1
          ? "Đã đăng tin tuyển dụng mới thành công!"
          : "Đã lưu bản nháp tin tuyển dụng!"
      );
      nav("/employer/app/tin-tuyen-dung");
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          "Không thể lưu tin tuyển dụng, vui lòng kiểm tra lại các trường bắt buộc!"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const filteredSkills = skillsList.filter((s) =>
    s.name.toLowerCase().includes(skillKw.toLowerCase())
  );

  const selectedLocNames = locations
    .filter((l) => selectedLocations.includes(Number(l.id)))
    .map((l) => l.name);

  return (
    <div className="jcp-wrap">
      <style>{pageCss}</style>

      {/* ===== 1. THANH TIÊU ĐỀ & CHUYỂN CHẾ ĐỘ AI BRIEF / THỦ CÔNG ===== */}
      <div className="jcp-topbar">
        <div className="d-flex align-items-center gap-3">
          <button
            type="button"
            className="jcp-btn-ghost px-3"
            onClick={() => nav("/employer/app/tin-tuyen-dung")}
          >
            <BsArrowLeft /> Danh sách tin
          </button>
          <div>
            <div className="d-flex align-items-center gap-2">
              <h4 className="fw-bold mb-0" style={{ fontSize: 19, color: "#0f172a" }}>
                Tạo mới tin tuyển dụng
              </h4>
              {mode === "ai_brief" && (
                <span
                  className="badge rounded-pill px-2 py-1"
                  style={{ background: "#e7f4fb", color: "#0077a8", fontSize: 11.5 }}
                >
                  <BsStars className="me-1" />
                  {genId}
                </span>
              )}
            </div>
            <small className="text-muted">
              Soạn thảo nhanh bằng trợ lý AI Brief hoặc tùy chỉnh chi tiết từng hạng mục tuyển dụng
            </small>
          </div>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <div className="jcp-mode-tabs">
            <button
              type="button"
              className={`jcp-mode-tab ${mode === "ai_brief" ? "active" : ""}`}
              onClick={() => switchMode("ai_brief")}
            >
              <BsStars /> AI Brief
            </button>
            <button
              type="button"
              className={`jcp-mode-tab ${mode === "manual" ? "active" : ""}`}
              onClick={() => switchMode("manual")}
            >
              <BsPencilSquare /> Tự soạn thảo
            </button>
          </div>

          <button
            type="button"
            className="jcp-btn-ghost"
            disabled={submitting}
            onClick={() => handleSaveJob(0)}
          >
            <BsFloppy /> Lưu nháp
          </button>

          <button
            type="button"
            className="jcp-btn-primary"
            disabled={submitting}
            onClick={() => handleSaveJob(1)}
          >
            <BsSendFill /> {submitting ? "Đang xử lý..." : "Đăng tin ngay"}
          </button>
        </div>
      </div>

      {/* ===== 2. KHỐI TRỢ LÝ AI BRIEF (HIỆN KHI MODE = ai_brief) ===== */}
      {mode === "ai_brief" && (
        <div className="jcp-ai-hero">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
            <div className="d-flex align-items-center gap-2">
              <BsStars className="fs-5 text-warning" />
              <strong style={{ fontSize: 16 }}>
                Trợ lý AI tạo bản mô tả công việc (AI Brief)
              </strong>
            </div>
            <div className="d-flex align-items-center gap-2 small">
              <span className="opacity-75">Văn phong JD:</span>
              {["Chuyên nghiệp", "Trẻ trung năng động", "Ngắn gọn súc tích"].map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`jcp-ai-chip ${aiTone === t ? "active" : ""}`}
                  onClick={() => setAiTone(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <p className="small opacity-75 mb-3">
            Chọn nhanh mẫu vị trí phổ biến hoặc mô tả ngắn gọn yêu cầu của bạn (số lượng, năm kinh nghiệm, công nghệ, mức lương), AI sẽ tự động dựng đầy đủ bản tin chuẩn cấu trúc.
          </p>

          <div className="d-flex flex-wrap gap-2 mb-3">
            {Object.entries(AI_TEMPLATES).map(([k, item]) => (
              <button
                key={k}
                type="button"
                className={`jcp-ai-chip ${activePreset === k ? "active" : ""}`}
                onClick={() => {
                  setActivePreset(k);
                  setAiBriefText(item.brief);
                  handleGenerateFromBrief(k);
                }}
              >
                + {item.label}
              </button>
            ))}
          </div>

          <textarea
            rows={2}
            className="jcp-ai-input mb-3"
            placeholder="Nhập tóm tắt nhu cầu tuyển dụng (VD: Tuyển 2 Kỹ sư Backend Laravel 2 năm kinh nghiệm tại TP.HCM, lương 20 - 35 triệu...)"
            value={aiBriefText}
            onChange={(e) => setAiBriefText(e.target.value)}
          />

          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
            <small className="opacity-75">
              Mã phiên khởi tạo hiện tại: <b>{genId}</b>
            </small>
            <button
              type="button"
              className="btn bg-white fw-bold rounded-pill px-4 py-2 d-inline-flex align-items-center gap-2"
              style={{ color: "#082032" }}
              disabled={isGenerating}
              onClick={() => handleGenerateFromBrief()}
            >
              <BsArrowRepeat />
              {isGenerating ? "Đang sinh nội dung JD..." : "Tạo lại JD từ AI Brief"}
            </button>
          </div>
        </div>
      )}

      {/* ===== 3. FORM BIÊN TẬP CHI TIẾT (TRÁI) & XEM TRƯỚC + CHẤM ĐIỂM JD (PHẢI) ===== */}
      <div className="jcp-grid">
        <div className="d-grid gap-3">
          {/* Card 1: Thông tin chung */}
          <div className="jcp-card">
            <h5>1. Thông tin chung</h5>
            <div className="jcp-card-sub">
              Cung cấp chức danh và phân loại vị trí để ứng viên dễ dàng tìm thấy tin đăng
            </div>

            <div className="row g-3">
              <div className="col-12">
                <label className="jcp-label">
                  Tiêu đề tin tuyển dụng <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control rounded-3"
                  placeholder="VD: Kỹ sư Phần mềm Backend / Fullstack"
                  value={jname}
                  onChange={(e) => setJname(e.target.value)}
                />
              </div>

              <div className="col-md-6">
                <label className="jcp-label">
                  Hình thức làm việc <span className="text-danger">*</span>
                </label>
                <select
                  className="form-select rounded-3"
                  value={jtypeId}
                  onChange={(e) => setJtypeId(e.target.value)}
                >
                  {jtypes.map((jt) => (
                    <option key={jt.id} value={jt.id}>
                      {jt.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="jcp-label">
                  Cấp bậc <span className="text-danger">*</span>
                </label>
                <select
                  className="form-select rounded-3"
                  value={jlevelId}
                  onChange={(e) => setJlevelId(e.target.value)}
                >
                  {jlevels.map((jl) => (
                    <option key={jl.id} value={jl.id}>
                      {jl.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-4">
                <label className="jcp-label">
                  Số lượng cần tuyển <span className="text-danger">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  className="form-control rounded-3"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              <div className="col-md-4">
                <label className="jcp-label">Số năm kinh nghiệm</label>
                <input
                  type="number"
                  min={0}
                  className="form-control rounded-3"
                  value={yoe}
                  onChange={(e) => setYoe(e.target.value)}
                />
              </div>

              <div className="col-md-4">
                <label className="jcp-label">
                  Hạn nộp hồ sơ <span className="text-danger">*</span>
                </label>
                <input
                  type="date"
                  className="form-control rounded-3"
                  value={expireAt}
                  onChange={(e) => setExpireAt(e.target.value)}
                />
              </div>

              <div className="col-12">
                <label className="jcp-label">
                  Ngành nghề liên quan <span className="text-danger">*</span>
                </label>
                <div className="d-flex flex-wrap gap-2">
                  {industries.map((ind) => {
                    const active = selectedIndustries.includes(Number(ind.id));
                    return (
                      <button
                        key={ind.id}
                        type="button"
                        className={`jcp-pill ${active ? "active" : ""}`}
                        onClick={() =>
                          toggleItem(selectedIndustries, setSelectedIndustries, ind.id)
                        }
                      >
                        {active && <BsCheckLg />}
                        {ind.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Mức lương & Địa điểm */}
          <div className="jcp-card">
            <h5>2. Mức lương &amp; Địa điểm làm việc</h5>
            <div className="jcp-card-sub">
              Tin tuyển dụng công khai mức lương rõ ràng thường thu hút nhiều hơn 45% hồ sơ ứng tuyển
            </div>

            <div className="row g-3">
              <div className="col-12">
                <label className="form-check form-switch">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={negotiable}
                    onChange={(e) => setNegotiable(e.target.checked)}
                  />
                  <span className="fw-semibold small">Mức lương Thỏa thuận</span>
                </label>
              </div>

              {!negotiable && (
                <>
                  <div className="col-md-6">
                    <label className="jcp-label">Lương tối thiểu (Triệu VNĐ)</label>
                    <input
                      type="number"
                      min={0}
                      className="form-control rounded-3"
                      value={minSalary}
                      onChange={(e) => setMinSalary(e.target.value)}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="jcp-label">Lương tối đa (Triệu VNĐ)</label>
                    <input
                      type="number"
                      min={0}
                      className="form-control rounded-3"
                      value={maxSalary}
                      onChange={(e) => setMaxSalary(e.target.value)}
                    />
                  </div>
                </>
              )}

              <div className="col-12">
                <label className="jcp-label">
                  Khu vực / Tỉnh thành <span className="text-danger">*</span>
                </label>
                <div
                  className="d-flex flex-wrap gap-2 p-2 rounded-3 border bg-light bg-opacity-50"
                  style={{ maxHeight: 145, overflowY: "auto" }}
                >
                  {locations.map((loc) => {
                    const active = selectedLocations.includes(Number(loc.id));
                    return (
                      <button
                        key={loc.id}
                        type="button"
                        className={`jcp-pill ${active ? "active" : ""}`}
                        onClick={() =>
                          toggleItem(selectedLocations, setSelectedLocations, loc.id)
                        }
                      >
                        {active && <BsCheckLg />}
                        {loc.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="col-12">
                <label className="jcp-label">
                  Địa chỉ làm việc chi tiết <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control rounded-3"
                  placeholder="Số nhà, tên đường, tòa nhà, quận/huyện..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Card 3: Nội dung chi tiết 3 phần */}
          <div className="jcp-card">
            <h5>3. Nội dung chi tiết công việc</h5>
            <div className="jcp-card-sub">
              Tách rõ 3 mục giúp trang chi tiết việc làm của ứng viên hiển thị trực quan và dễ đọc nhất
            </div>

            <div className="d-grid gap-3">
              <div>
                <label className="jcp-label">
                  Mô tả công việc <span className="text-danger">*</span>
                </label>
                <textarea
                  rows={5}
                  className="form-control rounded-3"
                  value={descPart}
                  onChange={(e) => setDescPart(e.target.value)}
                />
              </div>

              <div>
                <label className="jcp-label">
                  Yêu cầu ứng viên <span className="text-danger">*</span>
                </label>
                <textarea
                  rows={5}
                  className="form-control rounded-3"
                  value={reqPart}
                  onChange={(e) => setReqPart(e.target.value)}
                />
              </div>

              <div>
                <label className="jcp-label">
                  Quyền lợi được hưởng <span className="text-danger">*</span>
                </label>
                <textarea
                  rows={4}
                  className="form-control rounded-3"
                  value={benPart}
                  onChange={(e) => setBenPart(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Card 4: Kỹ năng chuyên môn phục vụ AI Match */}
          <div className="jcp-card">
            <h5>
              4. Kỹ năng chuyên môn (AI Match)
              <span className="badge rounded-pill bg-primary-subtle text-primary fw-bold ms-1" style={{ fontSize: 11.5 }}>
                Đã chọn {selectedSkills.length}
              </span>
            </h5>
            <div className="jcp-card-sub">
              Hệ thống dựa vào các kỹ năng này để chấm điểm % phù hợp và gợi ý ứng viên tự động cho bạn
            </div>

            <input
              type="text"
              className="form-control rounded-3 mb-2"
              placeholder="Tìm kiếm kỹ năng (VD: ReactJS, PHP, Python, SQL, SEO, Sales...)"
              value={skillKw}
              onChange={(e) => setSkillKw(e.target.value)}
            />

            {selectedSkills.length > 0 && (
              <div className="d-flex flex-wrap gap-1 mb-2 p-2 rounded-3 bg-light border">
                {selectedSkills.map((id) => {
                  const sk = skillsList.find((x) => Number(x.id) === Number(id));
                  return (
                    <span
                      key={id}
                      className="badge rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1"
                      style={{ background: "#0099cc", color: "#fff", cursor: "pointer" }}
                      onClick={() => toggleItem(selectedSkills, setSelectedSkills, id)}
                    >
                      {sk?.name || id} <BsX className="fs-6" />
                    </span>
                  );
                })}
              </div>
            )}

            <div
              className="d-flex flex-wrap gap-1 p-2 rounded-3 border"
              style={{ maxHeight: 165, overflowY: "auto" }}
            >
              {filteredSkills.map((sk) => {
                const active = selectedSkills.includes(Number(sk.id));
                return (
                  <button
                    key={sk.id}
                    type="button"
                    className={`jcp-pill ${active ? "active" : ""}`}
                    onClick={() => toggleItem(selectedSkills, setSelectedSkills, sk.id)}
                  >
                    {active ? <BsCheckLg /> : <BsPlusLg style={{ fontSize: 10 }} />}
                    {sk.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ===== CỘT PHẢI: CHẤM ĐIỂM CHẤT LƯỢNG JD & XEM TRƯỚC TRỰC TIẾP ===== */}
        <div className="jcp-sticky">
          <div className="jcp-card">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <h5 className="mb-0">Điểm tối ưu JD</h5>
              <span
                className="badge rounded-pill px-3 py-1 fw-bold"
                style={{ background: "#e7f4fb", color: "#0077a8", fontSize: 13 }}
              >
                {jdQuality}/100
              </span>
            </div>
            <div className="progress mb-3" style={{ height: 8 }}>
              <div
                className="progress-bar"
                style={{ width: `${jdQuality}%`, backgroundColor: "#0099cc" }}
              />
            </div>

            <div className="d-grid gap-2 small text-secondary">
              <div className="d-flex align-items-center gap-2">
                <BsCheckCircleFill className={jname.length >= 10 ? "text-success" : "text-muted"} />
                <span>Tiêu đề vị trí cụ thể, rõ cấp bậc</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <BsCheckCircleFill className={!negotiable ? "text-success" : "text-muted"} />
                <span>Công khai khoảng lương minh bạch</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <BsCheckCircleFill
                  className={descPart && reqPart && benPart ? "text-success" : "text-muted"}
                />
                <span>Đầy đủ Mô tả • Yêu cầu • Quyền lợi</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <BsCheckCircleFill
                  className={selectedSkills.length >= 3 ? "text-success" : "text-muted"}
                />
                <span>Gắn từ 3 thẻ kỹ năng AI Match trở lên</span>
              </div>
            </div>
          </div>

          {/* Xem trước thẻ tin như bên trang Ứng viên */}
          <div className="jcp-card">
            <h5 className="mb-1">Xem trước thẻ tin tuyển dụng</h5>
            <div className="jcp-card-sub">Hiển thị trên trang tìm kiếm việc làm của ứng viên</div>

            <div className="p-3 rounded-4 border bg-light bg-opacity-50">
              <div className="d-flex align-items-center gap-2 mb-1">
                <span
                  className="badge rounded-pill px-2 py-1"
                  style={{ background: "#e7f4fb", color: "#0077a8", fontSize: 11 }}
                >
                  <BsLightningChargeFill className="text-warning me-1" /> Phản hồi nhanh
                </span>
              </div>

              <div className="fw-bold text-dark" style={{ fontSize: 15.5 }}>
                {jname || "Tiêu đề tin tuyển dụng"}
              </div>
              <div className="small text-muted mb-2">
                {company?.name || "Doanh nghiệp xác thực"}
              </div>

              <div className="d-flex flex-wrap gap-2 mb-2 small">
                <span className="badge bg-white text-primary border">
                  <BsCashStack className="me-1" />
                  {negotiable ? "Thỏa thuận" : `${minSalary} - ${maxSalary} triệu`}
                </span>
                <span className="badge bg-white text-secondary border">
                  <BsGeoAlt className="me-1" />
                  {selectedLocNames[0] || "Toàn quốc"}
                </span>
                <span className="badge bg-white text-secondary border">
                  <BsBriefcase className="me-1" />
                  {Number(yoe) > 0 ? `${yoe} năm KN` : "Không yêu cầu KN"}
                </span>
              </div>

              <div className="d-flex flex-wrap gap-1">
                {selectedSkills.slice(0, 4).map((id) => {
                  const sk = skillsList.find((x) => Number(x.id) === Number(id));
                  return (
                    <span
                      key={id}
                      className="badge rounded-pill"
                      style={{ background: "#eef6fc", color: "#0077a8", fontWeight: 600 }}
                    >
                      {sk?.name}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="d-grid gap-2 mt-3">
              <button
                type="button"
                className="jcp-btn-primary w-100 justify-content-center"
                disabled={submitting}
                onClick={() => handleSaveJob(1)}
              >
                <BsSendFill /> Đăng tin tuyển dụng ngay
              </button>
              <button
                type="button"
                className="jcp-btn-ghost w-100 justify-content-center"
                disabled={submitting}
                onClick={() => handleSaveJob(0)}
              >
                <BsFloppy /> Lưu thành bản nháp
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
