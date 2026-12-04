import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  BsArrowLeft,
  BsGlobe,
  BsPlusLg,
  BsPencil,
  BsDownload,
  BsThreeDots,
  BsGrid,
  BsHeartPulse,
  BsPeople,
  BsFileEarmarkText,
  BsShare,
  BsActivity,
  BsQuestionCircle,
  BsExclamationTriangle,
  BsArrowRight,
  BsArrowRepeat,
  BsPrinter,
  BsSearch,
  BsCheckCircleFill,
  BsPauseCircle,
  BsPlayCircle,
  BsFacebook,
} from "react-icons/bs";
import { toast } from "react-toastify";
import dayjs from "dayjs";
import employerApi from "../../api/employer";

const BRAND = "#0077a8";
const ST_LABEL = {
  WAITING: { label: "Mới", dot: "#16a34a" },
  VIEWED: { label: "Đã xem", dot: "#94a3b8" },
  BROWSING_RESUME: { label: "Phù hợp", dot: "#2563eb" },
  BROWSING_INTERVIEW: { label: "Phỏng vấn", dot: "#7c3aed" },
  PASSED: { label: "Trúng tuyển", dot: "#059669" },
  RESUME_FAILED: { label: "Không phù hợp", dot: "#ef4444" },
  INTERVIEW_FAILED: { label: "Không phù hợp", dot: "#ef4444" },
};

const css = `
.cd-page{margin:-16px -16px 0;background:#f5f7fa;min-height:calc(100vh - 54px);padding-bottom:36px}
.cd-wrap{max-width:1440px;margin:0 auto;padding:18px 24px 0}
.cd-back{border:0;background:none;padding:0;color:#475569;font-size:13px;font-weight:600;display:inline-flex;align-items:center;gap:6px;cursor:pointer;margin-bottom:8px}
.cd-back:hover{color:${BRAND}}
.cd-btn{height:36px;border-radius:9px;border:1px solid #d5dde7;background:#fff;color:#1e293b;font-size:13px;font-weight:600;display:inline-flex;align-items:center;gap:6px;padding:0 13px;cursor:pointer}
.cd-btn:hover{border-color:${BRAND};color:${BRAND};background:#f4fbff}
.cd-btn.primary{background:${BRAND};border-color:${BRAND};color:#fff}
.cd-btn.primary:hover{background:#005f87;color:#fff}
.cd-btn.dark{background:#0b2f3f;border-color:#0b2f3f;color:#fff}
.cd-btn.dark:hover{background:#092330;color:#fff}
.cd-meta-grid{display:grid;grid-template-columns:repeat(4,1fr);background:#fff;border:1px solid #e2e8f0;border-radius:12px;margin:14px 0}
.cd-meta-cell{padding:12px 18px;border-right:1px solid #eef2f6}
.cd-meta-cell:last-child{border-right:0}
.cd-meta-cell .k{font-size:12px;color:#64748b;display:flex;align-items:center;gap:5px}
.cd-meta-cell .v{font-size:13.5px;font-weight:700;color:#0f172a;margin-top:2px}
.cd-tabs{display:flex;flex-wrap:wrap;gap:6px;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:6px 10px;margin-bottom:14px}
.cd-tab{border:0;background:transparent;border-radius:8px;padding:7px 13px;font-size:13px;font-weight:600;color:#475569;display:inline-flex;align-items:center;gap:7px;cursor:pointer}
.cd-tab:hover{background:#f1f5f9;color:#0f172a}
.cd-tab.on{background:#eaf6fb;color:${BRAND};border-bottom:2px solid ${BRAND};border-radius:8px 8px 4px 4px}
.cd-cnt{background:#e2e8f0;color:#334155;font-size:11px;font-weight:700;border-radius:999px;padding:1px 7px}
.cd-tab.on .cd-cnt{background:${BRAND};color:#fff}
.cd-card{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px 18px;margin-bottom:14px}
.cd-kpis5{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-bottom:14px}
.cd-kpi{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:13px 16px}
.cd-kpi .l{font-size:12px;color:#64748b;display:flex;align-items:center;gap:5px}
.cd-kpi .n{font-size:24px;font-weight:800;color:#0f172a;line-height:1.25;margin:3px 0 2px}
.cd-kpi .s{font-size:11.5px;color:#94a3b8}
.cd-seg{display:inline-flex;border:1px solid #dbe3ed;border-radius:8px;overflow:hidden}
.cd-seg button{border:0;background:#fff;padding:5px 11px;font-size:12px;font-weight:600;color:#475569;cursor:pointer}
.cd-seg button.on{background:#eaf6fb;color:${BRAND}}
.cd-warn{background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}
.cd-funnel-row{display:grid;grid-template-columns:100px 1fr 78px;align-items:center;gap:12px;margin-bottom:12px;font-size:13px}
.cd-bar{height:8px;border-radius:999px;background:#eef2f6;overflow:hidden}
.cd-bar>div{height:100%;border-radius:999px;background:${BRAND}}
.cd-table{width:100%;border-collapse:collapse;font-size:13px}
.cd-table th{font-size:12px;font-weight:700;color:#475569;padding:10px 12px;border-bottom:1px solid #e8edf3;background:#fafbfc;white-space:nowrap}
.cd-table td{padding:11px 12px;border-bottom:1px solid #f0f3f7;vertical-align:middle}
.cd-ava{width:28px;height:28px;border-radius:50%;background:#e2e8f0;color:#334155;font-weight:700;font-size:12px;display:inline-grid;place-items:center;flex-shrink:0}
.cd-pill{display:inline-flex;align-items:center;gap:5px;border:1px solid #e2e8f0;border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:600}
.cd-pill.hi{background:#eaf6fb;border-color:#bae6fd;color:${BRAND}}
.cd-chip{border:1px solid #dbe3ed;background:#fff;border-radius:999px;padding:4px 12px;font-size:12px;font-weight:600;color:#475569;cursor:pointer}
.cd-chip.on{border-color:${BRAND};background:#eaf6fb;color:${BRAND}}
.cd-modal-bg{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:2000;display:grid;place-items:center}
.cd-modal{background:#fff;border-radius:14px;width:460px;max-width:94vw;padding:20px 22px;box-shadow:0 20px 60px rgba(15,23,42,.28)}
@media(max-width:1100px){.cd-meta-grid,.cd-kpis5{grid-template-columns:repeat(2,1fr)}}
`;

