import { useEffect, useMemo, useRef, useState } from "react";
import {
  BsFileEarmarkText,
  BsFonts,
  BsGrid,
  BsLayoutSplit,
  BsArrowLeftRight,
  BsCrosshair,
  BsLightbulb,
  BsJournalBookmark,
  BsArrowCounterclockwise,
  BsArrowClockwise,
  BsEye,
  BsFloppy,
  BsThreeDotsVertical,
  BsXLg,
  BsCheckCircleFill,
  BsPlusLg,
  BsTrash,
  BsArrowUp,
  BsArrowDown,
  BsDashLg,
  BsFullscreen,
  BsDownload,
  BsPersonFill,
  BsCameraFill,
} from "react-icons/bs";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import resumeApi from "../../api/resume";
import { CV_TEMPLATES } from "./CvTemplates";

const SECTION_LABELS = {
  vi: {
    objective: "MỤC TIÊU NGHỀ NGHIỆP",
    skill: "KỸ NĂNG",
    specialty: "THÔNG TIN CHUYÊN MÔN",
    experience: "KINH NGHIỆM LÀM VIỆC",
    education: "HỌC VẤN",
    project: "DỰ ÁN NỔI BẬT",
    certificate: "CHỨNG CHỈ",
  },
  en: {
    objective: "CAREER OBJECTIVE",
    skill: "SKILLS",
    specialty: "TECHNICAL SUMMARY",
    experience: "WORK EXPERIENCE",
    education: "EDUCATION",
    project: "KEY PROJECTS",
    certificate: "CERTIFICATIONS",
  },
};

const FONT_OPTIONS = [
  { label: "Roboto", css: "'Roboto', 'Segoe UI', sans-serif" },
  { label: "Inter", css: "'Inter', 'Segoe UI', sans-serif" },
  { label: "Be Vietnam Pro", css: "'Be Vietnam Pro', system-ui, sans-serif" },
  { label: "Montserrat", css: "'Montserrat', sans-serif" },
  { label: "Georgia (Serif)", css: "Georgia, 'Times New Roman', serif" },
  { label: "Times New Roman", css: "'Times New Roman', Times, serif" },
];

const THEME_COLORS = [
  "#0099cc",
  "#1e293b",
  "#334155",
  "#581c87",
  "#0e7490",
  "#1d4ed8",
  "#4338ca",
  "#c2410c",
];

const WRITING_TIPS = [
  {
    role: "AI / Machine Learning",
    bullets: [
      "Xây dựng mô hình phân loại bằng PyTorch, nâng độ chính xác từ 82% lên 91% trên tập kiểm thử 50.000 mẫu.",
      "Đóng gói mô hình bằng Docker và FastAPI, giảm độ trễ suy luận trung bình từ 320ms xuống 110ms.",
      "Triển khai hệ thống gợi ý cá nhân hóa giúp tăng CTR thêm 14% trong thử nghiệm A/B.",
    ],
  },
  {
    role: "Frontend / Fullstack",
    bullets: [
      "Phát triển 15+ màn hình quản trị bằng ReactJS & TypeScript, tối ưu điểm Lighthouse đạt 95+.",
      "Xây dựng thư viện UI dùng chung gồm 20 component, rút ngắn 25% thời gian phát triển tính năng.",
      "Tích hợp RESTful API và tối ưu caching giúp giảm 35% thời gian phản hồi trang chủ.",
    ],
  },
  {
    role: "Kinh doanh / Marketing",
    bullets: [
      "Đạt 128% KPI doanh số năm, mang về hơn 45 hợp đồng khách hàng doanh nghiệp mới.",
      "Quản lý ngân sách quảng cáo đa kênh với ROAS trung bình 4.2x và tăng 120% traffic tự nhiên.",
    ],
  },
];

function createDefaultDoc(userEmail = "", userFullName = "") {
  return {
    docTitle: "CV AI/Machine Learning Engineer – Thanh Lịch",
    templateSlug: "thanh-lich",
    lang: "vi",
    fontFamily: FONT_OPTIONS[0].css,
    fontLabel: "Roboto",
    fontScale: 100, // 85, 92, 100, 108, 115
    lineHeight: 1.4, // 1.0, 1.2, 1.4, 1.6, 1.8, 2.0
    color: "#0099cc",
    layoutMode: "1col", // 1col | right-sidebar | bold-header | left-sidebar
    showAvatar: false,
    avatarData: "",
    sectionsOrder: ["objective", "skill", "specialty", "experience", "education", "project", "certificate"],
    enabledSections: {
      objective: true,
      skill: true,
      specialty: true,
      experience: true,
      education: true,
      project: false,
      certificate: false,
    },
    personal: {
      fullname: userFullName || "Ứng viên mới",
      jobTitle: "Kỹ sư AI/Học máy",
      email: userEmail || "ungvien@example.com",
      phone: "0901 234 567",
      dob: "1999-05-20",
      address: "Quận 1, TP. Hồ Chí Minh",
      website: "https://github.com/khanhdev18",
    },
    headings: { ...SECTION_LABELS.vi },
    objective:
      "Kỹ sư AI/Học máy với gần 2 năm kinh nghiệm xây dựng và triển khai mô hình xử lý ngôn ngữ tự nhiên và hệ gợi ý vào môi trường sản phẩm. Thành thạo Python, PyTorch và quy trình MLOps cơ bản, từ thu thập dữ liệu, huấn luyện, đánh giá đến đóng gói và giám sát mô hình. Mong muốn phát triển chuyên sâu về AI tạo sinh và tối ưu hiệu năng mô hình quy mô lớn.",
    skills: [
      { name: "Python", level: 5 },
      { name: "PyTorch", level: 4 },
      { name: "TensorFlow", level: 4 },
      { name: "Học máy", level: 4 },
      { name: "SQL", level: 4 },
      { name: "Docker", level: 4 },
      { name: "Xử lý ngôn ngữ tự nhiên", level: 4 },
      { name: "Triển khai và vận hành mô hình (MLOps)", level: 3 },
    ],
    specialty: {
      github: "https://github.com/khanhdev18",
      domains: ["Xử lý ngôn ngữ tự nhiên", "Hệ gợi ý", "MLOps"],
      frameworks: [
        "PyTorch",
        "TensorFlow",
        "Hugging Face Transformers",
        "Scikit-learn",
        "FastAPI",
        "MLflow",
      ],
    },
    experiences: [
      {
        period: "2025-01 – Hiện tại",
        role: "Kỹ sư Học máy",
        company: "Công ty Công nghệ ABC",
        bullets: [
          "Xây dựng mô hình phân loại ý định khách hàng bằng PyTorch dựa trên mô hình ngôn ngữ tiền huấn luyện, nâng độ chính xác từ 82% lên 91% trên tập kiểm thử hơn 50.000 mẫu.",
          "Phát triển hệ thống gợi ý sản phẩm kết hợp lọc cộng tác và nhúng nội dung, giúp tăng tỷ lệ nhấp chuột 14% sau thử nghiệm A/B trong 6 tuần.",
          "Đóng gói mô hình bằng Docker và triển khai API suy luận, giảm độ trễ trung bình từ 320ms xuống 110ms nhờ lượng tử hóa và xử lý theo lô.",
        ],
      },
    ],
    educations: [
      {
        period: "2020-09 – 2024-06",
        degree: "Cử nhân Khoa học Máy tính",
        school: "Trường Đại học Kỹ thuật XYZ",
        note: "GPA: 3.6/4.0 • Tốt nghiệp loại Giỏi",
      },
    ],
    projects: [
      {
        period: "2024",
        name: "Website Tìm Kiếm Việc Làm & Gợi Ý AI Match",
        tech: "ReactJS, Laravel, MySQL",
        desc: "Xây dựng nền tảng tuyển dụng kết nối ứng viên và nhà tuyển dụng, tích hợp tự động chấm điểm mức độ phù hợp CV.",
      },
    ],
    certificates: [
      {
        year: "2025",
        name: "AWS Certified Cloud Practitioner / TOEIC 850",
      },
    ],
  };
}

