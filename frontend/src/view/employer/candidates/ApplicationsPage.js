import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  BsArrowRepeat,
  BsPrinter,
  BsDownload,
  BsListUl,
  BsKanban,
  BsThreeDots,
  BsX,
  BsChevronLeft,
  BsChevronRight,
  BsChevronDown,
  BsChatDots,
  BsStar,
  BsStarFill,
  BsSlashCircle,
  BsHandThumbsUp,
  BsPeople,
  BsTrophy,
  BsXCircle,
  BsCheck2,
  BsGeoAlt,
  BsCameraVideo,
  BsCalendarPlus,
  BsExclamationCircle,
  BsShare,
  BsStars,
  BsInbox,
  BsSearch,
  BsCalendar3,
  BsFileEarmarkPdf,
  BsPlusLg,
  BsArrowUp,
  BsArrowDown,
  BsEnvelope,
  BsTelephone,
  BsClock,
  BsMortarboard,
  BsBriefcase,
  BsTranslate,
  BsTag,
  BsBuilding,
} from "react-icons/bs";
import { toast } from "react-toastify";
import employerApi from "../../../api/employer";

/* ============================ HẰNG SỐ & TIỆN ÍCH ============================ */
const BRAND = "#0077a8";
const STAGES = [
  { key: "WAITING", label: "Mới" },
  { key: "VIEWED", label: "Đã xem" },
  { key: "BROWSING_RESUME", label: "Phù hợp" },
  { key: "BROWSING_INTERVIEW", label: "Phỏng vấn" },
  { key: "PASSED", label: "Trúng tuyển" },
];
const FAILED = ["RESUME_FAILED", "INTERVIEW_FAILED"];
const ST = {
  WAITING: { label: "Mới", dot: "#16a34a" },
  VIEWED: { label: "Đã xem", dot: "#94a3b8" },
  BROWSING_RESUME: { label: "Phù hợp", dot: "#2563eb" },
  BROWSING_INTERVIEW: { label: "Phỏng vấn", dot: "#7c3aed" },
  PASSED: { label: "Trúng tuyển", dot: "#059669" },
  RESUME_FAILED: { label: "Không phù hợp", dot: "#ef4444" },
  INTERVIEW_FAILED: { label: "Không phù hợp", dot: "#ef4444" },
};
// ?status=... trên URL
const URL_STATUS = {
  submitted: ["WAITING"],
  viewed: ["VIEWED"],
  suitable: ["BROWSING_RESUME"],
  interview: ["BROWSING_INTERVIEW"],
  closed: ["PASSED", "RESUME_FAILED", "INTERVIEW_FAILED"],
};
const WD = ["CN", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
const pad = (n) => String(n).padStart(2, "0");
const toDate = (v) => {
  if (!v) return null;
  const d = new Date(String(v).includes("T") ? v : String(v).replace(" ", "T"));
  return Number.isNaN(d.getTime()) ? null : d;
};
const fmtDate = (v) => {
  const d = toDate(v);
  return d ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` : "—";
};
const fmtShortDate = (v) => {
  const d = toDate(v);
  return d ? `${d.getDate()}/${d.getMonth() + 1}/${String(d.getFullYear()).slice(2)}` : "—";
};
const fmtTime = (v) => {
  const d = toDate(v);
  return d ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : "";
};
const fmtDateTimeLong = (v) => {
  const d = toDate(v);
  return d ? `${fmtTime(d)} ${fmtShortDate(d)}` : "—";
};
const initials = (a) => (a?.lastname || a?.firstname || "?").trim().charAt(0).toUpperCase();
const fullName = (a) => `${a?.firstname || ""} ${a?.lastname || ""}`.trim() || "Ứng viên";
const appKey = (a) => `${a.job_id}_${a.candidate_id}`;
const statusOf = (a) => ST[a?.status] || ST.WAITING;
const isFinished = (a) => a.status === "PASSED" || FAILED.includes(a.status);

const interviewState = (iv) => {
  if (iv.status === "cancelled") return { label: "Đã hủy", color: "#dc2626" };
  const s = toDate(iv.start);
  const e = toDate(iv.end);
  const now = new Date();
  if (s && e && now >= s && now <= e) return { label: "Đang diễn ra", color: "#16a34a" };
  if (s && now < s) return { label: "Sắp tới", color: "#2563eb" };
  return { label: "Đã xong", color: "#64748b" };
};
const nextInterview = (a) => {
  const list = (a.interviews || []).filter((x) => x.status !== "cancelled");
  if (list.length === 0) return null;
  const now = new Date();
  const upcoming = list
    .filter((x) => (toDate(x.end) || toDate(x.start)) >= now)
    .sort((x, y) => toDate(x.start) - toDate(y.start));
  return upcoming[0] || list.sort((x, y) => toDate(y.start) - toDate(x.start))[0];
};
const ivChip = (iv) => {
  const d = toDate(iv.start);
  return d ? `PV ${WD[d.getDay()]}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)} · ${fmtTime(d)}` : "PV";
};

const expText = (b) => {
  const y = Number(b?.cand_yoe || 0);
  const yrs = Math.floor(y);
  const mon = Math.round((y - yrs) * 12);
  const parts = [];
  if (yrs > 0) parts.push(`${yrs} năm`);
  if (mon > 0) parts.push(`${mon} tháng`);
  const have = parts.length ? `khoảng ${parts.join(" ")}` : "chưa ghi nhận";
  const need = Number(b?.job_yoe || 0) > 0 ? `${b.job_yoe} năm` : "không bắt buộc";
  return `CV có ${have} kinh nghiệm, tin yêu cầu ${need}.`;
};

const fmtYm = (v) => {
  const d = toDate(v);
  return d ? `${pad(d.getMonth() + 1)}/${d.getFullYear()}` : "";
};
const spanText = (s, e) => {
  const d1 = toDate(s);
  const d2 = toDate(e) || new Date();
  if (!d1) return "";
  const months = Math.max(1, (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth()) + 1);
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y > 0 ? `${y} năm` : "", m > 0 ? `${m} tháng` : ""].filter(Boolean).join(" ");
};
const SKILL_GROUPS = [
  ["Tin học văn phòng", ["excel", "word", "powerpoint", "office", "zalo"]],
  ["Ngôn ngữ lập trình", ["php", "javascript", "typescript", "python", "java", "c#", "go", "dart"]],
  ["Database", ["mysql", "mariadb", "sql", "redis", "mongodb", "postgresql", "elasticsearch"]],
  ["Frontend", ["react", "vue", "angular", "next", "html", "css", "tailwind", "bootstrap", "jquery", "figma"]],
  ["Backend", ["spring", "laravel", "yii", "node", "express", "django", ".net", "api", "rest", "socket", "rabbitmq"]],
  ["DevOps", ["docker", "aws", "cloud", "ci/cd", "git", "linux", "nginx"]],
  ["Data", ["etl", "power bi", "pytorch", "tensorflow", "machine learning", "nlp"]],
  ["Marketing & Kinh doanh", ["marketing", "seo", "ads", "content", "sales", "b2b", "crm", "khách hàng", "đàm phán"]],
  ["Nhân sự & Kế toán", ["tuyển dụng", "hr", "recruiter", "c&b", "kế toán", "hành chính"]],
];
const groupSkills = (skills) => {
  const out = {};
  skills.forEach((s) => {
    const low = s.toLowerCase();
    const hit = SKILL_GROUPS.find(([, keys]) => keys.some((k) => low.includes(k)));
    const g = hit ? hit[0] : "Kỹ năng chuyên môn";
    if (!out[g]) out[g] = [];
    out[g].push(s);
  });
  return Object.entries(out);
};
const renderBullet = (line) => {
  const m = line.match(/(https?:\/\/\S+)/);
  if (!m) return line;
  const idx = line.indexOf(m[1]);
  return (
    <>
      {line.slice(0, idx)}
      <a href={m[1]} target="_blank" rel="noreferrer" style={{ color: "#0f172a", textDecoration: "underline" }}>{m[1]}</a>
      {line.slice(idx + m[1].length)}
    </>
  );
};

function saveToPool(app) {
  try {
    const list = JSON.parse(localStorage.getItem("emp_talent_pool") || "[]");
    const entry = {
      id: `pool-${app.candidate_id}`,
      candidateId: app.candidate_id,
      name: fullName(app),
      email: app.email || "",
      phone: app.phone || "",
      jobApplied: app.jname || "",
      skills: (app.skills || []).map((s) => s.name).filter(Boolean),
      note: "Lưu từ trang CV ứng tuyển",
      savedAt: new Date().toISOString(),
      expiresIn: "12 tháng",
    };
    const i = list.findIndex((x) => Number(x.candidateId) === Number(app.candidate_id));
    if (i >= 0) list[i] = { ...list[i], ...entry };
    else list.unshift(entry);
    localStorage.setItem("emp_talent_pool", JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}
function blockCandidate(app) {
  try {
    const blk = JSON.parse(localStorage.getItem("emp_blacklist") || "[]");
    const id = `blk-${app.candidate_id}`;
    if (!blk.some((x) => x.id === id)) {
      blk.unshift({
        id,
        name: fullName(app),
        email: app.email,
        reason: "Chặn từ trang CV ứng tuyển",
        blockedAt: new Date().toLocaleDateString("vi-VN"),
      });
      localStorage.setItem("emp_blacklist", JSON.stringify(blk));
    }
    return true;
  } catch {
    return false;
  }
}

const css = `
.apx-page{margin:-16px -16px 0;background:#f6f8fa;min-height:calc(100vh - 54px);padding-bottom:30px}
.apx-wrap{max-width:1500px;margin:0 auto;padding:18px 24px 0}
.apx-title{font-size:18px;font-weight:800;color:#0f172a;margin:0}
.apx-btn{height:34px;border-radius:9px;border:1px solid #d5dde7;background:#fff;color:#1e293b;font-size:13px;font-weight:600;
  display:inline-flex;align-items:center;gap:6px;padding:0 12px;cursor:pointer;transition:all .14s}
.apx-btn:hover{border-color:${BRAND};color:${BRAND};background:#f4fbff}
.apx-btn.primary{background:${BRAND};border-color:${BRAND};color:#fff}
.apx-btn.primary:hover{background:#005f87;color:#fff}
.apx-btn.danger{color:#dc2626;border-color:#fca5a5}
.apx-btn.danger:hover{background:#fef2f2;border-color:#ef4444;color:#dc2626}
.apx-stats{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;margin:16px 0 14px}
.apx-stat{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px 16px;cursor:pointer;transition:all .14s;text-align:left}
.apx-stat:hover{border-color:#7dd3fc}
.apx-stat.active{border:2px solid ${BRAND};padding:11px 15px;box-shadow:0 2px 10px rgba(0,119,168,.12)}
.apx-stat .l{font-size:12.5px;color:#64748b;display:flex;align-items:center;gap:6px}
.apx-stat .n{font-size:26px;font-weight:800;color:#0f172a;line-height:1.2;margin-top:2px}
.apx-card{background:#fff;border:1px solid #e2e8f0;border-radius:12px}
.apx-tool{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:12px}
.apx-input{height:34px;border:1px solid #dbe3ed;border-radius:8px;padding:0 10px;font-size:13px;outline:none;background:#fff}
.apx-input:focus{border-color:${BRAND}}
.apx-search{position:relative;flex:1;min-width:240px}
.apx-search input{width:100%;padding-left:32px}
.apx-search svg{position:absolute;left:10px;top:10px;color:#94a3b8;font-size:13px}
.apx-seg{display:inline-flex;border:1px solid #dbe3ed;border-radius:8px;overflow:hidden}
.apx-seg button{height:32px;border:0;background:#fff;font-size:12.5px;font-weight:600;color:#475569;padding:0 12px;display:inline-flex;align-items:center;gap:6px;cursor:pointer}
.apx-seg button.on{background:#e7f4fb;color:${BRAND}}
.apx-chip{display:inline-flex;align-items:center;gap:6px;border:1px solid #e2e8f0;background:#fff;border-radius:999px;padding:3px 11px;font-size:12px;color:#475569;cursor:pointer}
.apx-chip.on{border-color:${BRAND};background:#e7f4fb;color:${BRAND}}
.apx-chip b{font-weight:700}
.apx-table{width:100%;border-collapse:collapse;font-size:13px}
.apx-table th{font-size:12px;font-weight:700;color:#475569;padding:10px 12px;border-bottom:1px solid #e8edf3;background:#fafbfc;white-space:nowrap;user-select:none}
.apx-table th.sort{cursor:pointer}
.apx-table td{padding:11px 12px;border-bottom:1px solid #f0f3f7;vertical-align:middle}
.apx-table tr.apx-row{cursor:pointer}
.apx-table tr.apx-row:hover td{background:#f8fcfe}
.apx-ava{width:26px;height:26px;border-radius:50%;background:#e8f0f5;color:#334155;font-weight:700;font-size:12px;display:inline-grid;place-items:center;flex-shrink:0}
.apx-ava.lg{width:34px;height:34px;font-size:14px}
.apx-score{display:inline-flex;align-items:center;gap:5px;border:1px solid #e2e8f0;border-radius:999px;padding:1px 9px 1px 7px;font-size:11.5px;color:#64748b;white-space:nowrap}
.apx-score b{color:#0f172a;font-size:12.5px}
.apx-score.hi{background:#ecfdf5;border-color:#a7f3d0;color:#047857}
.apx-score.hi b{color:#047857}
.apx-score.mid{background:#fffbeb;border-color:#fde68a;color:#b45309}
.apx-dot{width:7px;height:7px;border-radius:50%;display:inline-block;margin-right:6px}
.apx-pvchip{display:inline-block;margin-top:3px;border:1px solid #a7d8c0;background:#f0fbf5;color:#15803d;font-size:11px;border-radius:6px;padding:0 7px;font-weight:600}
.apx-menu{position:absolute;right:8px;top:30px;z-index:30;background:#fff;border:1px solid #e2e8f0;border-radius:10px;box-shadow:0 10px 30px rgba(15,23,42,.14);min-width:190px;padding:6px;text-align:left}
.apx-menu button{width:100%;border:0;background:none;text-align:left;padding:7px 10px;font-size:13px;border-radius:7px;display:flex;align-items:center;gap:8px;cursor:pointer;color:#1e293b}
.apx-menu button:hover{background:#f1f7fb}
.apx-menu hr{margin:4px 0}
.apx-kanban{display:grid;grid-template-columns:repeat(6,minmax(210px,1fr));gap:12px;overflow-x:auto;padding:4px 2px 12px}
.apx-col{background:#eef2f6;border-radius:12px;padding:10px;min-height:340px}
.apx-col h6{font-size:12.5px;font-weight:800;color:#334155;margin:0 0 8px;display:flex;align-items:center;justify-content:space-between}
.apx-kcard{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin-bottom:8px;cursor:grab;font-size:12.5px}
.apx-kcard:hover{border-color:#7dd3fc}
/* ===== Chi tiết ===== */
.apx-dhead{background:#fff;border-bottom:1px solid #e2e8f0;padding:12px 24px 0}
.apx-tabs{display:flex;gap:22px;margin-top:10px}
.apx-tab{border:0;background:none;padding:8px 0;font-size:13.5px;font-weight:600;color:#475569;border-bottom:2px solid transparent;cursor:pointer}
.apx-tab.on{color:#0f172a;border-bottom-color:#0f172a}
.apx-sec{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px 18px;margin-bottom:14px}
.apx-sec h6{font-size:14px;font-weight:800;color:#0f172a;margin:0 0 12px}
.apx-kv{display:grid;grid-template-columns:150px minmax(0,1fr);row-gap:11px;font-size:13px}
.apx-kv .k{color:#64748b}.apx-kv .v{color:#0f172a;font-weight:500}
.apx-step{display:flex;align-items:flex-start;justify-content:space-between;position:relative;margin:6px 6px 16px}
.apx-step .s{flex:1;text-align:center;position:relative;font-size:11.5px;color:#64748b}
.apx-step .c{width:26px;height:26px;border-radius:50%;margin:0 auto 4px;display:grid;place-items:center;font-size:12px;font-weight:700;background:#fff;border:2px solid #cbd5e1;color:#94a3b8;position:relative;z-index:2}
.apx-step .c.done{background:${BRAND};border-color:${BRAND};color:#fff}
.apx-step .c.cur{border-color:#0f172a;color:#0f172a}
.apx-step .s:not(:last-child)::after{content:"";position:absolute;top:12px;left:50%;width:100%;height:2px;background:#cbd5e1;z-index:1}
.apx-step .s.link::after{background:${BRAND}}
.apx-step .lbl{font-weight:700;color:#0f172a;font-size:12px}
.apx-trans{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.apx-tbtn{border:1px solid #dbe3ed;border-radius:9px;background:#fff;padding:9px 12px;font-size:13px;font-weight:600;color:#1e293b;display:flex;align-items:center;gap:8px;cursor:pointer;text-align:left}
.apx-tbtn:hover:not(:disabled){border-color:${BRAND};background:#f4fbff}
.apx-tbtn.cur{background:#f1ecfd;border-color:#c4b5fd;color:#6d28d9}
.apx-tbtn:disabled{cursor:default}
.apx-badge-cur{margin-left:auto;background:#7c3aed;color:#fff;font-size:10.5px;border-radius:999px;padding:1px 8px}
.apx-side{border:0;background:none;display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:#1e293b;padding:7px 4px;cursor:pointer;width:100%;justify-content:center}
.apx-side:hover{color:${BRAND}}
.apx-tl{position:relative;padding-left:18px;margin-left:4px;border-left:2px solid #e2e8f0}
.apx-tl .it{position:relative;padding:0 0 14px 6px;font-size:12.5px}
.apx-tl .it::before{content:"";position:absolute;left:-25px;top:3px;width:10px;height:10px;border-radius:50%;background:${BRAND};border:2px solid #fff}
.apx-viewer{background:#e9edf2;border-radius:8px;height:520px;display:grid;place-items:center;color:#94a3b8;font-size:12px;overflow:hidden}
.apx-gauge{width:84px;height:84px;border-radius:50%;display:grid;place-items:center;flex-shrink:0}
.apx-gauge>div{width:66px;height:66px;border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05}
.apx-crit{border:1px solid #e8edf3;border-radius:10px;padding:12px 14px}
.apx-bar{height:5px;border-radius:999px;background:#e8edf3;overflow:hidden;margin:6px 0}
.apx-bar>div{height:100%;border-radius:999px}
.apx-pill{display:inline-block;border-radius:6px;padding:1px 8px;font-size:11.5px;margin:0 4px 4px 0}
.apx-iv{border:1.5px solid ${BRAND};border-radius:10px;overflow:hidden;background:#fff;margin-bottom:14px}
.apx-iv .body{display:flex}
.apx-iv .date{width:72px;background:#f1f5f9;text-align:center;padding:10px 0;font-size:11.5px;color:#475569}
.apx-iv .date b{display:block;font-size:24px;color:#0f172a;line-height:1.1}
.apx-iv .acts{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #e2e8f0}
.apx-iv .acts button{border:0;border-right:1px solid #e2e8f0;background:#fff;padding:8px;font-size:12.5px;font-weight:600;cursor:pointer}
.apx-iv .acts button:last-child{border-right:0;color:#dc2626}
.apx-iv .acts button:hover{background:#f1f7fb}
.apx-modal-bg{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:2000;display:grid;place-items:center}
.apx-modal{background:#fff;border-radius:14px;width:440px;max-width:94vw;padding:20px 22px;box-shadow:0 20px 60px rgba(15,23,42,.3)}
@media print{.apx-noprint{display:none!important}}
@media(max-width:1100px){.apx-stats{grid-template-columns:repeat(3,1fr)}}
`;

/* ============================== TRANG CHÍNH ============================== */
export default function ApplicationsPage() {
  const company = useSelector((s) => s.employerAuth.current.employer);
  const isAuth = useSelector((s) => s.employerAuth.isAuth);
  const [params, setParams] = useSearchParams();
  const nav = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  const [keyword, setKeyword] = useState("");
  const [jobFilter, setJobFilter] = useState("ALL");
  const [campFilter, setCampFilter] = useState("ALL");
  const [attention, setAttention] = useState(false);
  const [view, setView] = useState("list");
  const [sort, setSort] = useState({ key: "date", dir: "desc" });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [menuKey, setMenuKey] = useState("");

  const statusParam = params.get("status") || "";
  const appParam = params.get("application") || "";
  const tab = params.get("tab") || "info";

  const campaigns = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("emp_custom_campaigns") || "[]").filter(
        (c) => Array.isArray(c.linkedJobIds) && c.linkedJobIds.length > 0
      );
    } catch {
      return [];
    }
  }, []);

  const loadAll = async (silent = false) => {
    if (!isAuth || !company?.id) return;
    if (!silent) setLoading(true);
    try {
      const j = await employerApi.getJobList(company.id, "").catch(() => []);
      setJobs(Array.isArray(j) ? j : []);
      const a = await employerApi.getCandidateList("", "", "").catch(() => []);
      setApps(Array.isArray(a) ? a : []);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadAll();
    // eslint-disable-next-line
  }, [isAuth, company?.id]);

  useEffect(() => {
    const close = () => setMenuKey("");
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  // Hỗ trợ liên kết ?job=jb_... từ trang Tin tuyển dụng / Chiến dịch
  useEffect(() => {
    const code = params.get("job");
    if (!code || jobs.length === 0) return;
    const j = jobs.find((x) => x.job_code === code || String(x.id) === code);
    if (j) setJobFilter(String(j.id));
    // eslint-disable-next-line
  }, [jobs]);

  const patchApp = (key, patch) =>
    setApps((prev) => prev.map((x) => (appKey(x) === key ? { ...x, ...patch } : x)));

  const changeStatus = async (app, status, silent = false) => {
    if (!app || app.status === status) return;
    try {
      const res = await employerApi.setApplyingStatus({
        job_id: app.job_id,
        candidate_id: app.candidate_id,
        status,
      });
      patchApp(appKey(app), { status: res?.status || status, history: res?.history || app.history });
      if (!silent) toast.success(`Đã chuyển sang: ${ST[status].label}`);
    } catch {
      toast.error("Không thể cập nhật trạng thái hồ sơ");
    }
  };

  const counts = useMemo(
    () => ({
      all: apps.length,
      submitted: apps.filter((a) => a.status === "WAITING").length,
      viewed: apps.filter((a) => a.status === "VIEWED").length,
      suitable: apps.filter((a) => a.status === "BROWSING_RESUME").length,
      interview: apps.filter((a) => a.status === "BROWSING_INTERVIEW").length,
      closed: apps.filter(isFinished).length,
    }),
    [apps]
  );

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    const allowed = URL_STATUS[statusParam];
    const campJobs = campFilter === "ALL" ? null : campaigns.find((c) => c.id === campFilter)?.linkedJobIds?.map(Number);
    let out = apps.filter((a) => {
      if (allowed && !allowed.includes(a.status)) return false;
      if (jobFilter !== "ALL" && Number(a.job_id) !== Number(jobFilter)) return false;
      if (campJobs && !campJobs.includes(Number(a.job_id))) return false;
      if (attention && !(a.status === "WAITING" || a.status === "VIEWED")) return false;
      if (kw) {
        const blob = `${fullName(a)} ${a.email || ""} ${a.jname || ""}`.toLowerCase();
        if (!blob.includes(kw)) return false;
      }
      return true;
    });
    const dir = sort.dir === "asc" ? 1 : -1;
    out = [...out].sort((x, y) => {
      if (sort.key === "name") return dir * fullName(x).localeCompare(fullName(y), "vi");
      if (sort.key === "ai") return dir * (Number(x.ai_score || 0) - Number(y.ai_score || 0));
      return dir * (toDate(x.created_at) - toDate(y.created_at));
    });
    return out;
  }, [apps, keyword, jobFilter, campFilter, attention, statusParam, sort, campaigns]);

  const PAGE = 20;
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const paged = filtered.slice((page - 1) * PAGE, page * PAGE);
  useEffect(() => setPage(1), [keyword, jobFilter, campFilter, attention, statusParam]);

  const setStatusFilter = (k) => {
    const p = new URLSearchParams(params);
    p.delete("application");
    p.delete("tab");
    if (k === "all") p.delete("status");
    else p.set("status", k);
    setParams(p);
  };
  const openApp = (a, t = "info") => {
    const p = new URLSearchParams();
    if (statusParam) p.set("status", statusParam);
    p.set("application", a.app_code);
    if (t !== "info") p.set("tab", t);
    setParams(p);
  };
  const closeApp = () => {
    const p = new URLSearchParams();
    if (statusParam) p.set("status", statusParam);
    setParams(p);
  };
  const setTab = (t) => {
    const p = new URLSearchParams(params);
    if (t === "info") p.delete("tab");
    else p.set("tab", t);
    setParams(p);
  };

  const exportCsv = () => {
    const head = ["Ứng viên", "Email", "Điện thoại", "Tin tuyển dụng", "Điểm AI", "Trạng thái", "Ngày ứng tuyển"];
    const rows = filtered.map((a) => [
      fullName(a),
      a.email || "",
      a.phone || "",
      a.jname || "",
      a.ai_score ?? "",
      statusOf(a).label,
      fmtDateTimeLong(a.created_at),
    ]);
    const csv = [head, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const el = document.createElement("a");
    el.href = url;
    el.download = "cv-ung-tuyen.csv";
    el.click();
    URL.revokeObjectURL(url);
    toast.success(`Đã xuất ${rows.length} hồ sơ`);
  };

  const currentApp = appParam ? apps.find((a) => a.app_code === appParam) : null;

  if (appParam && !loading && !currentApp) {
    return (
      <div className="apx-page">
        <style>{css}</style>
        <div className="apx-wrap text-center py-5 text-muted">
          Không tìm thấy hồ sơ ứng tuyển này.{" "}
          <button className="btn btn-link p-0" onClick={closeApp}>
            Quay lại danh sách
          </button>
        </div>
      </div>
    );
  }

  if (currentApp) {
    return (
      <DetailView
        key={currentApp.app_code}
        css={css}
        app={currentApp}
        apps={apps}
        list={filtered}
        company={company}
        tab={tab}
        setTab={setTab}
        onClose={closeApp}
        onOpen={openApp}
        patchApp={patchApp}
        changeStatus={changeStatus}
        nav={nav}
      />
    );
  }

  const statCards = [
    ["all", "Tất cả", <BsPeople key="i" />],
    ["submitted", "Chưa xem", null],
    ["viewed", "Đã xem", null],
    ["suitable", "Phù hợp", <BsHandThumbsUp key="i" />],
    ["interview", "Phỏng vấn", <BsChatDots key="i" />],
    ["closed", "Đã kết thúc", <BsTrophy key="i" />],
  ];
  const activeStat = statusParam && URL_STATUS[statusParam] ? statusParam : "all";
  const unanswered = apps.filter((a) => a.status === "WAITING" || a.status === "VIEWED").length;

  const bulk = async (status) => {
    const targets = apps.filter((a) => selected.includes(appKey(a)));
    for (const a of targets) await changeStatus(a, status, true);
    toast.success(`Đã cập nhật ${targets.length} hồ sơ`);
    setSelected([]);
  };

  const SortTh = ({ k, children }) => (
    <th className="sort" onClick={() => setSort((s) => (s.key === k ? { key: k, dir: s.dir === "asc" ? "desc" : "asc" } : { key: k, dir: k === "name" ? "asc" : "desc" }))}>
      {children}{" "}
      {sort.key === k && (sort.dir === "asc" ? <BsArrowUp size={10} /> : <BsArrowDown size={10} />)}
    </th>
  );

  const rowMenu = (a) => (
    <div className="apx-menu" onClick={(e) => e.stopPropagation()}>
      <button onClick={() => openApp(a)}>Xem chi tiết</button>
      <hr />
      <button onClick={() => changeStatus(a, "BROWSING_RESUME")}>Chuyển sang Phù hợp</button>
      <button onClick={() => { changeStatus(a, "BROWSING_INTERVIEW"); openApp(a, "interviews"); }}>Mời phỏng vấn</button>
      <button onClick={() => changeStatus(a, "PASSED")}>Trúng tuyển</button>
      <button onClick={() => changeStatus(a, a.status === "BROWSING_INTERVIEW" ? "INTERVIEW_FAILED" : "RESUME_FAILED")}>Không phù hợp</button>
      <hr />
      <button onClick={() => { saveToPool(a); toast.success("Đã lưu vào Kho ứng viên tiềm năng"); }}>Lưu vào kho</button>
      <button style={{ color: "#dc2626" }} onClick={() => { if (window.confirm(`Chặn ứng viên ${fullName(a)}?`)) { blockCandidate(a); toast.info("Đã chặn ứng viên"); } }}>Chặn</button>
    </div>
  );

  return (
    <div className="apx-page">
      <style>{css}</style>
      <div className="apx-wrap">
        <div className="d-flex align-items-center justify-content-between">
          <h1 className="apx-title">CV ứng tuyển</h1>
          <div className="d-flex gap-2 apx-noprint">
            <button className="apx-btn" title="Làm mới" onClick={() => { loadAll(true); toast.success("Đã làm mới dữ liệu"); }}>
              <BsArrowRepeat />
            </button>
            <button className="apx-btn" onClick={() => window.print()}>
              <BsPrinter /> In
            </button>
            <button className="apx-btn primary" onClick={exportCsv}>
              <BsDownload /> Xuất Excel
            </button>
          </div>
        </div>

        <div className="apx-stats apx-noprint">
          {statCards.map(([k, label, icon]) => (
            <button key={k} className={`apx-stat ${activeStat === k ? "active" : ""}`} onClick={() => setStatusFilter(k)}>
              <div className="l">{icon}{label}</div>
              <div className="n">{counts[k]}</div>
            </button>
          ))}
        </div>

        <div className="apx-card">
          <div className="apx-tool apx-noprint">
            <div className="apx-search">
              <BsSearch />
              <input className="apx-input" placeholder="Tên, email, CV" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
            </div>
            <select className="apx-input" style={{ width: 200 }} value={jobFilter} onChange={(e) => setJobFilter(e.target.value)}>
              <option value="ALL">Tất cả tin tuyển dụng</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>{j.jname}</option>
              ))}
            </select>
            <select className="apx-input" style={{ width: 170 }} value={campFilter} onChange={(e) => setCampFilter(e.target.value)}>
              <option value="ALL">Tất cả chiến dịch</option>
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <div className="apx-seg">
              <button className={view === "list" ? "on" : ""} onClick={() => setView("list")}><BsListUl /> Danh sách</button>
              <button className={view === "kanban" ? "on" : ""} onClick={() => setView("kanban")}><BsKanban /> Kanban</button>
            </div>
          </div>

          <div className="px-3 pb-2 d-flex align-items-center gap-2 apx-noprint" style={{ fontSize: 12 }}>
            <span className="text-muted">Cần chú ý</span>
            <button className={`apx-chip ${attention ? "on" : ""}`} onClick={() => setAttention((v) => !v)}>
              Chưa phản hồi <b>{unanswered}</b>
            </button>
            {selected.length > 0 && (
              <span className="ms-auto d-flex align-items-center gap-2">
                <b>Đã chọn {selected.length}</b>
                <button className="apx-btn" onClick={() => bulk("VIEWED")}>Đánh dấu Đã xem</button>
                <button className="apx-btn" onClick={() => bulk("BROWSING_RESUME")}>Phù hợp</button>
                <button className="apx-btn danger" onClick={() => bulk("RESUME_FAILED")}>Không phù hợp</button>
              </span>
            )}
          </div>

          {loading ? (
            <div className="text-center text-muted py-5">Đang tải danh sách CV ứng tuyển...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center text-muted py-5">
              <BsInbox className="fs-1 opacity-50" />
              <div className="small mt-2">Không tìm thấy CV phù hợp</div>
            </div>
          ) : view === "list" ? (
            <>
              <div style={{ overflowX: "auto", minHeight: 280 }}>
                <table className="apx-table">
                  <thead>
                    <tr>
                      <th style={{ width: 36 }}>
                        <input
                          type="checkbox"
                          checked={paged.length > 0 && paged.every((a) => selected.includes(appKey(a)))}
                          onChange={(e) => setSelected(e.target.checked ? paged.map(appKey) : [])}
                        />
                      </th>
                      <SortTh k="name">Ứng viên</SortTh>
                      <th>Tin tuyển dụng</th>
                      <SortTh k="ai">Mức độ phù hợp <span className="apx-chip" style={{ padding: "0 6px", cursor: "default" }}>Tham khảo</span></SortTh>
                      <th>Trạng thái</th>
                      <SortTh k="date">Ngày ứng tuyển</SortTh>
                      <th style={{ textAlign: "center" }}>Hành động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paged.map((a) => {
                      const k = appKey(a);
                      const st = statusOf(a);
                      const iv = a.status === "BROWSING_INTERVIEW" ? nextInterview(a) : null;
                      const tone = a.ai_score >= 55 ? "hi" : a.ai_score >= 35 ? "mid" : "";
                      return (
                        <tr key={k} className="apx-row" onClick={() => openApp(a)}>
                          <td onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={selected.includes(k)}
                              onChange={(e) => setSelected((s) => (e.target.checked ? [...s, k] : s.filter((x) => x !== k)))}
                            />
                          </td>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <span className="apx-ava">{initials(a)}</span>
                              <div>
                                <div className="fw-bold text-dark">{fullName(a)}</div>
                                <div className="text-muted" style={{ fontSize: 11.5 }}>
                                  {a.email}
                                  {a.apply_count > 1 && <b className="text-dark"> · Ứng tuyển {a.apply_count} tin</b>}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="fw-semibold text-dark">{a.jname}</div>
                            <div className="text-muted" style={{ fontSize: 11.5 }}>Ứng viên chủ động ứng tuyển</div>
                          </td>
                          <td>
                            <span className={`apx-score ${tone}`}>
                              <b>{a.ai_score ?? 0}</b> {a.ai_label || "Chưa phù hợp"}
                            </span>
                          </td>
                          <td>
                            <div className="fw-semibold" style={{ fontSize: 12.5 }}>
                              <span className="apx-dot" style={{ background: st.dot }} />{st.label}
                            </div>
                            {iv && <span className="apx-pvchip">{ivChip(iv)}</span>}
                          </td>
                          <td>
                            <div className="text-dark">{fmtDate(a.created_at)}</div>
                            <div className="text-muted" style={{ fontSize: 11.5 }}>{fmtTime(a.created_at)}</div>
                          </td>
                          <td style={{ textAlign: "center", position: "relative" }} onClick={(e) => e.stopPropagation()}>
                            <button className="apx-btn" style={{ border: 0, background: "none" }} onClick={() => setMenuKey(menuKey === k ? "" : k)}>
                              <BsThreeDots />
                            </button>
                            {menuKey === k && rowMenu(a)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="d-flex align-items-center justify-content-between px-3 py-2 apx-noprint" style={{ fontSize: 12.5 }}>
                <span className="text-muted">
                  Hiển thị {(page - 1) * PAGE + 1}–{Math.min(page * PAGE, filtered.length)} trên {filtered.length} hồ sơ
                </span>
                <span className="d-flex align-items-center gap-2">
                  <button className="apx-btn" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}><BsChevronLeft /></button>
                  <b>{page}/{pages}</b>
                  <button className="apx-btn" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}><BsChevronRight /></button>
                </span>
              </div>
            </>
          ) : (
            <div className="p-3">
              <div className="apx-kanban">
                {[
                  ["WAITING", "Mới", ["WAITING"]],
                  ["VIEWED", "Đã xem", ["VIEWED"]],
                  ["BROWSING_RESUME", "Phù hợp", ["BROWSING_RESUME"]],
                  ["BROWSING_INTERVIEW", "Phỏng vấn", ["BROWSING_INTERVIEW"]],
                  ["PASSED", "Trúng tuyển", ["PASSED"]],
                  ["RESUME_FAILED", "Không phù hợp", FAILED],
                ].map(([target, label, statuses]) => {
                  const items = filtered.filter((a) => statuses.includes(a.status));
                  return (
                    <div
                      key={target}
                      className="apx-col"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        const k = e.dataTransfer.getData("text/plain");
                        const a = apps.find((x) => appKey(x) === k);
                        if (a) changeStatus(a, target);
                      }}
                    >
                      <h6>{label}<span className="text-muted">{items.length}</span></h6>
                      {items.map((a) => (
                        <div
                          key={appKey(a)}
                          className="apx-kcard"
                          draggable
                          onDragStart={(e) => e.dataTransfer.setData("text/plain", appKey(a))}
                          onClick={() => openApp(a)}
                        >
                          <div className="fw-bold text-dark">{fullName(a)}</div>
                          <div className="text-muted text-truncate" style={{ fontSize: 11.5 }}>{a.jname}</div>
                          <div className="d-flex justify-content-between align-items-center mt-1">
                            <span className="text-muted" style={{ fontSize: 11 }}>{fmtShortDate(a.created_at)}</span>
                            <span className={`apx-score ${a.ai_score >= 55 ? "hi" : ""}`}><b>{a.ai_score ?? 0}</b></span>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================== CHI TIẾT HỒ SƠ ============================== */
function DetailView({ css: cssText, app, apps, list, company, tab, setTab, onClose, onOpen, patchApp, changeStatus, nav }) {
  const st = statusOf(app);
  const idx = Math.max(0, list.findIndex((x) => appKey(x) === appKey(app)));
  const iv = app.status === "BROWSING_INTERVIEW" ? nextInterview(app) : null;
  const b = app.ai_breakdown || {};
  const by = company?.contact_name && !/^contact_name\d*$/i.test(company.contact_name) ? company.contact_name : company?.name || "Nhà tuyển dụng";

  // Mở hồ sơ mới thì tự đánh dấu "Đã xem"
  useEffect(() => {
    if (app.status === "WAITING") changeStatus(app, "VIEWED", true);
    // eslint-disable-next-line
  }, []);

  const [cvMode, setCvMode] = useState(app.cv_link ? "orig" : "extract");
  const [menu, setMenu] = useState(false);
  const [showCalc, setShowCalc] = useState(false);
  const [cmt, setCmt] = useState("");
  const [hover, setHover] = useState(0);
  const [modal, setModal] = useState(null); // {mode, iv}
  const [form, setForm] = useState({ date: "", start: "10:00", end: "11:30", mode: "onsite", location: "" });

  const saveMeta = async (field, data) => {
    patchApp(appKey(app), { [field]: data });
    try {
      await employerApi.saveApplyingMeta({ job_id: app.job_id, candidate_id: app.candidate_id, field, data });
    } catch {
      toast.error("Không thể lưu dữ liệu");
    }
  };

  const setRating = async (n) => {
    const next = Number(app.rating) === n ? 0 : n;
    patchApp(appKey(app), { rating: next });
    try {
      await employerApi.evaluateApplying({ job_id: app.job_id, candidate_id: app.candidate_id, rating: next, employer_note: app.employer_note || "" });
      toast.success("Đã lưu đánh giá");
    } catch {
      toast.error("Không thể lưu đánh giá");
    }
  };

  const stageIdx = (() => {
    if (app.status === "PASSED") return 4;
    const i = STAGES.findIndex((s) => s.key === app.status);
    if (i >= 0) return i;
    const last = [...(app.history || [])].reverse().find((h) => FAILED.includes(h.to));
    const from = STAGES.findIndex((s) => s.key === last?.from);
    return from >= 0 ? from : 1;
  })();
  const stageDate = (key) => {
    if (key === "WAITING") return app.created_at;
    return [...(app.history || [])].reverse().find((h) => h.to === key)?.at;
  };

  const goTransition = async (status) => {
    await changeStatus(app, status);
    if (status === "BROWSING_INTERVIEW" && (app.interviews || []).length === 0) {
      setTab("interviews");
      openModal("add");
    }
  };

  const openModal = (mode, ivItem = null) => {
    const base = ivItem
      ? {
          date: `${toDate(ivItem.start).getFullYear()}-${pad(toDate(ivItem.start).getMonth() + 1)}-${pad(toDate(ivItem.start).getDate())}`,
          start: fmtTime(ivItem.start),
          end: fmtTime(ivItem.end),
          mode: ivItem.mode,
          location: ivItem.location || "",
        }
      : (() => {
          const d = new Date(Date.now() + 2 * 86400000);
          return { date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, start: "10:00", end: "11:30", mode: "onsite", location: company?.address || "" };
        })();
    setForm(base);
    setModal({ mode, iv: ivItem });
  };

  const submitInterview = async () => {
    if (!form.date || !form.start || !form.end) return toast.warning("Vui lòng chọn ngày và giờ phỏng vấn");
    const start = new Date(`${form.date}T${form.start}:00`).toISOString();
    const end = new Date(`${form.date}T${form.end}:00`).toISOString();
    if (new Date(end) <= new Date(start)) return toast.warning("Giờ kết thúc phải sau giờ bắt đầu");
    const list0 = app.interviews || [];
    let next;
    if (modal.iv) {
      next = list0.map((x) => (x.id === modal.iv.id ? { ...x, start, end, mode: form.mode, location: form.location, status: "scheduled" } : x));
    } else {
      const round = list0.reduce((m, x) => Math.max(m, x.round || 0), 0) + 1;
      next = [...list0, { id: `iv_${Date.now()}`, round, start, end, mode: form.mode, location: form.location, status: "scheduled" }];
    }
    await saveMeta("interviews", next);
    setModal(null);
    toast.success(modal.iv ? "Đã cập nhật lịch phỏng vấn" : "Đã thêm vòng phỏng vấn");
    if (app.status !== "BROWSING_INTERVIEW" && !isFinished(app)) changeStatus(app, "BROWSING_INTERVIEW", true);
  };

  const cancelInterview = async (ivItem) => {
    if (!window.confirm("Hủy lịch phỏng vấn này?")) return;
    await saveMeta("interviews", (app.interviews || []).map((x) => (x.id === ivItem.id ? { ...x, status: "cancelled" } : x)));
    toast.info("Đã hủy lịch phỏng vấn");
  };

  const addToCalendar = (ivItem) => {
    const f = (v) => toDate(v).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT", `UID:${ivItem.id}@recruitment`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(ivItem.start)}`, `DTEND:${f(ivItem.end)}`, `SUMMARY:Phỏng vấn ${fullName(app)} - ${app.jname}`, `LOCATION:${ivItem.location || ""}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const el = document.createElement("a");
    el.href = url;
    el.download = "phong-van.ics";
    el.click();
    URL.revokeObjectURL(url);
  };

  const addComment = async () => {
    if (!cmt.trim()) return;
    const next = [...(app.comments || []), { id: `c_${Date.now()}`, author: by, text: cmt.trim(), at: new Date().toISOString() }];
    await saveMeta("comments", next);
    setCmt("");
    toast.success("Đã thêm bình luận");
  };

  const sameCandidate = apps
    .filter((x) => x.candidate_id === app.candidate_id)
    .sort((x, y) => toDate(y.created_at) - toDate(x.created_at));

  const cvName = app.cv_link ? decodeURIComponent(String(app.cv_link).split("/").pop().split("?")[0]) : `CV-${fullName(app).replace(/\s+/g, "-")}.pdf`;
  const tone = app.ai_score >= 75 ? "#059669" : app.ai_score >= 55 ? "#0d9488" : app.ai_score >= 35 ? "#d97706" : "#64748b";
  const skills = Array.from(new Set((app.skills || []).map((s) => s?.name).filter(Boolean)));
  const exps = (app.experiences || []).filter((x) => x?.name || x?.company);
  const edus = (app.educations || []).filter((x) => x?.major || x?.school);

  const Tabs = [["info", "Thông tin ứng tuyển"], ["ai", "Đánh giá AI"], ["history", "Lịch sử ứng tuyển"], ["comments", "Bình luận"], ["interviews", "Phỏng vấn"]];

  const crit = [
    ["Kỹ năng", b.skill_score ?? 0, `Đáp ứng ${(b.matched_skills || []).length}/${(b.job_keywords || []).length || 1} kỹ năng tin yêu cầu.`],
    ["Kinh nghiệm", b.exp_score ?? 0, expText(b)],
    ["Học vấn", edus.length ? 50 : 0, edus.length ? `${edus[0].major || "Chuyên ngành liên quan"}${edus[0].school ? ` — ${edus[0].school}` : ""}.` : "CV chưa có thông tin học vấn."],
    ["Cấp bậc", b.level_score ?? 0, "Đối chiếu cấp bậc tin tuyển dụng với kinh nghiệm gần nhất trong CV."],
  ];

  return (
    <div className="apx-page">
      <style>{cssText}</style>
      {/* Header */}
      <div className="apx-dhead">
        <div className="d-flex align-items-start justify-content-between">
          <div className="d-flex align-items-start gap-2">
            <span className="apx-ava lg">{initials(app)}</span>
            <div>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <b style={{ fontSize: 15 }}>{fullName(app)}</b>
                <span className="px-2 rounded-pill" style={{ fontSize: 11.5, background: "#f1ecfd", color: st.dot, fontWeight: 600 }}>{st.label}</span>
                <span className={`apx-score ${app.ai_score >= 55 ? "hi" : ""}`}><b>{app.ai_score ?? 0}</b> {app.ai_label}</span>
              </div>
              <div style={{ fontSize: 12.5 }}>{app.jname}</div>
              <div className="text-muted d-flex align-items-center gap-2 flex-wrap" style={{ fontSize: 11.5 }}>
                <span>{app.email}</span>
                {app.phone && <span>{app.phone}</span>}
                <span>Nộp {fmtDate(app.created_at)}</span>
                {iv && <span className="apx-pvchip" style={{ marginTop: 0 }}>{ivChip(iv)}</span>}
              </div>
            </div>
          </div>
          <div className="d-flex align-items-center gap-2 text-muted apx-noprint" style={{ fontSize: 12.5, position: "relative" }}>
            <button className="apx-btn" style={{ border: 0, padding: "0 6px" }} disabled={idx <= 0} onClick={() => onOpen(list[idx - 1], tab)}><BsChevronLeft /></button>
            {idx + 1} / {list.length}
            <button className="apx-btn" style={{ border: 0, padding: "0 6px" }} disabled={idx >= list.length - 1} onClick={() => onOpen(list[idx + 1], tab)}><BsChevronRight /></button>
            <button className="apx-btn" style={{ border: 0, padding: "0 6px" }} onClick={(e) => { e.stopPropagation(); setMenu((v) => !v); }}><BsThreeDots /></button>
            <button className="apx-btn" style={{ border: 0, padding: "0 6px" }} onClick={onClose}><BsX size={20} /></button>
            {menu && (
              <div className="apx-menu" style={{ right: 30, top: 34 }}>
                <button onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.success("Đã sao chép liên kết hồ sơ"); setMenu(false); }}>Sao chép liên kết</button>
                <button onClick={() => { window.print(); setMenu(false); }}>In hồ sơ</button>
                <button style={{ color: "#dc2626" }} onClick={async () => {
                  setMenu(false);
                  if (!window.confirm(`Xóa hồ sơ ứng tuyển của ${fullName(app)}?`)) return;
                  try { await employerApi.deleteApplying({ job_id: app.job_id, candidate_id: app.candidate_id }); toast.success("Đã xóa hồ sơ"); onClose(); window.location.reload(); } catch { toast.error("Không thể xóa hồ sơ"); }
                }}>Xóa hồ sơ</button>
              </div>
            )}
          </div>
        </div>
        <div className="apx-tabs apx-noprint">
          {Tabs.map(([k, l]) => (
            <button key={k} className={`apx-tab ${tab === k ? "on" : ""}`} onClick={() => setTab(k)}>{l}</button>
          ))}
        </div>
      </div>

      <div className="apx-wrap" style={{ maxWidth: 1400 }} onClick={() => setMenu(false)}>
        {/* ============ TAB: THÔNG TIN ỨNG TUYỂN ============ */}
        {tab === "info" && (
          <div className="row g-3">
            <div className="col-lg-7">
              <div className="apx-sec">
                <h6>Trạng thái hồ sơ</h6>
                <div className="apx-step">
                  {STAGES.map((s, i) => {
                    const done = i < stageIdx || app.status === "PASSED";
                    const d = stageDate(s.key);
                    return (
                      <div key={s.key} className={`s ${i < stageIdx ? "link" : ""}`}>
                        <div className={`c ${done ? "done" : i === stageIdx ? "cur" : ""}`}>{done ? <BsCheck2 size={14} /> : i + 1}</div>
                        <div className="lbl">{s.label}</div>
                        <div style={{ fontSize: 10.5 }}>{i <= stageIdx && d ? fmtDate(d) : ""}</div>
                      </div>
                    );
                  })}
                </div>
                {FAILED.includes(app.status) && (
                  <div className="mb-2 px-3 py-1 rounded-3" style={{ background: "#fef2f2", color: "#dc2626", fontSize: 12.5 }}>
                    <BsXCircle className="me-1" /> Hồ sơ đã được đánh dấu <b>Không phù hợp</b>
                  </div>
                )}
                <div className="row g-3 apx-noprint">
                  <div className="col-md-8">
                    <div className="text-muted fw-bold mb-2" style={{ fontSize: 11 }}>CHUYỂN TRẠNG THÁI</div>
                    <div className="apx-trans">
                      {[
                        ["BROWSING_RESUME", "Phù hợp", <BsHandThumbsUp key="a" />],
                        ["BROWSING_INTERVIEW", "Phỏng vấn", <BsPeople key="b" />],
                        ["PASSED", "Trúng tuyển", <BsTrophy key="c" />],
                        [app.status === "BROWSING_INTERVIEW" ? "INTERVIEW_FAILED" : "RESUME_FAILED", "Không phù hợp", <BsXCircle key="d" style={{ color: "#dc2626" }} />],
                      ].map(([key, label, icon]) => {
                        const cur = key === app.status || (FAILED.includes(key) && FAILED.includes(app.status));
                        return (
                          <button key={label} className={`apx-tbtn ${cur ? "cur" : ""}`} disabled={cur} onClick={() => goTransition(key)}>
                            {icon} {label} {cur && <span className="apx-badge-cur">Hiện tại</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="col-md-4" style={{ borderLeft: "1px solid #eef2f6" }}>
                    <div className="text-muted fw-bold mb-1 text-center" style={{ fontSize: 11 }}>VỚI ỨNG VIÊN</div>
                    <button className="apx-side" onClick={() => (window.location.href = `mailto:${app.email}?subject=${encodeURIComponent(`Về hồ sơ ứng tuyển ${app.jname}`)}`)}><BsChatDots /> Nhắn tin</button>
                    <button className="apx-side" onClick={() => { saveToPool(app); toast.success("Đã lưu vào Kho ứng viên tiềm năng"); }}><BsStar /> Lưu vào kho</button>
                    <button className="apx-side" style={{ color: "#dc2626" }} onClick={() => { if (window.confirm(`Chặn ứng viên ${fullName(app)}?`)) { blockCandidate(app); toast.info("Đã chặn ứng viên"); } }}><BsSlashCircle /> Chặn</button>
                  </div>
                </div>
              </div>

              <div className="apx-sec">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h6 className="mb-0">Thông tin ứng tuyển</h6>
                  <select className="apx-input" style={{ width: 180 }} value={appKey(app)} onChange={(e) => { const t = apps.find((x) => appKey(x) === e.target.value); if (t) onOpen(t, "info"); }}>
                    {sameCandidate.map((x, i) => (
                      <option key={appKey(x)} value={appKey(x)}>Lần {sameCandidate.length - i}{i === 0 ? " - mới nhất" : ""}</option>
                    ))}
                  </select>
                </div>
                <div className="apx-kv">
                  <div className="k">Tin tuyển dụng</div><div className="v">{app.jname}</div>
                  <div className="k">Ngày ứng tuyển</div><div className="v">{fmtTime(app.created_at)} {fmtDate(app.created_at)}</div>
                  <div className="k">Nguồn hồ sơ</div><div className="v">Ứng viên chủ động ứng tuyển</div>
                  <div className="k">Nơi làm việc mong muốn</div><div className="v">{app.preferred_location || app.address || "—"}</div>
                  <div className="k">Phân tích bằng AI</div><div className="v">Ứng viên đã đồng ý</div>
                </div>
              </div>

              <div className="apx-sec">
                <h6>Lịch sử xử lý</h6>
                <div className="apx-tl">
                  {[...(app.history || [])].reverse().map((h, i) => (
                    <div className="it" key={i}>
                      <div><b>{ST[h.from]?.label || h.from} → {ST[h.to]?.label || h.to}</b></div>
                      <div className="text-muted" style={{ fontSize: 11.5 }}>{fmtDateTimeLong(h.at)} · {h.by}</div>
                      {h.emailed && <div style={{ color: "#15803d", fontSize: 11.5, fontWeight: 600 }}>Đã báo ứng viên {fmtDateTimeLong(h.at)} · đã gửi email</div>}
                    </div>
                  ))}
                  <div className="it">
                    <div><b>Nộp hồ sơ</b></div>
                    <div className="text-muted" style={{ fontSize: 11.5 }}>{fmtDateTimeLong(app.created_at)} · Ứng viên</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="apx-sec">
                <div className="d-flex justify-content-between align-items-start">
                  <div style={{ minWidth: 0 }}>
                    <div className="fw-bold text-truncate" style={{ fontSize: 13.5 }}>{cvName}</div>
                    <div className="text-muted" style={{ fontSize: 11.5 }}>{app.cv_link ? "CV tải lên · Tệp CV ứng viên đã nộp" : "CV trực tuyến · Hồ sơ trên hệ thống"}</div>
                  </div>
                  <div className="apx-seg apx-noprint">
                    <button className={cvMode === "orig" ? "on" : ""} onClick={() => setCvMode("orig")}>CV gốc</button>
                    <button className={cvMode === "extract" ? "on" : ""} onClick={() => setCvMode("extract")}>Hồ sơ trích xuất</button>
                  </div>
                </div>
                <div className="d-flex gap-2 my-3 apx-noprint">
                  <button className="apx-btn" onClick={() => (app.cv_link ? window.open(app.cv_link, "_blank") : window.print())}><BsFileEarmarkPdf /> Tải PDF</button>
                  <button className="apx-btn" onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.success("Đã sao chép liên kết mời đồng nghiệp đánh giá"); }}><BsShare /> Mời đánh giá</button>
                </div>
                {cvMode === "orig" && app.cv_link ? (
                  <iframe title="cv" src={app.cv_link} style={{ width: "100%", height: 520, border: 0, borderRadius: 8, background: "#e9edf2" }} />
                ) : cvMode === "orig" ? (
                  <div className="apx-viewer">Không thể hiển thị tệp CV</div>
                ) : (() => {
                  const totalMonths = exps.reduce((acc, x) => {
                    const d1 = toDate(x.start_date);
                    const d2 = toDate(x.end_date) || new Date();
                    return acc + (d1 ? Math.max(1, (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth()) + 1) : 0);
                  }, 0);
                  const ySum = Math.floor(totalMonths / 12);
                  const mSum = totalMonths % 12;
                  const yoeLabel = totalMonths > 0 ? [ySum > 0 ? `${ySum} năm` : "", mSum > 0 ? `${mSum} tháng` : ""].filter(Boolean).join(" ") : "Chưa xác định";
                  const eduJoined = edus.map((e) => `${e.school || ""} ${e.major || ""}`.toLowerCase()).join(" ");
                  const eduDegree = eduJoined.includes("cao đẳng") ? "Cao đẳng" : eduJoined.includes("thạc sĩ") ? "Thạc sĩ" : edus.length ? "Đại học" : "Chưa xác định";
                  const topRole = (exps[0]?.name || app.jname || "Ứng viên").toUpperCase();
                  const levelLabel = /trưởng|lead|manager|senior/i.test(topRole) ? "Trưởng nhóm / Senior" : "Nhân viên";
                  const langSkill = skills.find((s) => /tiếng anh|english|ielts|toeic|nhật|hàn|trung/i.test(s));
                  const grouped = groupSkills(skills);
                  return (
                    <div style={{ maxHeight: 540, overflowY: "auto", fontSize: 12.5 }} className="p-3 border rounded-3 bg-white">
                      <div className="fw-bold text-uppercase text-dark mb-2" style={{ fontSize: 16, letterSpacing: ".3px" }}>{topRole}</div>
                      <div className="d-flex flex-wrap gap-2 mb-3">
                        <span className="px-2 py-1 rounded-pill border bg-light text-dark d-inline-flex align-items-center gap-1" style={{ fontSize: 12 }}>
                          <BsEnvelope className="text-muted" /> {app.email}
                        </span>
                        {app.phone && (
                          <span className="px-2 py-1 rounded-pill border bg-light text-dark d-inline-flex align-items-center gap-1" style={{ fontSize: 12 }}>
                            <BsTelephone className="text-muted" /> {app.phone}
                          </span>
                        )}
                      </div>
                      <div className="row g-2 pb-3 mb-3 border-bottom">
                        <div className="col-6"><div className="text-muted" style={{ fontSize: 11 }}><BsClock className="me-1" />Kinh nghiệm</div><b className="text-dark">{yoeLabel}</b></div>
                        <div className="col-6"><div className="text-muted" style={{ fontSize: 11 }}><BsMortarboard className="me-1" />Học vấn</div><b className="text-dark">{eduDegree}</b></div>
                        <div className="col-6"><div className="text-muted" style={{ fontSize: 11 }}><BsBriefcase className="me-1" />Cấp bậc</div><b className="text-dark">{levelLabel}</b></div>
                        <div className="col-6"><div className="text-muted" style={{ fontSize: 11 }}><BsTranslate className="me-1" />Ngoại ngữ</div><b className="text-dark">{langSkill || "Chưa xác định"}</b></div>
                      </div>

                      {app.objective && (
                        <div className="mb-3 pb-2 border-bottom">
                          <div className="fw-bold text-dark mb-1" style={{ fontSize: 13 }}>Mục tiêu nghề nghiệp</div>
                          <div className="text-secondary" style={{ lineHeight: 1.55 }}>{app.objective}</div>
                        </div>
                      )}

                      {skills.length > 0 && (
                        <div className="mb-3 pb-2 border-bottom">
                          <div className="fw-bold text-dark mb-2 d-flex align-items-center gap-2" style={{ fontSize: 13 }}>
                            <BsTag className="text-muted" /> Kỹ năng nhận ra theo danh mục
                            <span className="badge rounded-pill bg-light text-secondary border">{skills.length}</span>
                          </div>
                          {grouped.map(([grp, items]) => (
                            <div key={grp} className="mb-2">
                              <div className="text-muted mb-1" style={{ fontSize: 11.5 }}>{grp}</div>
                              <div className="d-flex flex-wrap gap-1">
                                {items.map((s) => (
                                  <span key={s} className="px-2 py-1 rounded-pill border bg-light text-dark" style={{ fontSize: 11.5 }}>{s}</span>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {exps.length > 0 && (
                        <div className="mb-3 pb-2 border-bottom">
                          <div className="fw-bold text-dark mb-2 d-flex align-items-center gap-2" style={{ fontSize: 13 }}>
                            <BsBriefcase className="text-muted" /> Kinh nghiệm làm việc
                            <span className="badge rounded-pill bg-light text-secondary border">{exps.length}</span>
                          </div>
                          <div className="apx-tl">
                            {exps.map((x, i) => {
                              const bullets = String(x.description || "").split(/\r?\n|•/).map((t) => t.replace(/^[-–]\s*/, "").trim()).filter(Boolean);
                              const dur = spanText(x.start_date, x.end_date);
                              return (
                                <div key={i} className="it">
                                  <div className="fw-bold text-uppercase text-dark" style={{ fontSize: 12.5 }}>{x.name}</div>
                                  <div className="text-secondary fw-semibold" style={{ fontSize: 12 }}><BsBuilding className="me-1" />{String(x.company || "").toUpperCase()}</div>
                                  <div className="text-muted mb-1" style={{ fontSize: 11.5 }}>
                                    {fmtYm(x.start_date)} – {x.end_date ? fmtYm(x.end_date) : "Hiện tại"}{dur ? ` · ${dur}` : ""}
                                  </div>
                                  {bullets.length > 0 && (
                                    <ul className="ps-3 mb-0 text-secondary" style={{ lineHeight: 1.55 }}>
                                      {bullets.map((bLine, j) => <li key={j}>{renderBullet(bLine)}</li>)}
                                    </ul>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {edus.length > 0 && (
                        <div>
                          <div className="fw-bold text-dark mb-2 d-flex align-items-center gap-2" style={{ fontSize: 13 }}>
                            <BsMortarboard className="text-muted" /> Học vấn
                            <span className="badge rounded-pill bg-light text-secondary border">{edus.length}</span>
                          </div>
                          <div className="apx-tl">
                            {edus.map((x, i) => (
                              <div key={i} className="it pb-1">
                                <div className="fw-bold text-uppercase text-dark" style={{ fontSize: 12.5 }}>{x.school}</div>
                                <div className="text-muted mb-1" style={{ fontSize: 11.5 }}>{String(x.start_date || "").slice(0, 4)} – {String(x.end_date || "").slice(0, 4)}</div>
                                <ul className="ps-3 mb-0 text-secondary" style={{ lineHeight: 1.55 }}>
                                  <li>Chuyên ngành: {x.major}</li>
                                </ul>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {!app.objective && skills.length === 0 && exps.length === 0 && edus.length === 0 && (
                        <div className="text-muted">Ứng viên chưa cập nhật chi tiết hồ sơ trực tuyến.</div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        )}

        {/* ============ TAB: ĐÁNH GIÁ AI ============ */}
        {tab === "ai" && (
          <>
            <div className="apx-sec">
              <div className="d-flex align-items-center gap-4">
                <div className="apx-gauge" style={{ background: `conic-gradient(${tone} ${(app.ai_score || 0) * 3.6}deg, #e8edf3 0)` }}>
                  <div><b style={{ fontSize: 22 }}>{app.ai_score ?? 0}</b><span className="text-muted" style={{ fontSize: 10 }}>/100</span></div>
                </div>
                <div style={{ flex: 1 }}>
                  <div className="fw-bold" style={{ fontSize: 15 }}><BsStars className="me-2" style={{ color: tone }} />{app.ai_label}</div>
                  <div className="text-muted" style={{ fontSize: 12 }}>So với tin: {app.jname}</div>
                  <div className="text-muted" style={{ fontSize: 12 }}>Phân tích lúc {fmtDateTimeLong(app.created_at)}</div>
                  <div className="mt-2 px-3 py-2 rounded-3" style={{ background: "#f4f7fa", fontSize: 12 }}>{(b.reasons || [])[0] || "Chưa có đủ dữ liệu để phân tích."}</div>
                </div>
              </div>
            </div>

            <div className="apx-sec">
              <h6>Theo từng tiêu chí</h6>
              <div className="row g-3">
                {crit.map(([label, val, desc]) => (
                  <div key={label} className="col-md-4">
                    <div className="apx-crit h-100">
                      <div className="d-flex justify-content-between"><b style={{ fontSize: 13 }}>{label}</b><b>{val}</b></div>
                      <div className="apx-bar"><div style={{ width: `${val}%`, background: val >= 55 ? "#0d9488" : val >= 30 ? "#d97706" : "#64748b" }} /></div>
                      <div className="text-muted" style={{ fontSize: 11.5 }}>{desc}</div>
                    </div>
                  </div>
                ))}
                <div className="col-md-4">
                  <div className="apx-crit h-100">
                    <div className="d-flex justify-content-between"><b style={{ fontSize: 13 }}>Ngoại ngữ</b><span className="text-muted" style={{ fontSize: 11.5 }}>Tin không yêu cầu</span></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="row g-3">
              <div className="col-md-6">
                <div className="apx-sec h-100">
                  <h6>Kỹ năng</h6>
                  <div className="fw-semibold mb-1" style={{ fontSize: 12 }}>Kỹ năng có trong CV ({skills.length})</div>
                  {skills.length === 0 ? <div className="text-muted mb-2" style={{ fontSize: 12 }}>CV chưa liệt kê kỹ năng.</div> : skills.map((s) => (
                    <div key={s} style={{ fontSize: 12.5 }} className="mb-1"><BsCheck2 style={{ color: "#16a34a" }} /> {s}</div>
                  ))}
                  <hr />
                  <div className="fw-semibold mb-2" style={{ fontSize: 12 }}>Kỹ năng còn thiếu ({(b.missing_skills || []).length})</div>
                  {(b.missing_skills || []).map((s) => <span key={s} className="apx-pill" style={{ background: "#fff4e5", color: "#b45309" }}>{s}</span>)}
                  {(b.missing_skills || []).length === 0 && <div className="text-muted" style={{ fontSize: 12 }}>CV đáp ứng đủ các kỹ năng trọng tâm.</div>}
                </div>
              </div>
              <div className="col-md-6">
                <div className="apx-sec h-100">
                  <div className="d-flex justify-content-between"><h6>Yêu cầu của tin</h6><span className="px-2 rounded-2" style={{ background: "#e8f1ec", fontSize: 11, height: 20 }}>CV đáp ứng {(b.matched_skills || []).length}/{(b.job_keywords || []).length || 1}</span></div>
                  <div style={{ fontSize: 12.5, lineHeight: 1.6 }}>
                    {(b.job_keywords || []).map((k) => {
                      const ok = (b.matched_skills || []).includes(k);
                      return <div key={k}>{ok ? <BsCheck2 style={{ color: "#16a34a" }} /> : <BsExclamationCircle style={{ color: "#dc2626" }} />} {k}</div>;
                    })}
                  </div>
                  {app.job_requirement && <div className="text-muted mt-2 px-2 border-start" style={{ fontSize: 11.5 }}>"{app.job_requirement}"</div>}
                </div>
              </div>
            </div>

            <div className="apx-sec mt-3">
              <button className="btn p-0 d-flex align-items-center gap-2 w-100 text-start" style={{ fontSize: 13, fontWeight: 600 }} onClick={() => setShowCalc((v) => !v)}>
                <BsExclamationCircle /> Điểm được tính thế nào <BsChevronDown className="ms-auto" />
              </button>
              {showCalc && (
                <ul className="mt-2 mb-0 text-secondary" style={{ fontSize: 12.5, lineHeight: 1.7 }}>
                  <li>Kỹ năng chiếm 54%: đối chiếu kỹ năng/ kinh nghiệm trong CV với các kỹ năng trọng tâm của tin.</li>
                  <li>Kinh nghiệm chiếm 28%: so sánh số năm kinh nghiệm thực tế (tính từ các mục kinh nghiệm) với yêu cầu của tin.</li>
                  <li>Học vấn và khu vực chiếm 18%: có thông tin học vấn và địa chỉ làm việc.</li>
                  <li>Điểm chỉ mang tính tham khảo, quyết định cuối cùng thuộc về nhà tuyển dụng.</li>
                </ul>
              )}
            </div>
          </>
        )}

        {/* ============ TAB: LỊCH SỬ ỨNG TUYỂN ============ */}
        {tab === "history" && (
          <div className="apx-sec">
            <h6 className="mb-1">Lịch sử ứng tuyển <span className="px-2 rounded-pill" style={{ background: "#eef2f6", fontSize: 11 }}>{sameCandidate.length} vị trí</span></h6>
            <div className="text-muted mb-3" style={{ fontSize: 12 }}>Các tin của công ty mà ứng viên đã ứng tuyển, mới nhất trước.</div>
            {sameCandidate.map((x) => {
              const s2 = statusOf(x);
              const cur = appKey(x) === appKey(app);
              return (
                <div key={appKey(x)} className="mb-3 p-3 rounded-3" style={{ border: `1.5px solid ${cur ? BRAND : "#e2e8f0"}`, cursor: cur ? "default" : "pointer" }} onClick={() => !cur && onOpen(x, "history")}>
                  <div className="d-flex justify-content-between">
                    <div><b>{x.jname}</b> <span className="px-2 rounded-2 ms-1" style={{ background: x.job_active ? "#e3f6ee" : "#eef2f6", color: x.job_active ? "#15803d" : "#64748b", fontSize: 11 }}>{Number(x.job_active) === 1 ? "Đang tuyển" : "Tạm dừng"}</span></div>
                    {cur && <b style={{ color: BRAND, fontSize: 12 }}>Hồ sơ đang xem</b>}
                  </div>
                  <hr className="my-2" />
                  <div className="d-flex gap-4 text-muted" style={{ fontSize: 12 }}>
                    <span>Trạng thái ứng viên: <b className="text-dark"><span className="apx-dot" style={{ background: s2.dot }} />{s2.label}</b></span>
                    <span><BsCalendar3 className="me-1" />Ứng tuyển: <b className="text-dark">{fmtDate(x.created_at)}</b></span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ============ TAB: BÌNH LUẬN ============ */}
        {tab === "comments" && (
          <div style={{ maxWidth: 780 }}>
            <div className="apx-sec">
              <h6 className="mb-1">Đánh giá nội bộ</h6>
              <div className="text-muted mb-2" style={{ fontSize: 12 }}>Chỉ tài khoản nhà tuyển dụng của bạn nhìn thấy.</div>
              <div className="d-flex align-items-center" onMouseLeave={() => setHover(0)}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} className="btn p-0 me-1" style={{ fontSize: 22, color: (hover || app.rating) >= n ? "#f59e0b" : "#e2e8f0" }} onMouseEnter={() => setHover(n)} onClick={() => setRating(n)}>
                    <BsStarFill />
                  </button>
                ))}
                {Number(app.rating) > 0 && <span className="ms-2 text-muted" style={{ fontSize: 12 }}>{app.rating}/5 sao</span>}
              </div>
            </div>
            <div className="apx-sec">
              <h6>Bình luận ({(app.comments || []).length})</h6>
              {(app.comments || []).length === 0 && <div className="text-muted mb-3" style={{ fontSize: 12.5 }}>Chưa có bình luận nào. Hãy ghi lại nhận xét về ứng viên.</div>}
              {(app.comments || []).map((c) => (
                <div key={c.id} className="d-flex gap-2 mb-3">
                  <span className="apx-ava">{(c.author || "?").charAt(0).toUpperCase()}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12.5 }}><b>{c.author}</b> <span className="text-muted">· {fmtDateTimeLong(c.at)}</span></div>
                    <div style={{ fontSize: 13 }}>{c.text}</div>
                  </div>
                  <button className="btn btn-sm text-danger p-0" title="Xóa" onClick={() => saveMeta("comments", (app.comments || []).filter((x) => x.id !== c.id))}><BsX size={18} /></button>
                </div>
              ))}
              <textarea className="form-control mb-2" rows={3} style={{ fontSize: 13 }} placeholder="Thêm bình luận về ứng viên..." value={cmt} onChange={(e) => setCmt(e.target.value)} />
              <button className="apx-btn primary" onClick={addComment}>Gửi bình luận</button>
            </div>
          </div>
        )}

        {/* ============ TAB: PHỎNG VẤN ============ */}
        {tab === "interviews" && (
          <div style={{ maxWidth: 640 }}>
            <div className="apx-sec">
              <h6 className="mb-1">Phỏng vấn</h6>
              <div className="text-muted mb-3" style={{ fontSize: 12 }}>Lịch được gửi qua thông báo: ứng viên nhận lời, từ chối hoặc xin đổi giờ ngay trong tin nhắn hoặc trang lịch của họ.</div>
              <button className="apx-btn primary" onClick={() => openModal("add")}><BsPlusLg /> Thêm vòng phỏng vấn</button>
            </div>
            {(app.interviews || []).length === 0 && <div className="text-center text-muted py-4" style={{ fontSize: 13 }}>Chưa có lịch phỏng vấn nào.</div>}
            {[...(app.interviews || [])].sort((x, y) => toDate(x.start) - toDate(y.start)).map((v) => {
              const d = toDate(v.start);
              const s = interviewState(v);
              return (
                <div key={v.id} className="apx-iv" style={v.status === "cancelled" ? { borderColor: "#e2e8f0", opacity: 0.7 } : null}>
                  <div className="body">
                    <div className="date">{WD[d.getDay()]}<b>{d.getDate()}</b>Th{pad(d.getMonth() + 1)}</div>
                    <div className="p-3" style={{ flex: 1, fontSize: 12.5 }}>
                      <div className="d-flex justify-content-between"><b style={{ fontSize: 14 }}>{fmtTime(v.start)} – {fmtTime(v.end)}</b><span className="text-muted">Vòng {v.round}</span></div>
                      <div className="mt-1">{v.mode === "online" ? <BsCameraVideo className="me-1" /> : <BsGeoAlt className="me-1" />}{v.mode === "online" ? "Online" : "Trực tiếp"}</div>
                      {v.location && <div className="mt-1"><BsGeoAlt className="me-1" />{v.location}</div>}
                      <div className="mt-1" style={{ color: s.color, fontWeight: 600 }}>● {s.label}</div>
                    </div>
                  </div>
                  {v.status !== "cancelled" && (
                    <div className="acts">
                      <button onClick={() => openModal("reschedule", v)}>Đổi giờ</button>
                      <button onClick={() => openModal("edit", v)}>Sửa</button>
                      <button onClick={() => addToCalendar(v)}><BsCalendarPlus className="me-1" />Thêm vào lịch</button>
                      <button onClick={() => cancelInterview(v)}>Hủy lịch</button>
                    </div>
                  )}
                </div>
              );
            })}
            <div className="d-flex gap-3" style={{ fontSize: 12.5 }}>
              <button className="btn btn-link p-0" onClick={() => (window.location.href = `mailto:${app.email}`)}>Mở cuộc trò chuyện</button>
              <button className="btn btn-link p-0" onClick={() => nav("/employer/app/lich-su-hoat-dong")}>Xem trên lịch phỏng vấn</button>
            </div>
          </div>
        )}
      </div>

      {modal && (
        <div className="apx-modal-bg" onClick={() => setModal(null)}>
          <div className="apx-modal" onClick={(e) => e.stopPropagation()}>
            <h6 className="fw-bold mb-3">{modal.mode === "add" ? "Thêm vòng phỏng vấn" : modal.mode === "reschedule" ? "Đổi giờ phỏng vấn" : "Sửa lịch phỏng vấn"}</h6>
            <div className="mb-2"><label className="form-label small fw-bold">Ngày</label><input type="date" className="form-control" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
            <div className="row g-2 mb-2">
              <div className="col"><label className="form-label small fw-bold">Bắt đầu</label><input type="time" className="form-control" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></div>
              <div className="col"><label className="form-label small fw-bold">Kết thúc</label><input type="time" className="form-control" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></div>
            </div>
            {modal.mode !== "reschedule" && (
              <>
                <div className="mb-2"><label className="form-label small fw-bold">Hình thức</label>
                  <select className="form-select" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}><option value="onsite">Trực tiếp</option><option value="online">Online</option></select></div>
                <div className="mb-2"><label className="form-label small fw-bold">{form.mode === "online" ? "Liên kết phòng họp" : "Địa điểm"}</label><input className="form-control" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
              </>
            )}
            <div className="d-flex justify-content-end gap-2 mt-3">
              <button className="apx-btn" onClick={() => setModal(null)}>Hủy</button>
              <button className="apx-btn primary" onClick={submitInterview}>Lưu lịch</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