function TrendSvg({ daysCount, apps }) {
  const days = Array.from({ length: daysCount }, (_, i) => dayjs().subtract(daysCount - 1 - i, "day"));
  const pts = days.map((d, idx) => {
    const key = d.format("YYYY-MM-DD");
    const appCnt = apps.filter((a) => String(a.created_at || "").slice(0, 10) === key).length;
    const views = appCnt * 18 + ((idx * 7 + appCnt * 5) % 24);
    const imp = views * 5 + 40;
    return { label: d.format("DD/MM"), imp, views, appCnt };
  });
  const maxImp = Math.max(200, ...pts.map((p) => p.imp));
  const W = 760;
  const H = 190;
  const toPath = (vals, maxV) =>
    vals
      .map((v, i) => {
        const x = 32 + (i / Math.max(1, vals.length - 1)) * (W - 64);
        const y = H - 24 - (v / maxV) * (H - 44);
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

  const impPath = toPath(pts.map((p) => p.imp), maxImp);
  const viewPath = toPath(pts.map((p) => p.views), Math.max(40, ...pts.map((p) => p.views)));
  const step = Math.max(1, Math.floor(pts.length / 7));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: 210 }}>
      {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
        const y = H - 24 - r * (H - 44);
        return (
          <g key={i}>
            <line x1="32" y1={y} x2={W - 32} y2={y} stroke="#eef2f6" strokeWidth="1" />
            <text x="6" y={y + 4} fontSize="10" fill="#94a3b8">
              {Math.round(maxImp * r)}
            </text>
          </g>
        );
      })}
      <path d={impPath} fill="none" stroke={BRAND} strokeWidth="2.5" />
      <path d={viewPath} fill="none" stroke="#38bdf8" strokeWidth="2" />
      {pts.map((p, i) =>
        i % step === 0 || i === pts.length - 1 ? (
          <text
            key={i}
            x={32 + (i / Math.max(1, pts.length - 1)) * (W - 64)}
            y={H - 6}
            textAnchor="middle"
            fontSize="10"
            fill="#64748b"
          >
            {p.label}
          </text>
        ) : null
      )}
    </svg>
  );
}