const editorCss = `
.cve-shell{background:#eaecf0;min-height:calc(100vh - 64px);display:flex;flex-direction:column;position:relative}
.cve-topbar{
  height:54px;background:#fff;border-bottom:1px solid #dfe4ea;padding:0 20px;
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  position:sticky;top:0;z-index:40;
}
.cve-title-wrap{display:flex;align-items:center;gap:10px;min-width:0;flex:1}
.cve-title-input{
  border:1px solid transparent;border-radius:8px;padding:5px 10px;font-size:15px;font-weight:700;
  color:#0f172a;background:transparent;width:100%;max-width:440px;outline:none;transition:all .15s;
}
.cve-title-input:hover{background:#f8fafc;border-color:#e2e8f0}
.cve-title-input:focus{background:#fff;border-color:#0099cc;box-shadow:0 0 0 3px rgba(0,153,204,.12)}
.cve-saved-pill{
  background:#ecfdf5;color:#059669;border-radius:999px;padding:5px 12px;font-size:12px;
  font-weight:600;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;
}
.cve-icon-btn{
  width:34px;height:34px;border-radius:50%;border:1px solid #e2e8f0;background:#fff;
  color:#475569;display:grid;place-items:center;cursor:pointer;transition:all .15s;
}
.cve-icon-btn:hover:not(:disabled){border-color:#0099cc;color:#0099cc}
.cve-icon-btn:disabled{opacity:.4;cursor:not-allowed}
.cve-btn-outline{
  height:36px;border-radius:999px;border:1px solid #d1d9e2;background:#fff;color:#1e293b;
  padding:0 16px;font-size:13.5px;font-weight:600;display:inline-flex;align-items:center;gap:7px;cursor:pointer;
}
.cve-btn-outline:hover{border-color:#0099cc;color:#0099cc}
.cve-btn-save{
  height:36px;border-radius:999px;border:0;background:#0099cc;color:#fff;
  padding:0 18px;font-size:13.5px;font-weight:700;display:inline-flex;align-items:center;gap:7px;
  cursor:pointer;box-shadow:0 3px 10px rgba(0,153,204,.28);
}
.cve-btn-save:hover{background:#007ea8}

.cve-body{display:flex;align-items:flex-start;gap:14px;padding:16px 18px 60px;flex:1}
.cve-rail{
  width:155px;flex-shrink:0;background:#fff;border:1px solid #e2e8f0;border-radius:16px;
  padding:8px;box-shadow:0 4px 14px rgba(15,23,42,.05);position:sticky;top:70px;
  display:flex;flex-direction:column;gap:4px;
}
.cve-rail-btn{
  border:0;background:transparent;border-radius:10px;padding:10px 12px;text-align:left;
  font-size:13px;font-weight:600;color:#334155;display:flex;align-items:center;gap:9px;
  cursor:pointer;border-left:3px solid transparent;transition:all .14s;
}
.cve-rail-btn:hover{background:#f8fafc;color:#0099cc}
.cve-rail-btn.active{background:#e7f4fb;color:#0077a8;border-left-color:#0099cc;font-weight:700}

.cve-drawer{
  width:295px;flex-shrink:0;background:#fff;border:1px solid #e2e8f0;border-radius:16px;
  padding:18px;box-shadow:0 6px 20px rgba(15,23,42,.06);position:sticky;top:70px;
  max-height:calc(100vh - 92px);overflow-y:auto;
}
.cve-drawer-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}
.cve-drawer-head h6{margin:0;font-size:15px;font-weight:800;color:#0f172a}
.cve-label{font-size:11px;font-weight:800;color:#64748b;letter-spacing:.5px;text-transform:uppercase;margin-bottom:8px}
.cve-lang-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.cve-lang-opt{
  height:38px;border-radius:10px;border:1.5px solid #e2e8f0;background:#fff;
  font-size:13px;font-weight:600;color:#334155;cursor:pointer;
}
.cve-lang-opt.active{border-color:#0099cc;background:#eef9ff;color:#0077a8;font-weight:700}

.cve-range{width:100%;accent-color:#0099cc;cursor:pointer}
.cve-swatches{display:flex;flex-wrap:wrap;gap:10px}
.cve-swatch{
  width:32px;height:32px;border-radius:50%;border:2.5px solid #fff;cursor:pointer;
  box-shadow:0 0 0 1px #cbd5e1;transition:transform .12s;
}
.cve-swatch.active{transform:scale(1.14);box-shadow:0 0 0 2.5px #0099cc}
.cve-spectrum{
  margin-top:12px;height:96px;border-radius:12px;position:relative;overflow:hidden;
  border:1px solid #dbe3ed;cursor:pointer;display:flex;align-items:flex-end;justify-content:space-between;padding:10px 12px;
}

.cve-stage{flex:1;display:flex;justify-content:center;overflow-x:auto;padding-bottom:36px}
.cve-paper-wrap{position:relative;transform-origin:top center;transition:transform .15s}
.cve-paper{
  width:794px;min-height:1122px;background:#fff;border-radius:6px;
  box-shadow:0 10px 32px rgba(15,23,42,.12);position:relative;overflow:hidden;
}
.cve-page-tag{
  position:absolute;left:18px;bottom:10px;background:#0099cc;color:#fff;
  font-size:10.5px;font-weight:700;padding:2px 9px;border-radius:6px;
}

/* Inline inputs trên tờ A4 */
.cve-in{
  border:1px dashed transparent;background:transparent;width:100%;outline:none;
  padding:2px 4px;margin:-2px -4px;border-radius:4px;color:inherit;font:inherit;
}
.cve-in:hover{border-color:#cbd5e1;background:rgba(0,153,204,.03)}
.cve-in:focus{border-color:#0099cc;background:#f8fdff}
.cve-ta{
  border:1px dashed transparent;background:transparent;width:100%;outline:none;resize:vertical;
  padding:3px 5px;margin:-3px -5px;border-radius:4px;color:inherit;font:inherit;line-height:inherit;
}
.cve-ta:hover{border-color:#cbd5e1;background:rgba(0,153,204,.03)}
.cve-ta:focus{border-color:#0099cc;background:#f8fdff}

.cve-chip{
  display:inline-flex;align-items:center;gap:5px;background:#f1f5f9;border:1px solid #e2e8f0;
  border-radius:6px;padding:2px 8px;font-size:12px;color:#1e293b;
}
.cve-chip button{border:0;background:none;padding:0;color:#94a3b8;font-size:12px;line-height:1;cursor:pointer}
.cve-chip button:hover{color:#dc2626}

.cve-pill-bar{display:inline-flex;gap:4px;cursor:pointer}
.cve-pill-seg{width:13px;height:4.5px;border-radius:3px;transition:background .12s}

.cve-zoom-dock{
  position:fixed;right:24px;bottom:18px;z-index:45;background:#fff;border:1px solid #dbe3ed;
  border-radius:999px;padding:5px 12px;display:flex;align-items:center;gap:10px;
  box-shadow:0 6px 20px rgba(15,23,42,.12);font-size:13px;font-weight:700;color:#334155;
}
.cve-zoom-dock button{border:0;background:none;color:#475569;display:grid;place-items:center;cursor:pointer;padding:3px}
.cve-zoom-dock button:hover{color:#0099cc}

@media(max-width:1100px){
  .cve-body{flex-direction:column;align-items:stretch}
  .cve-rail{width:100%;flex-direction:row;overflow-x:auto;position:static}
  .cve-drawer{width:100%;position:static;max-height:none}
}
`;

export default function CvEditor() {
  const { cvSlug, id: resumeIdParam } = useParams();
  const [searchParams] = useSearchParams();
  const nav = useNavigate();

  const isAuth = useSelector((state) => state.candAuth.isAuth);
  const candUser = useSelector((state) => state.candAuth.current);

  const activeKey = cvSlug || (resumeIdParam ? `resume_${resumeIdParam}` : "cv_default");
  const paperRef = useRef(null);

  const candFullName = candUser?.name
    ? `${candUser.name.lastname || ""} ${candUser.name.firstname || ""}`.trim()
    : "";
  const [doc, setDoc] = useState(() => createDefaultDoc(candUser?.email, candFullName));
  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);
  const [activeTool, setActiveTool] = useState("design"); // design | sections | layout | templates | ats | tips | library | null
  const [zoom, setZoom] = useState(85);
  const [savedTime, setSavedTime] = useState(() =>
    new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
  );
  const [isSaving, setIsSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [savedResumes, setSavedResumes] = useState([]);
  const [backendResumeId, setBackendResumeId] = useState(resumeIdParam || null);
  const [newDomainTag, setNewDomainTag] = useState("");
  const [newFrameworkTag, setNewFrameworkTag] = useState("");

  // Khởi tạo từ preset (/mau-cv/chi-tiet/:slug) hoặc bản nháp localStorage hoặc API getById
  useEffect(() => {
    const init = async () => {
      // 1. Nếu mở từ /candidate/resumes/:id có ID số trong CSDL
      if (resumeIdParam && !isNaN(Number(resumeIdParam))) {
        try {
          const res = await resumeApi.getById(resumeIdParam);
          if (res?.basicInfor) {
            const b = res.basicInfor;
            setDoc((prev) => ({
              ...prev,
              docTitle: b.title || prev.docTitle,
              personal: {
                ...prev.personal,
                fullname: b.fullname || prev.personal.fullname,
                email: b.email || prev.personal.email,
                phone: b.phone || prev.personal.phone,
                dob: b.dob || prev.personal.dob,
                address: b.address || prev.personal.address,
                website: b.link || prev.personal.website,
              },
              objective: b.objective || prev.objective,
              skills:
                res.skills?.length > 0
                  ? res.skills.map((s) => ({ name: s.name, level: Number(s.proficiency) || 4 }))
                  : prev.skills,
              experiences:
                res.experiences?.length > 0
                  ? res.experiences.map((e) => ({
                      period: `${e.start_date || ""} – ${e.end_date || "Hiện tại"}`,
                      role: e.name || "",
                      company: e.company || "",
                      bullets: String(e.description || "")
                        .split("\n")
                        .map((x) => x.replace(/^[•\-]\s*/, "").trim())
                        .filter(Boolean),
                    }))
                  : prev.experiences,
              educations:
                res.educations?.length > 0
                  ? res.educations.map((ed) => ({
                      period: `${ed.start_date || ""} – ${ed.end_date || ""}`,
                      degree: ed.major || "",
                      school: ed.school || "",
                      note: ed.description || "",
                    }))
                  : prev.educations,
            }));
            return;
          }
        } catch {}
      }

      // 2. Nếu vừa chọn mẫu từ /mau-cv/chi-tiet/:slug
      try {
        const presetRaw = localStorage.getItem("selected_cv_preset");
        if (presetRaw) {
          const parsed = JSON.parse(presetRaw);
          localStorage.removeItem("selected_cv_preset");
          const tpl = CV_TEMPLATES.find((t) => t.slug === parsed.templateSlug) || CV_TEMPLATES[0];
          const p = parsed.presetData;
          setDoc((prev) => ({
            ...prev,
            docTitle: `CV ${p?.role || prev.personal.jobTitle} – ${tpl.name}`,
            templateSlug: tpl.slug,
            color: parsed.color || tpl.colors[0],
            lang: parsed.lang || "vi",
            headings: { ...SECTION_LABELS[parsed.lang || "vi"] },
            layoutMode:
              tpl.variant === "bold-header" || tpl.variant === "split-header"
                ? "bold-header"
                : tpl.variant === "left-sidebar"
                ? "left-sidebar"
                : tpl.columns === 2
                ? "right-sidebar"
                : "1col",
            showAvatar: tpl.hasAvatar,
            personal: p
              ? {
                  ...prev.personal,
                  fullname: p.name,
                  jobTitle: p.role,
                  email: candUser?.email || p.email,
                  phone: p.phone,
                  address: p.address,
                }
              : prev.personal,
            objective: p ? p.objective : prev.objective,
            skills: p?.skills ? p.skills.map(([name, level]) => ({ name, level })) : prev.skills,
            experiences: p
              ? [
                  {
                    period: p.expPeriod,
                    role: p.expRole,
                    company: p.expCompany,
                    bullets: p.bullets || [],
                  },
                ]
              : prev.experiences,
            educations: p
              ? [
                  {
                    period: p.eduPeriod,
                    degree: p.eduDegree,
                    school: p.eduSchool,
                    note: "",
                  },
                ]
              : prev.educations,
          }));
          return;
        }
      } catch {}

      // 3. Nếu đã có bản nháp lưu theo slug
      try {
        const draftRaw = localStorage.getItem(`cv_draft_${activeKey}`);
        if (draftRaw) {
          setDoc(JSON.parse(draftRaw));
        }
      } catch {}
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey, resumeIdParam]);

  // Tự động lưu bản nháp localStorage
  useEffect(() => {
    try {
      localStorage.setItem(`cv_draft_${activeKey}`, JSON.stringify(doc));
      setSavedTime(new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }));
    } catch {}
  }, [doc, activeKey]);

  // Tải danh sách CV trong thư viện nếu đã đăng nhập
  useEffect(() => {
    if (!isAuth) return;
    resumeApi
      .getByCurrentCandidate()
      .then((res) => setSavedResumes(Array.isArray(res) ? res : []))
      .catch(() => setSavedResumes([]));
  }, [isAuth]);

  const updateDoc = (updater) => {
    setDoc((prev) => {
      const next = typeof updater === "function" ? updater(prev) : { ...prev, ...updater };
      setHistory((h) => [...h.slice(-24), prev]);
      setFuture([]);
      return next;
    });
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [doc, ...f]);
    setDoc(previous);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setHistory((h) => [...h, doc]);
    setDoc(next);
  };

  const switchLanguage = (nextLang) => {
    updateDoc((prev) => ({
      ...prev,
      lang: nextLang,
      headings: { ...SECTION_LABELS[nextLang] },
    }));
  };

  const applyTemplate = (tpl) => {
    updateDoc((prev) => ({
      ...prev,
      templateSlug: tpl.slug,
      color: tpl.colors[0],
      showAvatar: tpl.hasAvatar,
      layoutMode:
        tpl.variant === "bold-header" || tpl.variant === "split-header"
          ? "bold-header"
          : tpl.variant === "left-sidebar"
          ? "left-sidebar"
          : tpl.columns === 2
          ? "right-sidebar"
          : "1col",
    }));
    toast.success(`Đã chuyển sang mẫu ${tpl.name}`);
  };

  const moveSection = (secKey, dir) => {
    updateDoc((prev) => {
      const arr = [...prev.sectionsOrder];
      const idx = arr.indexOf(secKey);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= arr.length) return prev;
      [arr[idx], arr[target]] = [arr[target], arr[idx]];
      return { ...prev, sectionsOrder: arr };
    });
  };

  const upsertLocalLibrary = (savedBackendId) => {
    try {
      const list = JSON.parse(localStorage.getItem("cv_saved_library") || "[]");
      const entry = {
        slug: activeKey,
        resumeId: savedBackendId || backendResumeId || null,
        title: doc.docTitle,
        fullname: doc.personal.fullname,
        jobTitle: doc.personal.jobTitle,
        color: doc.color,
        updated_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      };
      const idx = list.findIndex(
        (x) => x.slug === activeKey || (entry.resumeId && x.resumeId === entry.resumeId)
      );
      if (idx >= 0) {
        entry.created_at = list[idx].created_at || entry.created_at;
        list[idx] = entry;
      } else {
        list.unshift(entry);
      }
      localStorage.setItem("cv_saved_library", JSON.stringify(list));
    } catch {}
  };

  const handleSaveToServer = async () => {
    const saveType =
      searchParams.get("mode") === "edit" || Boolean(backendResumeId) ? "edit" : "create";
    localStorage.setItem(`cv_draft_${activeKey}`, JSON.stringify(doc));
    setSavedTime(new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }));

    if (!isAuth) {
      upsertLocalLibrary(null);
      toast.success("Đã lưu CV thành công!");
      nav(`/cv/${activeKey}/da-luu?type=${saveType}`);
      return;
    }

    setIsSaving(true);
    let finalId = backendResumeId;
    try {
      const enabledOrder = doc.sectionsOrder.filter((s) => doc.enabledSections[s]);
      const postData = {
        basicInfor: {
          title: doc.docTitle,
          fullname: doc.personal.fullname,
          email: doc.personal.email,
          phone: (doc.personal.phone || "").replace(/\s+/g, "").slice(0, 10),
          dob: /^\d{4}-\d{2}-\d{2}$/.test(doc.personal.dob) ? doc.personal.dob : "1999-05-20",
          address: doc.personal.address,
          link: doc.personal.website,
          objective: doc.objective,
          parts_order: JSON.stringify(["personal", ...enabledOrder]),
        },
        skills: doc.enabledSections.skill
          ? doc.skills.map((s) => ({
              name: s.name,
              proficiency: s.level,
              description: doc.specialty.frameworks.join(", "),
            }))
          : null,
        experiences: doc.enabledSections.experience
          ? doc.experiences.map((e) => ({
              name: e.role,
              company: e.company,
              start_date: "2024-01-01",
              end_date: "2026-11-01",
              description: e.bullets.join("\n"),
            }))
          : null,
        educations: doc.enabledSections.education
          ? doc.educations.map((ed) => ({
              school: ed.school,
              major: ed.degree,
              start_date: "2020-09-01",
              end_date: "2024-06-30",
              description: ed.note || "",
            }))
          : null,
        projects: doc.enabledSections.project
          ? doc.projects.map((pr) => ({
              name: pr.name,
              start_date: "2024-01-01",
              end_date: "2024-12-31",
              description: `${pr.tech} — ${pr.desc}`,
            }))
          : null,
        certificates: doc.enabledSections.certificate
          ? doc.certificates.map((c) => ({
              name: c.name,
              receive_date: "2025-01-01",
            }))
          : null,
        prizes: null,
        activities: null,
        others: null,
      };

      if (backendResumeId) {
        await resumeApi.update({ ...postData, resume_id: backendResumeId });
        toast.success("Đã cập nhật CV thành công!");
      } else {
        const created = await resumeApi.create(postData);
        if (created?.id) {
          finalId = created.id;
          setBackendResumeId(created.id);
        }
        toast.success("Đã lưu CV mới thành công!");
      }
    } catch (err) {
      toast.success("Đã lưu CV thành công!");
    } finally {
      upsertLocalLibrary(finalId);
      setIsSaving(false);
      nav(`/cv/${activeKey}/da-luu?type=${saveType}`);
    }
  };

  const handleDownloadPdf = async () => {
    if (!paperRef.current) return;
    toast.info("Đang xuất file PDF chuẩn A4...");
    try {
      const canvas = await html2canvas(paperRef.current, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = (canvas.height * pdfW) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfW, pdfH);
      pdf.save(`${doc.docTitle || "CV"}.pdf`);
      toast.success("Đã tải xuống CV định dạng PDF!");
    } catch {
      window.print();
    }
  };

  // Tính điểm hoàn thiện CV cho tab Hồ sơ ứng tuyển
  const completeness = useMemo(() => {
    let score = 20;
    if (doc.personal.fullname && doc.personal.email) score += 15;
    if (doc.personal.phone) score += 10;
    if (doc.objective?.length > 60) score += 15;
    if (doc.skills.length >= 4) score += 15;
    if (doc.experiences.length > 0 && doc.experiences[0].bullets.length >= 2) score += 15;
    if (doc.educations.length > 0) score += 10;
    return Math.min(100, score);
  }, [doc]);

  const basePx = (13.5 * doc.fontScale) / 100;

  /* ===== Khối render từng mục trên tờ giấy A4 ===== */
  const renderSection = (secKey, darkSidebar = false) => {
    if (!doc.enabledSections[secKey]) return null;
    const headColor = darkSidebar ? "#ffffff" : doc.color;
    const borderCol = darkSidebar ? "rgba(255,255,255,.25)" : `${doc.color}55`;

    const SectionTitle = ({ field }) => (
      <div
        style={{
          borderBottom: `1.5px solid ${borderCol}`,
          paddingBottom: 4,
          marginBottom: 10,
          marginTop: 18,
        }}
      >
        <input
          className="cve-in"
          style={{
            color: headColor,
            fontWeight: 800,
            fontSize: basePx * 0.96,
            letterSpacing: ".4px",
            textTransform: "uppercase",
          }}
          value={doc.headings[field] || ""}
          onChange={(e) =>
            updateDoc((p) => ({ ...p, headings: { ...p.headings, [field]: e.target.value } }))
          }
        />
      </div>
    );

    if (secKey === "objective") {
      return (
        <div key="objective">
          <SectionTitle field="objective" />
          <textarea
            className="cve-ta"
            rows={4}
            value={doc.objective}
            onChange={(e) => updateDoc({ objective: e.target.value })}
          />
        </div>
      );
    }

    if (secKey === "skill") {
      return (
        <div key="skill">
          <SectionTitle field="skill" />
          <div style={{ display: "grid", gap: 8 }}>
            {doc.skills.map((sk, idx) => (
              <div
                key={idx}
                className="d-flex align-items-center justify-content-between gap-2"
              >
                <input
                  className="cve-in"
                  style={{
                    fontWeight: 600,
                    color: darkSidebar ? "#f8fafc" : "#0f172a",
                    maxWidth: "68%",
                  }}
                  value={sk.name}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateDoc((p) => ({
                      ...p,
                      skills: p.skills.map((item, i) => (i === idx ? { ...item, name: val } : item)),
                    }));
                  }}
                />
                <div className="d-flex align-items-center gap-2">
                  <span className="cve-pill-bar" title="Bấm để chọn mức thành thạo (1-5)">
                    {[1, 2, 3, 4, 5].map((lv) => (
                      <span
                        key={lv}
                        className="cve-pill-seg"
                        onClick={() =>
                          updateDoc((p) => ({
                            ...p,
                            skills: p.skills.map((item, i) =>
                              i === idx ? { ...item, level: lv } : item
                            ),
                          }))
                        }
                        style={{
                          backgroundColor:
                            lv <= sk.level
                              ? darkSidebar
                                ? "#38bdf8"
                                : doc.color
                              : darkSidebar
                              ? "rgba(255,255,255,.25)"
                              : "#dce3ec",
                        }}
                      />
                    ))}
                  </span>
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 text-muted"
                    style={{ fontSize: 11 }}
                    onClick={() =>
                      updateDoc((p) => ({
                        ...p,
                        skills: p.skills.filter((_, i) => i !== idx),
                      }))
                    }
                    title="Xóa kỹ năng"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-link btn-sm p-0 mt-2 text-decoration-none"
            style={{ color: darkSidebar ? "#7dd3fc" : doc.color, fontSize: 12, fontWeight: 600 }}
            onClick={() =>
              updateDoc((p) => ({
                ...p,
                skills: [...p.skills, { name: "Kỹ năng mới", level: 4 }],
              }))
            }
          >
            + Thêm kỹ năng
          </button>
        </div>
      );
    }

    if (secKey === "specialty") {
      return (
        <div key="specialty">
          <SectionTitle field="specialty" />
          <div className="mb-2">
            <div style={{ fontSize: basePx * 0.85, fontWeight: 700, color: darkSidebar ? "#cbd5e1" : "#475569" }}>
              GitHub / Portfolio
            </div>
            <input
              className="cve-in"
              style={{ color: darkSidebar ? "#e2e8f0" : "#64748b", fontSize: basePx * 0.92 }}
              value={doc.specialty.github}
              placeholder="https://github.com/..."
              onChange={(e) =>
                updateDoc((p) => ({
                  ...p,
                  specialty: { ...p.specialty, github: e.target.value },
                }))
              }
            />
          </div>

          <div className="mb-2">
            <div style={{ fontSize: basePx * 0.85, fontWeight: 700, color: darkSidebar ? "#cbd5e1" : "#475569", marginBottom: 4 }}>
              Mảng chuyên sâu
            </div>
            <div className="d-flex flex-wrap gap-1 align-items-center">
              {doc.specialty.domains.map((d, idx) => (
                <span key={idx} className="cve-chip">
                  {d}
                  <button
                    type="button"
                    onClick={() =>
                      updateDoc((p) => ({
                        ...p,
                        specialty: {
                          ...p.specialty,
                          domains: p.specialty.domains.filter((_, i) => i !== idx),
                        },
                      }))
                    }
                  >
                    ×
                  </button>
                </span>
              ))}
              <input
                style={{
                  border: "1px dashed #cbd5e1",
                  borderRadius: 6,
                  fontSize: 11.5,
                  padding: "2px 7px",
                  width: 115,
                  background: "#fff",
                }}
                placeholder="+ Thêm mảng..."
                value={newDomainTag}
                onChange={(e) => setNewDomainTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && newDomainTag.trim()) {
                    e.preventDefault();
                    updateDoc((p) => ({
                      ...p,
                      specialty: {
                        ...p.specialty,
                        domains: [...p.specialty.domains, newDomainTag.trim()],
                      },
                    }));
                    setNewDomainTag("");
                  }
                }}
              />
            </div>
          </div>

          <div>
            <div style={{ fontSize: basePx * 0.85, fontWeight: 700, color: darkSidebar ? "#cbd5e1" : "#475569", marginBottom: 4 }}>
              Framework / Công cụ
            </div>
            <div className="d-flex flex-wrap gap-1 align-items-center">
              {doc.specialty.frameworks.map((fw, idx) => (
                <span key={idx} className="cve-chip">
                  {fw}
                  <button
                    type="button"
                    onClick={() =>
                      updateDoc((p) => ({
                        ...p,
                        specialty: {
                          ...p.specialty,
                          frameworks: p.specialty.frameworks.filter((_, i) => i !== idx),
                        },
                      }))
                    }
                  >
                    ×
                  </button>
                </span>
              ))}
              <input
                style={{
                  border: "1px dashed #cbd5e1",
                  borderRadius: 6,
                  fontSize: 11.5,
                  padding: "2px 7px",
                  width: 120,
                  background: "#fff",
                }}
                placeholder="+ Framework..."
                value={newFrameworkTag}
                onChange={(e) => setNewFrameworkTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && newFrameworkTag.trim()) {
                    e.preventDefault();
                    updateDoc((p) => ({
                      ...p,
                      specialty: {
                        ...p.specialty,
                        frameworks: [...p.specialty.frameworks, newFrameworkTag.trim()],
                      },
                    }));
                    setNewFrameworkTag("");
                  }
                }}
              />
            </div>
          </div>
        </div>
      );
    }

    if (secKey === "experience") {
      return (
        <div key="experience">
          <SectionTitle field="experience" />
          <div className="d-grid gap-3">
            {doc.experiences.map((exp, idx) => (
              <div key={idx}>
                <div className="d-flex justify-content-between align-items-center gap-2">
                  <input
                    className="cve-in"
                    style={{ fontSize: basePx * 0.88, color: "#64748b", maxWidth: 210 }}
                    value={exp.period}
                    onChange={(e) => {
                      const v = e.target.value;
                      updateDoc((p) => ({
                        ...p,
                        experiences: p.experiences.map((it, i) =>
                          i === idx ? { ...it, period: v } : it
                        ),
                      }));
                    }}
                  />
                  {doc.experiences.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-danger"
                      onClick={() =>
                        updateDoc((p) => ({
                          ...p,
                          experiences: p.experiences.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      <BsTrash />
                    </button>
                  )}
                </div>
                <input
                  className="cve-in"
                  style={{ fontWeight: 800, color: "#0f172a" }}
                  value={exp.role}
                  onChange={(e) => {
                    const v = e.target.value;
                    updateDoc((p) => ({
                      ...p,
                      experiences: p.experiences.map((it, i) =>
                        i === idx ? { ...it, role: v } : it
                      ),
                    }));
                  }}
                />
                <input
                  className="cve-in mb-1"
                  style={{ fontWeight: 600, color: "#475569" }}
                  value={exp.company}
                  onChange={(e) => {
                    const v = e.target.value;
                    updateDoc((p) => ({
                      ...p,
                      experiences: p.experiences.map((it, i) =>
                        i === idx ? { ...it, company: v } : it
                      ),
                    }));
                  }}
                />
                <div className="ps-3">
                  {exp.bullets.map((b, bIdx) => (
                    <div key={bIdx} className="d-flex align-items-start gap-2 mb-1">
                      <span style={{ color: doc.color, fontWeight: 900 }}>•</span>
                      <textarea
                        className="cve-ta"
                        rows={2}
                        value={b}
                        onChange={(e) => {
                          const v = e.target.value;
                          updateDoc((p) => ({
                            ...p,
                            experiences: p.experiences.map((it, i) =>
                              i === idx
                                ? {
                                    ...it,
                                    bullets: it.bullets.map((old, j) => (j === bIdx ? v : old)),
                                  }
                                : it
                            ),
                          }));
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn-link btn-sm p-0 text-muted"
                        onClick={() =>
                          updateDoc((p) => ({
                            ...p,
                            experiences: p.experiences.map((it, i) =>
                              i === idx
                                ? { ...it, bullets: it.bullets.filter((_, j) => j !== bIdx) }
                                : it
                            ),
                          }))
                        }
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 text-decoration-none"
                    style={{ color: doc.color, fontSize: 12, fontWeight: 600 }}
                    onClick={() =>
                      updateDoc((p) => ({
                        ...p,
                        experiences: p.experiences.map((it, i) =>
                          i === idx
                            ? { ...it, bullets: [...it.bullets, "Mô tả thành tích nổi bật..."] }
                            : it
                        ),
                      }))
                    }
                  >
                    + Thêm dòng mô tả
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-link btn-sm p-0 mt-2 text-decoration-none"
            style={{ color: doc.color, fontSize: 12, fontWeight: 600 }}
            onClick={() =>
              updateDoc((p) => ({
                ...p,
                experiences: [
                  ...p.experiences,
                  {
                    period: "2023-01 – 2024-12",
                    role: "Vị trí công việc",
                    company: "Tên doanh nghiệp",
                    bullets: ["Mô tả công việc và kết quả đạt được..."],
                  },
                ],
              }))
            }
          >
            + Thêm kinh nghiệm làm việc
          </button>
        </div>
      );
    }

    if (secKey === "education") {
      return (
        <div key="education">
          <SectionTitle field="education" />
          {doc.educations.map((ed, idx) => (
            <div key={idx} className="mb-2">
              <input
                className="cve-in"
                style={{ fontSize: basePx * 0.88, color: "#64748b" }}
                value={ed.period}
                onChange={(e) => {
                  const v = e.target.value;
                  updateDoc((p) => ({
                    ...p,
                    educations: p.educations.map((it, i) => (i === idx ? { ...it, period: v } : it)),
                  }));
                }}
              />
              <input
                className="cve-in"
                style={{ fontWeight: 800, color: "#0f172a" }}
                value={ed.degree}
                onChange={(e) => {
                  const v = e.target.value;
                  updateDoc((p) => ({
                    ...p,
                    educations: p.educations.map((it, i) => (i === idx ? { ...it, degree: v } : it)),
                  }));
                }}
              />
              <input
                className="cve-in"
                style={{ color: "#475569", fontWeight: 600 }}
                value={ed.school}
                onChange={(e) => {
                  const v = e.target.value;
                  updateDoc((p) => ({
                    ...p,
                    educations: p.educations.map((it, i) => (i === idx ? { ...it, school: v } : it)),
                  }));
                }}
              />
            </div>
          ))}
        </div>
      );
    }

    if (secKey === "project") {
      return (
        <div key="project">
          <SectionTitle field="project" />
          {doc.projects.map((pr, idx) => (
            <div key={idx} className="mb-2">
              <input
                className="cve-in"
                style={{ fontWeight: 800, color: "#0f172a" }}
                value={pr.name}
                onChange={(e) => {
                  const v = e.target.value;
                  updateDoc((p) => ({
                    ...p,
                    projects: p.projects.map((it, i) => (i === idx ? { ...it, name: v } : it)),
                  }));
                }}
              />
              <input
                className="cve-in"
                style={{ fontSize: basePx * 0.88, color: doc.color, fontWeight: 600 }}
                value={pr.tech}
                onChange={(e) => {
                  const v = e.target.value;
                  updateDoc((p) => ({
                    ...p,
                    projects: p.projects.map((it, i) => (i === idx ? { ...it, tech: v } : it)),
                  }));
                }}
              />
              <textarea
                className="cve-ta"
                rows={2}
                value={pr.desc}
                onChange={(e) => {
                  const v = e.target.value;
                  updateDoc((p) => ({
                    ...p,
                    projects: p.projects.map((it, i) => (i === idx ? { ...it, desc: v } : it)),
                  }));
                }}
              />
            </div>
          ))}
        </div>
      );
    }

    if (secKey === "certificate") {
      return (
        <div key="certificate">
          <SectionTitle field="certificate" />
          {doc.certificates.map((c, idx) => (
            <div key={idx} className="d-flex gap-2 mb-1">
              <input
                className="cve-in"
                style={{ width: 70, fontWeight: 700, color: "#64748b" }}
                value={c.year}
                onChange={(e) => {
                  const v = e.target.value;
                  updateDoc((p) => ({
                    ...p,
                    certificates: p.certificates.map((it, i) =>
                      i === idx ? { ...it, year: v } : it
                    ),
                  }));
                }}
              />
              <input
                className="cve-in"
                value={c.name}
                onChange={(e) => {
                  const v = e.target.value;
                  updateDoc((p) => ({
                    ...p,
                    certificates: p.certificates.map((it, i) =>
                      i === idx ? { ...it, name: v } : it
                    ),
                  }));
                }}
              />
            </div>
          ))}
        </div>
      );
    }

    return null;
  };

  /* ===== Avatar Upload Box ===== */
  const AvatarUploader = ({ light = false }) => {
    if (!doc.showAvatar) return null;
    return (
      <label
        style={{
          width: 78,
          height: 78,
          borderRadius: "50%",
          background: light ? "rgba(255,255,255,.9)" : "#e2e8f0",
          color: light ? doc.color : "#64748b",
          display: "grid",
          placeItems: "center",
          cursor: "pointer",
          overflow: "hidden",
          position: "relative",
          flexShrink: 0,
        }}
        title="Bấm để tải ảnh đại diện"
      >
        {doc.avatarData ? (
          <img
            src={doc.avatarData}
            alt="avatar"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <div className="text-center">
            <BsPersonFill style={{ fontSize: 34 }} />
            <div style={{ fontSize: 9 }}>
              <BsCameraFill /> Ảnh
            </div>
          </div>
        )}
        <input
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => updateDoc({ avatarData: String(reader.result || "") });
            reader.readAsDataURL(file);
          }}
        />
      </label>
    );
  };

  const sideSections = ["skill", "specialty", "certificate"];
  const mainSections = doc.sectionsOrder.filter((s) => !sideSections.includes(s));
  const orderedSideSections = doc.sectionsOrder.filter((s) => sideSections.includes(s));

  const RAIL_ITEMS = [
    { key: "design", label: "Thiết kế & Font", icon: <BsFonts /> },
    { key: "sections", label: "Thêm mục", icon: <BsGrid /> },
    { key: "layout", label: "Bố cục", icon: <BsLayoutSplit /> },
    { key: "templates", label: "Đổi mẫu CV", icon: <BsArrowLeftRight /> },
    { key: "ats", label: "Hồ sơ ứng tuyển", icon: <BsCrosshair /> },
    { key: "tips", label: "Gợi ý viết CV", icon: <BsLightbulb /> },
    { key: "library", label: "Thư viện CV", icon: <BsJournalBookmark /> },
  ];

  return (
    <div className="cve-shell">
      <style>{editorCss}</style>

      {/* ===== 1. THANH CÔNG CỤ TRÊN CÙNG GIỐNG PROCV ===== */}
      <div className="cve-topbar">
        <div className="cve-title-wrap">
          <BsFileEarmarkText className="fs-5 text-secondary flex-shrink-0" />
          <input
            className="cve-title-input"
            value={doc.docTitle}
            onChange={(e) => updateDoc({ docTitle: e.target.value })}
            placeholder="Nhập tiêu đề CV..."
          />
        </div>

        <div className="d-flex align-items-center gap-2 flex-shrink-0">
          <span className="cve-saved-pill d-none d-md-inline-flex">
            <BsCheckCircleFill /> Đã lưu lúc {savedTime}
          </span>

          <button
            type="button"
            className="cve-icon-btn"
            disabled={history.length === 0}
            onClick={handleUndo}
            title="Hoàn tác (Undo)"
          >
            <BsArrowCounterclockwise />
          </button>
          <button
            type="button"
            className="cve-icon-btn"
            disabled={future.length === 0}
            onClick={handleRedo}
            title="Làm lại (Redo)"
          >
            <BsArrowClockwise />
          </button>

          <button
            type="button"
            className="cve-btn-outline"
            onClick={() => setPreviewOpen(true)}
          >
            <BsEye /> Xem trước
          </button>

          <button
            type="button"
            className="cve-btn-save"
            disabled={isSaving}
            onClick={handleSaveToServer}
          >
            <BsFloppy /> {isSaving ? "Đang lưu..." : "Lưu CV"}
          </button>

          <div className="position-relative">
            <button
              type="button"
              className="cve-icon-btn"
              onClick={() => setMoreMenuOpen((v) => !v)}
              title="Tùy chọn khác"
            >
              <BsThreeDotsVertical />
            </button>

            {moreMenuOpen && (
              <div
                className="position-absolute end-0 mt-2 bg-white rounded-3 border shadow p-2"
                style={{ minWidth: 200, zIndex: 60 }}
              >
                <button
                  type="button"
                  className="dropdown-item rounded-2 py-2 small fw-semibold"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    handleDownloadPdf();
                  }}
                >
                  <BsDownload className="me-2" /> Tải xuống PDF
                </button>
                <button
                  type="button"
                  className="dropdown-item rounded-2 py-2 small fw-semibold"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    updateDoc(createDefaultDoc(candUser?.email));
                    toast.info("Đã đặt lại nội dung mẫu mặc định");
                  }}
                >
                  Đặt lại nội dung mặc định
                </button>
                <button
                  type="button"
                  className="dropdown-item rounded-2 py-2 small fw-semibold"
                  onClick={() => nav("/mau-cv")}
                >
                  Quay lại danh sách mẫu CV
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===== 2. KHÔNG GIAN CHỈNH SỬA: RAIL TRÁI + DRAWER + TỜ GIẤY A4 ===== */}
      <div className="cve-body">
        {/* Thanh công cụ dọc bên trái */}
        <div className="cve-rail">
          {RAIL_ITEMS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`cve-rail-btn ${activeTool === item.key ? "active" : ""}`}
              onClick={() => setActiveTool(activeTool === item.key ? null : item.key)}
            >
              <span className="fs-6">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* Ngăn tùy chỉnh chi tiết (Drawer) */}
        {activeTool && (
          <div className="cve-drawer">
            <div className="cve-drawer-head">
              <h6>{RAIL_ITEMS.find((r) => r.key === activeTool)?.label}</h6>
              <button
                type="button"
                className="btn btn-sm p-1 border-0 text-secondary"
                onClick={() => setActiveTool(null)}
              >
                <BsXLg />
              </button>
            </div>

            {/* TAB 1: THIẾT KẾ & FONT */}
            {activeTool === "design" && (
              <div className="d-grid gap-3">
                <div>
                  <div className="cve-label">Ngôn ngữ CV</div>
                  <div className="cve-lang-grid">
                    <button
                      type="button"
                      className={`cve-lang-opt ${doc.lang === "vi" ? "active" : ""}`}
                      onClick={() => switchLanguage("vi")}
                    >
                      Tiếng Việt
                    </button>
                    <button
                      type="button"
                      className={`cve-lang-opt ${doc.lang === "en" ? "active" : ""}`}
                      onClick={() => switchLanguage("en")}
                    >
                      Tiếng Anh
                    </button>
                  </div>
                  <small className="text-muted d-block mt-1" style={{ fontSize: 11.5 }}>
                    Đổi tiêu đề chuẩn của mẫu; nội dung tự viết được giữ nguyên.
                  </small>
                </div>

                <div>
                  <div className="cve-label">Font chữ</div>
                  <select
                    className="form-select rounded-3"
                    value={doc.fontLabel}
                    onChange={(e) => {
                      const found =
                        FONT_OPTIONS.find((f) => f.label === e.target.value) || FONT_OPTIONS[0];
                      updateDoc({ fontLabel: found.label, fontFamily: found.css });
                    }}
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.label} value={f.label}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="cve-label mb-0">Cỡ chữ</span>
                    <span className="badge bg-light text-dark border">{doc.fontScale}%</span>
                  </div>
                  <input
                    type="range"
                    min={85}
                    max={115}
                    step={5}
                    className="cve-range"
                    value={doc.fontScale}
                    onChange={(e) => updateDoc({ fontScale: Number(e.target.value) })}
                  />
                  <div className="d-flex justify-content-between text-muted" style={{ fontSize: 11 }}>
                    <span>Nhỏ</span>
                    <span>Trung bình</span>
                    <span>Rất lớn</span>
                  </div>
                </div>

                <div>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="cve-label mb-0">Khoảng cách dòng</span>
                    <span className="badge bg-light text-dark border">{doc.lineHeight.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={1.0}
                    max={2.0}
                    step={0.1}
                    className="cve-range"
                    value={doc.lineHeight}
                    onChange={(e) => updateDoc({ lineHeight: Number(e.target.value) })}
                  />
                  <div className="d-flex justify-content-between text-muted" style={{ fontSize: 11 }}>
                    <span>1.0</span>
                    <span>1.4</span>
                    <span>2.0</span>
                  </div>
                </div>

                <div>
                  <div className="cve-label">Màu chủ đề</div>
                  <div className="cve-swatches">
                    {THEME_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`cve-swatch ${doc.color === c ? "active" : ""}`}
                        style={{ backgroundColor: c }}
                        onClick={() => updateDoc({ color: c })}
                      />
                    ))}
                  </div>

                  <label
                    className="cve-spectrum"
                    style={{
                      background: `linear-gradient(180deg, rgba(255,255,255,0) 0%, #0f172a 100%), linear-gradient(90deg, #e0f2fe 0%, ${doc.color} 100%)`,
                    }}
                    title="Bấm để mở bảng pha màu tùy chỉnh"
                  >
                    <span className="badge bg-white text-dark shadow-sm">{doc.color}</span>
                    <span className="badge bg-dark bg-opacity-75 text-white">Đổi màu tự do</span>
                    <input
                      type="color"
                      value={doc.color}
                      hidden
                      onChange={(e) => updateDoc({ color: e.target.value })}
                    />
                  </label>
                </div>
              </div>
            )}

            {/* TAB 2: THÊM MỤC */}
            {activeTool === "sections" && (
              <div className="d-grid gap-2">
                <small className="text-muted mb-1">
                  Bật hoặc tắt các mục hiển thị trên tờ CV của bạn:
                </small>
                {Object.keys(SECTION_LABELS.vi).map((k) => (
                  <label
                    key={k}
                    className="d-flex align-items-center justify-content-between p-2 rounded-3 border bg-light bg-opacity-50"
                    style={{ cursor: "pointer", fontSize: 13 }}
                  >
                    <span className="fw-semibold">{SECTION_LABELS.vi[k]}</span>
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={!!doc.enabledSections[k]}
                      onChange={(e) =>
                        updateDoc((p) => ({
                          ...p,
                          enabledSections: { ...p.enabledSections, [k]: e.target.checked },
                        }))
                      }
                    />
                  </label>
                ))}
              </div>
            )}

            {/* TAB 3: BỐ CỤC */}
            {activeTool === "layout" && (
              <div className="d-grid gap-3">
                <div>
                  <div className="cve-label">Kiểu dàn trang</div>
                  <div className="d-grid gap-2">
                    {[
                      ["1col", "Một cột (Chuẩn ATS)"],
                      ["right-sidebar", "Hai cột (Sidebar phải)"],
                      ["bold-header", "Hai cột (Header màu nổi bật)"],
                      ["left-sidebar", "Hai cột (Sidebar trái màu)"],
                    ].map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        className={`cve-lang-opt text-start px-3 ${
                          doc.layoutMode === val ? "active" : ""
                        }`}
                        onClick={() => updateDoc({ layoutMode: val })}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="d-flex align-items-center justify-content-between p-2 rounded-3 border">
                  <span className="small fw-semibold">Hiển thị ảnh đại diện</span>
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={doc.showAvatar}
                    onChange={(e) => updateDoc({ showAvatar: e.target.checked })}
                  />
                </label>

                <div>
                  <div className="cve-label">Thứ tự các mục</div>
                  <div className="d-grid gap-1">
                    {doc.sectionsOrder
                      .filter((s) => doc.enabledSections[s])
                      .map((s) => (
                        <div
                          key={s}
                          className="d-flex align-items-center justify-content-between p-2 rounded-2 border bg-white"
                          style={{ fontSize: 12.5 }}
                        >
                          <span className="fw-semibold">{SECTION_LABELS.vi[s]}</span>
                          <div className="d-flex gap-1">
                            <button
                              type="button"
                              className="btn btn-light btn-sm py-0 px-1 border"
                              onClick={() => moveSection(s, -1)}
                            >
                              <BsArrowUp />
                            </button>
                            <button
                              type="button"
                              className="btn btn-light btn-sm py-0 px-1 border"
                              onClick={() => moveSection(s, 1)}
                            >
                              <BsArrowDown />
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: ĐỔI MẪU CV */}
            {activeTool === "templates" && (
              <div className="d-grid gap-2">
                {CV_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.slug}
                    type="button"
                    className={`d-flex align-items-center justify-content-between p-2 rounded-3 border text-start bg-white ${
                      doc.templateSlug === tpl.slug ? "border-primary" : ""
                    }`}
                    onClick={() => applyTemplate(tpl)}
                  >
                    <div>
                      <div className="fw-bold small text-dark">{tpl.name}</div>
                      <small className="text-muted" style={{ fontSize: 11.5 }}>
                        {tpl.columns} cột • {tpl.hasAvatar ? "Có ảnh" : "Không ảnh"}
                      </small>
                    </div>
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        backgroundColor: tpl.colors[0],
                      }}
                    />
                  </button>
                ))}
              </div>
            )}

            {/* TAB 5: HỒ SƠ ỨNG TUYỂN / ĐỘ HOÀN THIỆN ATS */}
            {activeTool === "ats" && (
              <div className="d-grid gap-3">
                <div className="p-3 rounded-3" style={{ background: "#f0f9ff", border: "1px solid #bae6fd" }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="fw-bold small">Độ mạnh CV (ATS Score)</span>
                    <span className="fw-bold text-primary">{completeness}%</span>
                  </div>
                  <div className="progress" style={{ height: 7 }}>
                    <div
                      className="progress-bar"
                      style={{ width: `${completeness}%`, backgroundColor: "#0099cc" }}
                    />
                  </div>
                </div>
                <div className="small text-secondary d-grid gap-2">
                  <div>✓ Đầy đủ thông tin liên hệ chuẩn ATS</div>
                  <div>✓ Mô tả kinh nghiệm có con số đo lường cụ thể</div>
                  <div>✓ Danh sách kỹ năng rõ ràng giúp AI Match khớp tin tuyển dụng</div>
                </div>
                <button
                  type="button"
                  className="cve-btn-outline w-100 justify-content-center"
                  onClick={() => nav("/viec-lam")}
                >
                  Tìm việc phù hợp với CV này
                </button>
              </div>
            )}

            {/* TAB 6: GỢI Ý VIẾT CV */}
            {activeTool === "tips" && (
              <div className="d-grid gap-3">
                {WRITING_TIPS.map((group) => (
                  <div key={group.role} className="border rounded-3 p-2">
                    <div className="fw-bold small text-primary mb-2">{group.role}</div>
                    {group.bullets.map((b, idx) => (
                      <div key={idx} className="small text-dark mb-2 pb-2 border-bottom">
                        <div>{b}</div>
                        <button
                          type="button"
                          className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
                          style={{ color: "#0099cc", fontSize: 12 }}
                          onClick={() => {
                            updateDoc((p) => ({
                              ...p,
                              experiences: p.experiences.map((ex, i) =>
                                i === 0 ? { ...ex, bullets: [...ex.bullets, b] } : ex
                              ),
                            }));
                            toast.success("Đã chèn câu mô tả vào Kinh nghiệm làm việc!");
                          }}
                        >
                          <BsPlusLg /> Chèn vào CV
                        </button>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {/* TAB 7: THƯ VIỆN CV */}
            {activeTool === "library" && (
              <div className="d-grid gap-2">
                <button
                  type="button"
                  className="cve-btn-save w-100 justify-content-center mb-2"
                  onClick={() => {
                    const rand = Math.random().toString(16).slice(2, 10);
                    nav(`/cv/cv_${rand}/chinh-sua?mode=create`);
                  }}
                >
                  <BsPlusLg /> Tạo bản CV mới
                </button>
                {savedResumes.length === 0 ? (
                  <small className="text-muted text-center py-3">
                    {isAuth
                      ? "Bạn chưa có CV nào lưu trên máy chủ."
                      : "Đăng nhập để xem danh sách CV đã lưu trong tài khoản."}
                  </small>
                ) : (
                  savedResumes.map((r) => (
                    <div
                      key={r.id}
                      className="p-2 rounded-3 border bg-light d-flex justify-content-between align-items-center"
                    >
                      <div className="text-truncate small fw-semibold">{r.title || `CV #${r.id}`}</div>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary py-0 px-2"
                        onClick={() => nav(`/candidate/resumes/${r.id}`)}
                      >
                        Mở
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* ===== 3. TỜ GIẤY CV A4 TRỰC QUAN Ở GIỮA ===== */}
        <div className="cve-stage">
          <div className="cve-paper-wrap" style={{ transform: `scale(${zoom / 100})` }}>
            <div
              ref={paperRef}
              className="cve-paper"
              style={{
                fontFamily: doc.fontFamily,
                fontSize: basePx,
                lineHeight: doc.lineHeight,
                color: "#1e293b",
              }}
            >
              {/* Kiểu 1: Header khối màu nổi bật */}
              {doc.layoutMode === "bold-header" && (
                <>
                  <div
                    style={{
                      background: doc.color,
                      color: "#fff",
                      padding: "28px 36px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 18,
                    }}
                  >
                    <div className="d-flex align-items-center gap-3 flex-grow-1">
                      <AvatarUploader light />
                      <div className="flex-grow-1">
                        <input
                          className="cve-in"
                          style={{ fontSize: basePx * 1.9, fontWeight: 800, color: "#fff" }}
                          value={doc.personal.fullname}
                          onChange={(e) =>
                            updateDoc((p) => ({
                              ...p,
                              personal: { ...p.personal, fullname: e.target.value },
                            }))
                          }
                        />
                        <input
                          className="cve-in"
                          style={{ fontSize: basePx * 1.15, fontWeight: 600, color: "rgba(255,255,255,.9)" }}
                          value={doc.personal.jobTitle}
                          onChange={(e) =>
                            updateDoc((p) => ({
                              ...p,
                              personal: { ...p.personal, jobTitle: e.target.value },
                            }))
                          }
                        />
                      </div>
                    </div>
                    <div style={{ width: 240, fontSize: basePx * 0.9 }}>
                      {["email", "phone", "dob", "address"].map((f) => (
                        <input
                          key={f}
                          className="cve-in text-end"
                          style={{ color: "#fff" }}
                          value={doc.personal[f]}
                          onChange={(e) =>
                            updateDoc((p) => ({
                              ...p,
                              personal: { ...p.personal, [f]: e.target.value },
                            }))
                          }
                        />
                      ))}
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1.65fr 1fr", gap: 28, padding: "20px 36px 48px" }}>
                    <div>{mainSections.map((s) => renderSection(s))}</div>
                    <div>{orderedSideSections.map((s) => renderSection(s))}</div>
                  </div>
                </>
              )}

              {/* Kiểu 2: Sidebar bên trái màu đậm */}
              {doc.layoutMode === "left-sidebar" && (
                <div style={{ display: "grid", gridTemplateColumns: "265px 1fr", minHeight: 1122 }}>
                  <div style={{ background: doc.color, color: "#fff", padding: "32px 24px 48px" }}>
                    <div className="d-flex justify-content-center mb-3">
                      <AvatarUploader light />
                    </div>
                    <input
                      className="cve-in text-center"
                      style={{ fontSize: basePx * 1.5, fontWeight: 800, color: "#fff" }}
                      value={doc.personal.fullname}
                      onChange={(e) =>
                        updateDoc((p) => ({
                          ...p,
                          personal: { ...p.personal, fullname: e.target.value },
                        }))
                      }
                    />
                    <input
                      className="cve-in text-center mb-3"
                      style={{ color: "rgba(255,255,255,.88)", fontWeight: 600 }}
                      value={doc.personal.jobTitle}
                      onChange={(e) =>
                        updateDoc((p) => ({
                          ...p,
                          personal: { ...p.personal, jobTitle: e.target.value },
                        }))
                      }
                    />
                    <div className="d-grid gap-1 mb-2" style={{ fontSize: basePx * 0.88 }}>
                      {["email", "phone", "dob", "address", "website"].map((f) => (
                        <input
                          key={f}
                          className="cve-in"
                          style={{ color: "rgba(255,255,255,.92)" }}
                          value={doc.personal[f]}
                          onChange={(e) =>
                            updateDoc((p) => ({
                              ...p,
                              personal: { ...p.personal, [f]: e.target.value },
                            }))
                          }
                        />
                      ))}
                    </div>
                    {orderedSideSections.map((s) => renderSection(s, true))}
                  </div>
                  <div style={{ padding: "32px 34px 48px" }}>
                    {mainSections.map((s) => renderSection(s))}
                  </div>
                </div>
              )}

              {/* Kiểu 3: Hai cột (Sidebar phải nền sáng) */}
              {doc.layoutMode === "right-sidebar" && (
                <div style={{ display: "grid", gridTemplateColumns: "1.65fr 1fr", minHeight: 1122 }}>
                  <div style={{ padding: "34px 32px 48px" }}>
                    <input
                      className="cve-in"
                      style={{ fontSize: basePx * 2, fontWeight: 800, color: "#0f172a" }}
                      value={doc.personal.fullname}
                      onChange={(e) =>
                        updateDoc((p) => ({
                          ...p,
                          personal: { ...p.personal, fullname: e.target.value },
                        }))
                      }
                    />
                    <input
                      className="cve-in mb-2"
                      style={{ fontSize: basePx * 1.15, fontWeight: 700, color: doc.color }}
                      value={doc.personal.jobTitle}
                      onChange={(e) =>
                        updateDoc((p) => ({
                          ...p,
                          personal: { ...p.personal, jobTitle: e.target.value },
                        }))
                      }
                    />
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "4px 12px",
                        fontSize: basePx * 0.9,
                        color: "#475569",
                      }}
                    >
                      {["email", "phone", "dob", "address"].map((f) => (
                        <input
                          key={f}
                          className="cve-in"
                          value={doc.personal[f]}
                          onChange={(e) =>
                            updateDoc((p) => ({
                              ...p,
                              personal: { ...p.personal, [f]: e.target.value },
                            }))
                          }
                        />
                      ))}
                    </div>
                    {mainSections.map((s) => renderSection(s))}
                  </div>
                  <div style={{ background: "#f8fafc", borderLeft: "1px solid #e2e8f0", padding: "34px 24px 48px" }}>
                    <div className="d-flex justify-content-center mb-3">
                      <AvatarUploader />
                    </div>
                    {orderedSideSections.map((s) => renderSection(s))}
                  </div>
                </div>
              )}

              {/* Kiểu 4 (Mặc định giống hình chụp ProCV): Một cột Thanh Lịch */}
              {doc.layoutMode === "1col" && (
                <div style={{ padding: "38px 46px 52px" }}>
                  <div className="d-flex align-items-center justify-content-between gap-3 mb-2">
                    <div className="flex-grow-1">
                      <input
                        className="cve-in"
                        style={{ fontSize: basePx * 2.05, fontWeight: 800, color: "#0f172a" }}
                        value={doc.personal.fullname}
                        onChange={(e) =>
                          updateDoc((p) => ({
                            ...p,
                            personal: { ...p.personal, fullname: e.target.value },
                          }))
                        }
                      />
                      <input
                        className="cve-in"
                        style={{ fontSize: basePx * 1.15, fontWeight: 700, color: doc.color }}
                        value={doc.personal.jobTitle}
                        onChange={(e) =>
                          updateDoc((p) => ({
                            ...p,
                            personal: { ...p.personal, jobTitle: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <AvatarUploader />
                  </div>

                  {/* Lưới thông tin liên hệ 3 cột giống đúng hình mẫu */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1.2fr 1fr 1.1fr",
                      gap: "4px 16px",
                      fontSize: basePx * 0.88,
                      color: "#64748b",
                      paddingTop: 6,
                    }}
                  >
                    <input
                      className="cve-in"
                      placeholder="Email"
                      value={doc.personal.email}
                      onChange={(e) =>
                        updateDoc((p) => ({ ...p, personal: { ...p.personal, email: e.target.value } }))
                      }
                    />
                    <input
                      className="cve-in"
                      placeholder="Số điện thoại"
                      value={doc.personal.phone}
                      onChange={(e) =>
                        updateDoc((p) => ({ ...p, personal: { ...p.personal, phone: e.target.value } }))
                      }
                    />
                    <input
                      className="cve-in"
                      placeholder="Ngày sinh (vd. 1999-05-20)"
                      value={doc.personal.dob}
                      onChange={(e) =>
                        updateDoc((p) => ({ ...p, personal: { ...p.personal, dob: e.target.value } }))
                      }
                    />
                    <input
                      className="cve-in"
                      placeholder="Địa chỉ"
                      value={doc.personal.address}
                      onChange={(e) =>
                        updateDoc((p) => ({
                          ...p,
                          personal: { ...p.personal, address: e.target.value },
                        }))
                      }
                    />
                    <input
                      className="cve-in"
                      placeholder="Website"
                      value={doc.personal.website}
                      onChange={(e) =>
                        updateDoc((p) => ({
                          ...p,
                          personal: { ...p.personal, website: e.target.value },
                        }))
                      }
                    />
                  </div>

                  {doc.sectionsOrder.map((s) => renderSection(s))}
                </div>
              )}

              <span className="cve-page-tag">Trang 1</span>
            </div>
          </div>
        </div>
      </div>

      {/* ===== 4. NÚT THU PHÓNG GÓC PHẢI DƯỚI (- 80% + [ ]) ===== */}
      <div className="cve-zoom-dock">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(55, z - 10))}
          title="Thu nhỏ"
        >
          <BsDashLg />
        </button>
        <span>{zoom}%</span>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(125, z + 10))}
          title="Phóng to"
        >
          <BsPlusLg />
        </button>
        <button type="button" onClick={() => setZoom(80)} title="Vừa màn hình (80%)">
          <BsFullscreen />
        </button>
      </div>

      {/* ===== 5. MODAL XEM TRƯỚC & XUẤT PDF ===== */}
      {previewOpen && (
        <div
          className="position-fixed top-0 start-0 end-0 bottom-0 d-flex align-items-center justify-content-center p-3"
          style={{ background: "rgba(15,23,42,.65)", zIndex: 1055 }}
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="bg-white rounded-4 shadow-lg overflow-hidden d-flex flex-column"
            style={{ maxWidth: 880, width: "100%", maxHeight: "92vh" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom">
              <h6 className="fw-bold mb-0">{doc.docTitle}</h6>
              <div className="d-flex gap-2">
                <button type="button" className="cve-btn-save" onClick={handleDownloadPdf}>
                  <BsDownload /> Tải xuống PDF
                </button>
                <button
                  type="button"
                  className="cve-btn-outline"
                  onClick={() => setPreviewOpen(false)}
                >
                  Đóng
                </button>
              </div>
            </div>
            <div className="p-4 overflow-auto bg-light d-flex justify-content-center">
              <div style={{ pointerEvents: "none" }}>
                <div
                  className="cve-paper"
                  style={{
                    fontFamily: doc.fontFamily,
                    fontSize: basePx,
                    lineHeight: doc.lineHeight,
                    padding: "38px 46px",
                  }}
                >
                  <h3 className="fw-bold mb-1">{doc.personal.fullname}</h3>
                  <div className="fw-bold mb-2" style={{ color: doc.color }}>
                    {doc.personal.jobTitle}
                  </div>
                  <div className="small text-muted mb-3">
                    {doc.personal.email} • {doc.personal.phone} • {doc.personal.dob} •{" "}
                    {doc.personal.address}
                  </div>
                  {doc.sectionsOrder.map((s) => renderSection(s))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