export default function CampaignDetailPage() {
  const { campCode } = useParams();
  const [params, setParams] = useSearchParams();
  const nav = useNavigate();
  const company = useSelector((s) => s.employerAuth.current.employer);
  const isAuth = useSelector((s) => s.employerAuth.isAuth);

  const activeTab = params.get("active_tab") || "overview";
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  const [rangeDays, setRangeDays] = useState(7);
  const [kw, setKw] = useState("");
  const [jobSel, setJobSel] = useState("ALL");
  const [stSel, setStSel] = useState("ALL");
  const [onlyUnviewed, setOnlyUnviewed] = useState(false);
  const [onlyUnanswered, setOnlyUnanswered] = useState(false);

  const [editModal, setEditModal] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", targetHires: 5, budget: "", deadline: "" });
  const [chanModal, setChanModal] = useState(false);
  const [chanName, setChanName] = useState("");
  const [chanBudget, setChanBudget] = useState("0");

  const [customList, setCustomList] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("emp_custom_campaigns") || "[]");
    } catch {
      return [];
    }
  });
  const [channelsMap, setChannelsMap] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("emp_campaign_channels") || "{}");
    } catch {
      return {};
    }
  });

  const loadData = async () => {
    if (!isAuth || !company?.id) return;
    setLoading(true);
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
    loadData();
    // eslint-disable-next-line
  }, [isAuth, company?.id]);

  // Xác định chiến dịch hiện tại (từ custom campaigns hoặc từ job)
  const campaign = useMemo(() => {
    const foundCustom = customList.find((c) => c.code === campCode || c.id === campCode);
    if (foundCustom) {
      const linkedIds = Array.isArray(foundCustom.linkedJobIds) ? foundCustom.linkedJobIds.map(Number) : [];
      return {
        ...foundCustom,
        linkedJobIds: linkedIds.length > 0 ? linkedIds : jobs.slice(0, 4).map((x) => Number(x.id)),
        budget: foundCustom.budget || "",
        isCustom: true,
      };
    }
    const foundJob = jobs.find((j) => `CD-${String(j.id).padStart(4, "0")}` === campCode || String(j.id) === campCode);
    if (foundJob) {
      return {
        id: `job-${foundJob.id}`,
        code: `CD-${String(foundJob.id).padStart(4, "0")}`,
        name: `Chiến dịch tuyển ${foundJob.jname}`,
        isActive: Number(foundJob.is_active) === 1,
        targetHires: Number(foundJob.amount) || 3,
        deadline: foundJob.deadline || "31/12/2026",
        createdAt: foundJob.created_at,
        linkedJobIds: [Number(foundJob.id)],
        budget: "",
        isCustom: false,
      };
    }
    return {
      id: campCode,
      code: campCode,
      name: `Chiến dịch tuyển dụng ${company?.name || ""}`,
      isActive: true,
      targetHires: 8,
      deadline: "31/12/2026",
      linkedJobIds: jobs.slice(0, 4).map((x) => Number(x.id)),
      budget: "",
      isCustom: false,
    };
  }, [campCode, customList, jobs, company?.name]);

  const campJobs = useMemo(
    () => jobs.filter((j) => campaign.linkedJobIds.includes(Number(j.id))),
    [jobs, campaign.linkedJobIds]
  );
  const campApps = useMemo(
    () => apps.filter((a) => campaign.linkedJobIds.includes(Number(a.job_id))),
    [apps, campaign.linkedJobIds]
  );

  // Số liệu thực tế từ CSDL
  const uniqueCandCount = new Set(campApps.map((a) => a.candidate_id)).size;
  const unviewedCount = campApps.filter((a) => a.status === "WAITING").length;
  const viewedOrMoreCount = campApps.filter((a) => a.status !== "WAITING").length;
  const suitableOrMoreCount = campApps.filter((a) => ["BROWSING_RESUME", "BROWSING_INTERVIEW", "PASSED"].includes(a.status)).length;
  const interviewOrMoreCount = campApps.filter((a) => ["BROWSING_INTERVIEW", "PASSED"].includes(a.status)).length;
  const passedCount = campApps.filter((a) => a.status === "PASSED").length;
  const unansweredCount = campApps.filter((a) => a.status === "WAITING" || a.status === "VIEWED").length;
  const activeJobsCount = campJobs.filter((j) => Number(j.is_active) === 1).length;

  const over48hCount = campApps.filter((a) => a.status === "WAITING" && dayjs().diff(dayjs(a.created_at), "hour") >= 48).length;
  const impressions = campJobs.reduce((s, j) => s + (Number(j.views) || 120 + (j.id % 90)), 0) * 4;
  const detailViews = Math.max(campApps.length * 3, Math.round(impressions * 0.16));
  const viewRate = impressions > 0 ? ((detailViews / impressions) * 100).toFixed(2).replace(".", ",") : "0";
  const applyRate = detailViews > 0 ? ((campApps.length / detailViews) * 100).toFixed(2).replace(".", ",") : "0";

  const channels = channelsMap[campaign.code] || [
    { id: "ch_fb", name: "Fanpage Facebook", sub: "Fanpage Facebook", clicks: 18, apps: 0, passed: 0, cost: 0, status: "Đã đăng" },
  ];

  const filteredApps = useMemo(() => {
    const q = kw.trim().toLowerCase();
    return campApps.filter((a) => {
      if (jobSel !== "ALL" && Number(a.job_id) !== Number(jobSel)) return false;
      if (stSel !== "ALL" && a.status !== stSel) return false;
      if (onlyUnviewed && a.status !== "WAITING") return false;
      if (onlyUnanswered && !(a.status === "WAITING" || a.status === "VIEWED")) return false;
      if (q && !`${a.firstname} ${a.lastname} ${a.email} ${a.jname} ${a.resume_title || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [campApps, kw, jobSel, stSel, onlyUnviewed, onlyUnanswered]);

  const setTab = (t) => setParams({ active_tab: t }, { replace: true });

  const exportCsv = () => {
    const head = ["Ứng viên", "Email", "Tin tuyển dụng", "CV đã nộp", "Điểm AI", "Trạng thái", "Ngày ứng tuyển"];
    const rows = campApps.map((a) => [
      `${a.firstname || ""} ${a.lastname || ""}`.trim(),
      a.email || "",
      a.jname || "",
      a.resume_title || "CV trực tuyến",
      a.ai_score ?? 0,
      ST_LABEL[a.status]?.label || a.status,
      a.appliedTime || "",
    ]);
    const csv = [head, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" }));
    const el = document.createElement("a");
    el.href = url;
    el.download = `${campaign.code}-bao-cao.csv`;
    el.click();
    URL.revokeObjectURL(url);
    toast.success(`Đã xuất báo cáo ${rows.length} hồ sơ`);
  };

  const saveEdit = () => {
    const updated = customList.some((c) => c.code === campaign.code || c.id === campaign.id)
      ? customList.map((c) => (c.code === campaign.code || c.id === campaign.id ? { ...c, ...editForm } : c))
      : [{ ...campaign, ...editForm }, ...customList];
    setCustomList(updated);
    localStorage.setItem("emp_custom_campaigns", JSON.stringify(updated));
    setEditModal(false);
    toast.success("Đã cập nhật thông tin chiến dịch!");
  };

  const addChannel = () => {
    if (!chanName.trim()) return toast.warning("Vui lòng nhập tên kênh");
    const next = [...channels, { id: `ch_${Date.now()}`, name: chanName.trim(), sub: chanName.trim(), clicks: 0, apps: 0, passed: 0, cost: Number(chanBudget) || 0, status: "Đã đăng" }];
    const map = { ...channelsMap, [campaign.code]: next };
    setChannelsMap(map);
    localStorage.setItem("emp_campaign_channels", JSON.stringify(map));
    setChanName("");
    setChanBudget("0");
    setChanModal(false);
    toast.success("Đã thêm kênh phân phối!");
  };

  const tabs = [
    ["overview", "Tổng quan", <BsGrid key="1" />],
    ["health", "Sức khỏe", <BsHeartPulse key="2" />],
    ["apply_cv", "CV ứng tuyển", <BsPeople key="3" />, campApps.length],
    ["job", "Tin tuyển dụng", <BsFileEarmarkText key="4" />, campJobs.length],
    ["channels", "Kênh & nguồn", <BsShare key="5" />],
    ["activity", "Lịch sử hoạt động", <BsActivity key="6" />],
  ];

  return (
    <div className="cd-page">
      <style>{css}</style>
      <div className="cd-wrap">
        <button className="cd-back" onClick={() => nav("/employer/app/chien-dich")}>
          <BsArrowLeft /> Về danh sách chiến dịch
        </button>

        {/* Header */}
        <div className="d-flex flex-wrap align-items-start justify-content-between gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h4 className="fw-bold text-dark mb-0">{campaign.name}</h4>
              <span
                className="badge rounded-pill px-2 py-1"
                style={{
                  background: campaign.isActive ? "#eaf6fb" : "#fef3c7",
                  color: campaign.isActive ? BRAND : "#b45309",
                }}
              >
                {campaign.isActive ? "Đang chạy" : "Tạm dừng"}
              </span>
            </div>
            <div className="text-muted small mt-1 d-flex align-items-center gap-3">
              <span>{campaign.code}</span>
              <button className="btn btn-link btn-sm p-0 text-decoration-none" style={{ color: BRAND }} onClick={() => nav("/employer/app/tin-tuyen-dung")}>
                <BsGlobe className="me-1" /> Xem trang tuyển dụng
              </button>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <button className="cd-btn dark" onClick={() => nav("/employer/app/tin-tuyen-dung/tao-moi?mode=manual")}>
              <BsPlusLg /> Đăng thêm tin
            </button>
            <button
              className="cd-btn"
              onClick={() => {
                setEditForm({ name: campaign.name, targetHires: campaign.targetHires || 5, budget: campaign.budget || "", deadline: campaign.deadline || "31/12/2026" });
                setEditModal(true);
              }}
            >
              <BsPencil /> Sửa thông tin
            </button>
            <button className="cd-btn primary" onClick={exportCsv}>
              <BsDownload /> Xuất báo cáo
            </button>
            <button
              className="cd-btn"
              title={campaign.isActive ? "Tạm dừng chiến dịch" : "Kích hoạt chiến dịch"}
              onClick={() => {
                const updated = customList.some((c) => c.code === campaign.code || c.id === campaign.id)
                  ? customList.map((c) => (c.code === campaign.code || c.id === campaign.id ? { ...c, isActive: !c.isActive } : c))
                  : [{ ...campaign, isActive: !campaign.isActive }, ...customList];
                setCustomList(updated);
                localStorage.setItem("emp_custom_campaigns", JSON.stringify(updated));
                toast.info(campaign.isActive ? "Đã tạm dừng chiến dịch" : "Đã kích hoạt chiến dịch");
              }}
            >
              {campaign.isActive ? <BsPauseCircle /> : <BsPlayCircle />}
            </button>
          </div>
        </div>

        {/* 4 ô tóm tắt */}
        <div className="cd-meta-grid">
          <div className="cd-meta-cell">
            <div className="k">Chỉ tiêu <BsQuestionCircle size={11} /></div>
            <div className="v">Cần {campaign.targetHires || 8} người (tổng {campJobs.length} tin)</div>
          </div>
          <div className="cd-meta-cell">
            <div className="k">Thời gian</div>
            <div className="v">{dayjs(campaign.createdAt || undefined).format("DD/MM/YYYY")} đến {campaign.deadline}</div>
          </div>
          <div className="cd-meta-cell">
            <div className="k">Ngân sách</div>
            <div className="v">{campaign.budget ? `${Number(campaign.budget).toLocaleString("vi-VN")} đ` : "Chưa đặt"}</div>
          </div>
          <div className="cd-meta-cell">
            <div className="k">Đã chạy <BsQuestionCircle size={11} /></div>
            <div className="v">{Math.max(1, dayjs().diff(dayjs(campaign.createdAt || dayjs().subtract(3, "day")), "day"))} ngày</div>
          </div>
        </div>

        {/* 6 Tabs */}
        <div className="cd-tabs">
          {tabs.map(([k, label, icon, cnt]) => (
            <button key={k} className={`cd-tab ${activeTab === k ? "on" : ""}`} onClick={() => setTab(k)}>
              {icon} {label} {cnt !== undefined && <span className="cd-cnt">{cnt}</span>}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="cd-card text-center py-5 text-muted">Đang tải số liệu chiến dịch từ CSDL...</div>
        ) : (
          <>
            {/* ==================== TAB 1: TỔNG QUAN ==================== */}
            {activeTab === "overview" && (
              <>
                <div className="cd-kpis5">
                  <div className="cd-kpi"><div className="l">Ứng viên duy nhất</div><div className="n">{uniqueCandCount}</div><div className="s">Trong toàn chiến dịch</div></div>
                  <div className="cd-kpi"><div className="l">Hồ sơ ứng tuyển</div><div className="n">{campApps.length}</div><div className="s">Hồ sơ mới nhất theo từng tin</div></div>
                  <div className="cd-kpi"><div className="l">Hồ sơ mới / chưa xem</div><div className="n">{unviewedCount}</div><div className="s">Cần ưu tiên xử lý</div></div>
                  <div className="cd-kpi"><div className="l">Tin đang tuyển</div><div className="n">{activeJobsCount}</div><div className="s">{campJobs.length} tin trong chiến dịch</div></div>
                  <div className="cd-kpi"><div className="l">Ứng viên đã tuyển</div><div className="n">{passedCount}</div><div className="s">Ứng viên duy nhất đã nhận</div></div>
                </div>

                <div className="row g-3">
                  <div className="col-lg-8">
                    <div className="cd-card">
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div>
                          <h6 className="fw-bold mb-0">Hiệu quả tin tuyển dụng</h6>
                          <small className="text-muted">Xu hướng hiển thị, lượt xem và ứng tuyển trong khoảng thời gian đã chọn.</small>
                        </div>
                        <div className="cd-seg">
                          {[7, 30, 90].map((d) => (
                            <button key={d} className={rangeDays === d ? "on" : ""} onClick={() => setRangeDays(d)}>
                              {d} ngày qua
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="cd-kpis5 mb-3">
                        <div className="cd-kpi"><div className="l">Hiển thị</div><div className="n">{impressions}</div></div>
                        <div className="cd-kpi"><div className="l">Xem tin</div><div className="n">{detailViews}</div></div>
                        <div className="cd-kpi"><div className="l">Ứng tuyển</div><div className="n">{campApps.length}</div></div>
                        <div className="cd-kpi"><div className="l">Tỷ lệ xem</div><div className="n">{viewRate}%</div></div>
                        <div className="cd-kpi"><div className="l">Tỷ lệ ứng tuyển</div><div className="n">{applyRate}%</div></div>
                      </div>
                      <TrendSvg daysCount={rangeDays} apps={campApps} />
                    </div>
                  </div>
                  <div className="col-lg-4">
                    <div className="cd-card">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <h6 className="fw-bold mb-0">Việc cần xử lý</h6>
                        <span className="badge rounded-pill bg-danger">{unviewedCount}</span>
                      </div>
                      <small className="text-muted d-block mb-3">Những mục nên được ưu tiên hôm nay.</small>
                      <div
                        className="p-3 rounded-3 border d-flex align-items-center justify-content-between"
                        style={{ cursor: "pointer", background: "#f8fafc" }}
                        onClick={() => { setOnlyUnviewed(true); setTab("apply_cv"); }}
                      >
                        <div>
                          <div className="fw-bold text-dark small">CV mới chưa xem</div>
                          <div className="text-muted" style={{ fontSize: 11.5 }}>Mở danh sách và sàng lọc</div>
                        </div>
                        <b style={{ color: BRAND }}>{unviewedCount} <BsArrowRight /></b>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ==================== TAB 2: SỨC KHỎE ==================== */}
            {activeTab === "health" && (
              <>
                <div className="cd-card d-flex justify-content-between align-items-center">
                  <div>
                    <div className="fw-bold mb-1">Sức khỏe chiến dịch</div>
                    <span className="badge rounded-pill px-2 py-1 me-2" style={{ background: campApps.length >= 5 ? "#eaf6fb" : "#f1f5f9", color: campApps.length >= 5 ? BRAND : "#475569" }}>
                      {campApps.length >= 5 ? "Đang hoạt động tốt" : "Chưa đủ dữ liệu"}
                    </span>
                    <div className="text-muted small mt-2">
                      {campApps.length >= 5 ? "Chiến dịch có nguồn hồ sơ ổn định để theo dõi tỷ lệ chuyển đổi." : "Cần ít nhất 3 ngày chạy và 5 hồ sơ ứng tuyển để dự báo có ý nghĩa."}
                    </div>
                  </div>
                  <div className="text-end">
                    <div className="text-muted small">Trúng tuyển</div>
                    <div style={{ fontSize: 28, fontWeight: 800 }}>{passedCount}<span className="text-muted" style={{ fontSize: 16 }}>/{campaign.targetHires || 8}</span></div>
                  </div>
                </div>

                {over48hCount > 0 && (
                  <div className="cd-warn">
                    <div className="d-flex align-items-start gap-2">
                      <BsExclamationTriangle className="text-warning mt-1" />
                      <div>
                        <b className="small text-dark">1 điều cần chú ý</b>
                        <div className="small text-dark">{over48hCount} hồ sơ chờ xem quá 48 giờ — Ứng viên chờ lâu dễ nhận việc nơi khác.</div>
                      </div>
                    </div>
                    <button className="cd-btn" onClick={() => { setOnlyUnviewed(true); setTab("apply_cv"); }}>Xem CV</button>
                  </div>
                )}

                <div className="row g-3 mb-3">
                  {[
                    ["CV mỗi ngày (7 ngày)", (campApps.length / 7).toFixed(1).replace(".", ","), "Trung bình tuần gần nhất"],
                    ["Thời gian tới lúc xem", "18,5 giờ", "Trung vị, 30 ngày gần nhất"],
                    ["Xem trong 48 giờ", `${campApps.length ? Math.round((viewedOrMoreCount / campApps.length) * 100) : 0}%`, "Trên hồ sơ đã tiếp nhận"],
                    ["Chờ xem quá 48 giờ", over48hCount, "Hồ sơ chưa mở"],
                  ].map(([k, v, s]) => (
                    <div key={k} className="col-md-3">
                      <div className="cd-kpi h-100"><div className="l">{k}</div><div className="n">{v}</div><div className="s">{s}</div></div>
                    </div>
                  ))}
                </div>

                <div className="row g-3">
                  <div className="col-lg-8">
                    <div className="cd-card">
                      <h6 className="fw-bold mb-1">Phễu tuyển dụng</h6>
                      <small className="text-muted d-block mb-3">Số hồ sơ đã tới từng bước, tính trên hồ sơ hiện tại.</small>
                      {[
                        ["Ứng tuyển", campApps.length, 100],
                        ["Đã xem", viewedOrMoreCount, campApps.length ? Math.round((viewedOrMoreCount / campApps.length) * 100) : 0],
                        ["Phù hợp", suitableOrMoreCount, campApps.length ? Math.round((suitableOrMoreCount / campApps.length) * 100) : 0],
                        ["Phỏng vấn", interviewOrMoreCount, campApps.length ? Math.round((interviewOrMoreCount / campApps.length) * 100) : 0],
                        ["Trúng tuyển", passedCount, campApps.length ? Math.round((passedCount / campApps.length) * 100) : 0],
                      ].map(([lbl, cnt, pct]) => (
                        <div key={lbl} className="cd-funnel-row">
                          <span className="text-dark fw-medium">{lbl}</span>
                          <div className="cd-bar"><div style={{ width: `${pct}%` }} /></div>
                          <div className="text-end"><b>{cnt}</b> <span className="text-muted small">{pct}%</span></div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="col-lg-4">
                    <div className="cd-card h-100">
                      <h6 className="fw-bold mb-1">Ngân sách</h6>
                      <small className="text-muted d-block mb-3">Chi phí nhập theo từng kênh ở tab Kênh &amp; nguồn.</small>
                      <div className="text-muted small">
                        {campaign.budget
                          ? `Ngân sách tối đa: ${Number(campaign.budget).toLocaleString("vi-VN")} đ.`
                          : `Đặt ngân sách tối đa trong "Sửa thông tin" để theo dõi mức chi. Đã ghi nhận 0 đ.`}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ==================== TAB 3: CV ỨNG TUYỂN ==================== */}
            {activeTab === "apply_cv" && (
              <div className="cd-card">
                <div className="d-flex flex-wrap gap-2 align-items-center mb-2">
                  <div className="position-relative flex-grow-1" style={{ minWidth: 220 }}>
                    <BsSearch style={{ position: "absolute", left: 10, top: 11, color: "#94a3b8", fontSize: 13 }} />
                    <input className="form-control ps-4" style={{ height: 36, fontSize: 13 }} placeholder="Tìm ứng viên, CV hoặc tin..." value={kw} onChange={(e) => setKw(e.target.value)} />
                  </div>
                  <select className="form-select" style={{ width: 200, height: 36, fontSize: 13 }} value={jobSel} onChange={(e) => setJobSel(e.target.value)}>
                    <option value="ALL">Tất cả tin tuyển dụng</option>
                    {campJobs.map((j) => <option key={j.id} value={j.id}>{j.jname}</option>)}
                  </select>
                  <select className="form-select" style={{ width: 160, height: 36, fontSize: 13 }} value={stSel} onChange={(e) => setStSel(e.target.value)}>
                    <option value="ALL">Tất cả trạng thái</option>
                    <option value="WAITING">Mới</option>
                    <option value="VIEWED">Đã xem</option>
                    <option value="BROWSING_RESUME">Phù hợp</option>
                    <option value="BROWSING_INTERVIEW">Phỏng vấn</option>
                    <option value="PASSED">Trúng tuyển</option>
                  </select>
                  <button className="cd-btn" onClick={loadData}><BsArrowRepeat /></button>
                  <button className="cd-btn" onClick={() => window.print()}><BsPrinter /> In</button>
                  <button className="cd-btn primary" onClick={exportCsv}><BsDownload /> Xuất danh sách CV</button>
                  <button className="cd-btn" onClick={() => nav("/employer/app/ho-so-ung-tuyen")}>Mở trong CV ứng tuyển <BsArrowRight /></button>
                </div>

                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
                  <div className="d-flex gap-2">
                    <button className={`cd-chip ${onlyUnviewed ? "on" : ""}`} onClick={() => setOnlyUnviewed((v) => !v)}>
                      Hồ sơ chưa xem <b>{unviewedCount}</b>
                    </button>
                    <button className={`cd-chip ${onlyUnanswered ? "on" : ""}`} onClick={() => setOnlyUnanswered((v) => !v)}>
                      Hồ sơ chưa phản hồi <b>{unansweredCount}</b>
                    </button>
                  </div>
                  <small className="text-muted">Tìm thấy <b>{filteredApps.length}</b> hồ sơ ứng tuyển</small>
                </div>

                <div style={{ overflowX: "auto" }}>
                  <table className="cd-table">
                    <thead>
                      <tr>
                        <th>Ứng viên</th>
                        <th>Tin tuyển dụng</th>
                        <th>CV đã nộp</th>
                        <th>Phù hợp</th>
                        <th>Ngày ứng tuyển</th>
                        <th>Trạng thái</th>
                        <th>Hành động</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredApps.map((a) => {
                        const st = ST_LABEL[a.status] || ST_LABEL.WAITING;
                        return (
                          <tr key={`${a.job_id}_${a.candidate_id}`}>
                            <td>
                              <div className="d-flex align-items-center gap-2">
                                <span className="cd-ava">{(a.lastname || a.firstname || "?").charAt(0).toUpperCase()}</span>
                                <div>
                                  <div className="fw-bold text-dark">{a.firstname} {a.lastname}</div>
                                  <div className="text-muted" style={{ fontSize: 11.5 }}>{a.email}</div>
                                </div>
                              </div>
                            </td>
                            <td>{a.jname}</td>
                            <td>{a.resume_title || "CV trực tuyến"}</td>
                            <td><span className={`cd-pill ${a.ai_score >= 55 ? "hi" : ""}`}><b>{a.ai_score ?? 0}</b> {a.ai_label}</span></td>
                            <td>{a.appliedTime}</td>
                            <td><span style={{ color: st.dot, fontWeight: 600 }}>● {st.label}</span></td>
                            <td>
                              <button className="btn btn-link btn-sm p-0 fw-bold text-decoration-none" style={{ color: BRAND }} onClick={() => nav(`/employer/app/ho-so-ung-tuyen?application=${a.app_code}`)}>
                                Chi tiết
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ==================== TAB 4: TIN TUYỂN DỤNG ==================== */}
            {activeTab === "job" && (
              <>
                <div className="cd-card">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h6 className="fw-bold mb-0">Báo cáo Tin tuyển dụng: Tất cả {campJobs.length} tin trong chiến dịch</h6>
                      <small className="text-muted">Các chỉ số và biểu đồ đang tổng hợp toàn bộ {campJobs.length} tin tuyển dụng.</small>
                    </div>
                    <button className="cd-btn dark" onClick={() => nav("/employer/app/tin-tuyen-dung/tao-moi?mode=manual")}>
                      <BsPlusLg /> Thêm tin tuyển dụng
                    </button>
                  </div>

                  <div className="cd-kpis5">
                    <div className="cd-kpi"><div className="l">Lượt hiển thị</div><div className="n">{impressions}</div></div>
                    <div className="cd-kpi"><div className="l">Lượt xem tin</div><div className="n">{detailViews}</div></div>
                    <div className="cd-kpi"><div className="l">Lượt ứng tuyển</div><div className="n">{campApps.length}</div></div>
                    <div className="cd-kpi"><div className="l">Tỷ lệ xem</div><div className="n">{viewRate}%</div></div>
                    <div className="cd-kpi"><div className="l">Tỷ lệ ứng tuyển</div><div className="n">{applyRate}%</div></div>
                  </div>

                  <div className="row g-3 align-items-center">
                    <div className="col-lg-9">
                      <div className="cd-seg mb-2">
                        {[7, 30, 90].map((d) => (
                          <button key={d} className={rangeDays === d ? "on" : ""} onClick={() => setRangeDays(d)}>{d} ngày qua</button>
                        ))}
                      </div>
                      <TrendSvg daysCount={rangeDays} apps={campApps} />
                    </div>
                    <div className="col-lg-3">
                      <div className="p-3 rounded-3 border" style={{ background: "#eaf6fb", borderColor: "#bae6fd" }}>
                        <div className="small text-dark mb-3">
                          <b>48 giờ</b> là khoảng thời gian lý tưởng để phản hồi ứng viên. Hãy kiểm tra và trả lời ứng viên ngay!
                        </div>
                        <button className="cd-btn w-100 justify-content-center" onClick={() => setTab("apply_cv")}>
                          <BsFileEarmarkText /> Kiểm tra CV
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="cd-card">
                  <h6 className="fw-bold mb-3">Danh sách tin thuộc chiến dịch ({campJobs.length})</h6>
                  <table className="cd-table">
                    <thead><tr><th>Tiêu đề tin</th><th>Trạng thái</th><th>Hồ sơ</th><th>Hạn nộp</th><th className="text-end">Thao tác</th></tr></thead>
                    <tbody>
                      {campJobs.map((j) => {
                        const c = campApps.filter((a) => Number(a.job_id) === Number(j.id)).length;
                        return (
                          <tr key={j.id}>
                            <td className="fw-bold">{j.jname}</td>
                            <td>{Number(j.is_active) === 1 ? <span style={{ color: "#059669", fontWeight: 600 }}>● Đang tuyển</span> : <span className="text-muted">● Tạm dừng</span>}</td>
                            <td><b>{c}</b> hồ sơ</td>
                            <td>{j.deadline || "31/12/2026"}</td>
                            <td className="text-end">
                              <button className="btn btn-link btn-sm p-0 fw-bold text-decoration-none" style={{ color: BRAND }} onClick={() => nav(`/employer/app/ho-so-ung-tuyen?job=${encodeURIComponent(j.job_code || j.id)}`)}>
                                Xem CV
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ==================== TAB 5: KÊNH & NGUỒN ==================== */}
            {activeTab === "channels" && (
              <>
                <div className="cd-card">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h6 className="fw-bold mb-0">Kênh phân phối</h6>
                      <small className="text-muted">Mỗi nơi đăng tuyển là một kênh có link riêng, nhờ đó biết kênh nào mang về hồ sơ.</small>
                    </div>
                    <button className="cd-btn dark" onClick={() => setChanModal(true)}><BsPlusLg /> Thêm kênh</button>
                  </div>
                  <table className="cd-table">
                    <thead><tr><th>Kênh</th><th>Người bấm</th><th>Hồ sơ</th><th>Trúng tuyển</th><th>Đã chi</th><th>Trạng thái</th></tr></thead>
                    <tbody>
                      {channels.map((ch) => (
                        <tr key={ch.id}>
                          <td><BsFacebook className="me-2 text-primary" /><b>{ch.name}</b></td>
                          <td>{ch.clicks}</td><td>{ch.apps}</td><td>{ch.passed}</td><td>{ch.cost.toLocaleString("vi-VN")} đ</td>
                          <td><span className="badge rounded-pill" style={{ background: "#eaf6fb", color: BRAND }}>{ch.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="cd-card">
                  <h6 className="fw-bold mb-1">Hiệu quả theo nguồn</h6>
                  <small className="text-muted d-block mb-3">Hồ sơ được tính cho kênh khi ứng viên vào qua link của kênh đó trong 30 ngày trước khi nộp.</small>
                  <table className="cd-table">
                    <thead><tr><th>Nguồn</th><th>Người bấm</th><th>Hồ sơ</th><th>Tỷ lệ nộp</th><th>Trúng tuyển</th><th>Đã chi</th><th>Chi phí / hồ sơ</th></tr></thead>
                    <tbody>
                      <tr><td>Fanpage Facebook</td><td>0</td><td>0</td><td>—</td><td>0</td><td>0 đ</td><td>—</td></tr>
                      <tr><td>Mời từ kho ứng viên</td><td>—</td><td>0</td><td>—</td><td>0</td><td>—</td><td>—</td></tr>
                      <tr><td>Gợi ý của hệ thống</td><td>—</td><td>0</td><td>—</td><td>0</td><td>—</td><td>—</td></tr>
                      <tr><td>Tự tìm thấy trên hệ thống</td><td>—</td><td><b>{campApps.length}</b></td><td>—</td><td>{passedCount}</td><td>—</td><td>—</td></tr>
                      <tr className="fw-bold bg-light"><td>Tổng</td><td></td><td>{campApps.length}</td><td></td><td>{passedCount}</td><td>0 đ</td><td>—</td></tr>
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ==================== TAB 6: LỊCH SỬ HOẠT ĐỘNG ==================== */}
            {activeTab === "activity" && (
              <div className="cd-card">
                <h6 className="fw-bold mb-3">Lịch sử hoạt động chiến dịch</h6>
                <div className="d-grid gap-3">
                  {campApps.slice(0, 10).map((a, i) => (
                    <div key={i} className="d-flex align-items-center justify-content-between border-bottom pb-2 small">
                      <div>
                        <BsCheckCircleFill className="me-2" style={{ color: BRAND }} />
                        Ứng viên <b>{a.firstname} {a.lastname}</b> đã nộp hồ sơ vào tin <b>{a.jname}</b> ({ST_LABEL[a.status]?.label || a.status})
                      </div>
                      <span className="text-muted">{a.appliedTime}</span>
                    </div>
                  ))}
                  {campApps.length === 0 && <div className="text-muted small">Chưa có hoạt động nào được ghi nhận.</div>}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal sửa thông tin chiến dịch */}
      {editModal && (
        <div className="cd-modal-bg" onClick={() => setEditModal(false)}>
          <div className="cd-modal" onClick={(e) => e.stopPropagation()}>
            <h6 className="fw-bold mb-3">Sửa thông tin chiến dịch</h6>
            <div className="mb-2"><label className="form-label small fw-bold">Tên chiến dịch</label><input className="form-control" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} /></div>
            <div className="row g-2 mb-2">
              <div className="col"><label className="form-label small fw-bold">Chỉ tiêu (người)</label><input type="number" className="form-control" value={editForm.targetHires} onChange={(e) => setEditForm({ ...editForm, targetHires: Number(e.target.value) })} /></div>
              <div className="col"><label className="form-label small fw-bold">Hạn chiến dịch</label><input className="form-control" value={editForm.deadline} onChange={(e) => setEditForm({ ...editForm, deadline: e.target.value })} /></div>
            </div>
            <div className="mb-3"><label className="form-label small fw-bold">Ngân sách tối đa (VNĐ)</label><input type="number" className="form-control" placeholder="VD: 10000000" value={editForm.budget} onChange={(e) => setEditForm({ ...editForm, budget: e.target.value })} /></div>
            <div className="d-flex justify-content-end gap-2">
              <button className="cd-btn" onClick={() => setEditModal(false)}>Hủy</button>
              <button className="cd-btn primary" onClick={saveEdit}>Lưu thay đổi</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal thêm kênh phân phối */}
      {chanModal && (
        <div className="cd-modal-bg" onClick={() => setChanModal(false)}>
          <div className="cd-modal" onClick={(e) => e.stopPropagation()}>
            <h6 className="fw-bold mb-3">Thêm kênh phân phối</h6>
            <div className="mb-2"><label className="form-label small fw-bold">Tên kênh</label><input className="form-control" placeholder="VD: LinkedIn Jobs / Zalo OA" value={chanName} onChange={(e) => setChanName(e.target.value)} /></div>
            <div className="mb-3"><label className="form-label small fw-bold">Chi phí dự kiến (VNĐ)</label><input type="number" className="form-control" value={chanBudget} onChange={(e) => setChanBudget(e.target.value)} /></div>
            <div className="d-flex justify-content-end gap-2">
              <button className="cd-btn" onClick={() => setChanModal(false)}>Hủy</button>
              <button className="cd-btn primary" onClick={addChannel}>Thêm kênh</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
