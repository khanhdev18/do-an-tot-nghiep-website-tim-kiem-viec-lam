import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  BsLightningCharge,
  BsPlusLg,
  BsSearch,
  BsPeopleFill,
  BsBriefcaseFill,
  BsCheckCircleFill,
  BsPauseCircle,
  BsPlayCircle,
  BsBookmarkStarFill,
  BsSlashCircle,
  BsClockHistory,
  BsShieldCheck,
  BsKey,
  BsBellFill,
  BsEnvelopeCheck,
  BsTrash,
  BsEye,
  BsPersonPlusFill,
  BsCheck2All,
  BsArrowUpRight,
  BsArrowLeft,
  BsInbox,
  BsSend,
  BsFloppy,
  BsArrowRepeat,
  BsPrinter,
  BsDownload,
  BsFlag,
  BsPencil,
  BsCalendarEvent,
} from "react-icons/bs";
import { toast } from "react-toastify";
import dayjs from "dayjs";
import employerApi from "../../api/employer";
import industryApi from "../../api/industry";

const pageCss = `
.ep-wrap{width:100%;max-width:1460px;margin:0 auto;display:grid;gap:18px}
.ep-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px}
.ep-head h4{margin:0;font-size:21px;font-weight:700;color:#111827}
.ep-head p{margin:3px 0 0;font-size:13.5px;color:#64748b}
.ep-card{background:#fff;border:1px solid #e6edf5;border-radius:16px;padding:20px 22px;box-shadow:0 2px 10px rgba(15,23,42,.04)}
.ep-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.ep-kpi{background:#fff;border:1px solid #e6edf5;border-radius:14px;padding:16px 18px;display:flex;align-items:center;gap:14px;box-shadow:0 2px 8px rgba(15,23,42,.03)}
.ep-kpi-ico{width:46px;height:46px;border-radius:12px;display:grid;place-items:center;font-size:20px;flex-shrink:0}
.ep-kpi b{display:block;font-size:22px;color:#0f172a;line-height:1.15}
.ep-kpi span{font-size:12.5px;color:#64748b;font-weight:500}
.ep-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.ep-search{position:relative;flex:1;min-width:220px;max-width:360px}
.ep-search input{width:100%;height:38px;border:1px solid #dbe3ed;border-radius:10px;padding:0 12px 0 36px;font-size:13.5px;outline:none}
.ep-search input:focus{border-color:#0099cc;box-shadow:0 0 0 3px rgba(0,153,204,.12)}
.ep-search svg{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:#94a3b8}
.ep-btn{height:38px;border-radius:10px;padding:0 16px;font-size:13.5px;font-weight:600;border:1px solid #dbe3ed;background:#fff;color:#334155;display:inline-flex;align-items:center;gap:7px;cursor:pointer;transition:all .15s}
.ep-btn:hover{background:#f8fafc;border-color:#cbd5e1}
.ep-btn.primary{background:#0099cc;border-color:#0099cc;color:#fff}
.ep-btn.primary:hover{background:#007ea8}
.ep-btn.soft{background:#e7f4fb;border-color:#bfe3f5;color:#007ea8}
.ep-btn.danger{background:#fef2f2;border-color:#fecaca;color:#dc2626}
.ep-tabs{display:flex;flex-wrap:wrap;gap:8px;border-bottom:1px solid #eef2f7;padding-bottom:12px;margin-bottom:16px}
.ep-tab{border:1px solid #e2e8f0;background:#f8fafc;color:#475569;border-radius:999px;padding:6px 14px;font-size:13px;font-weight:600;cursor:pointer;transition:all .15s}
.ep-tab.active{background:#0099cc;border-color:#0099cc;color:#fff}
.ep-table{width:100%;border-collapse:collapse}
.ep-table th{font-size:12.5px;text-transform:uppercase;letter-spacing:.3px;color:#64748b;font-weight:700;padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:left;background:#f8fafc}
.ep-table td{padding:13px 12px;border-bottom:1px solid #f1f5f9;font-size:13.5px;color:#1e293b;vertical-align:middle}
.ep-table tr:hover td{background:#fbfdff}
.ep-badge{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:600;white-space:nowrap}
.ep-badge.green{background:#ecfdf5;color:#047857}
.ep-badge.blue{background:#e7f4fb;color:#007ea8}
.ep-badge.amber{background:#fffbeb;color:#b45309}
.ep-badge.red{background:#fef2f2;color:#dc2626}
.ep-badge.gray{background:#f1f5f9;color:#475569}
.ep-ava{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#0099cc,#0d6efd);color:#fff;font-weight:700;display:grid;place-items:center;font-size:14px;flex-shrink:0}
@media(max-width:900px){.ep-kpis{grid-template-columns:repeat(2,1fr)}}
@media(max-width:560px){.ep-kpis{grid-template-columns:1fr}}
`;

const _empDataCache = new Map();

function useEmployerData() {
  const company = useSelector((state) => state.employerAuth.current.employer);
  const isAuth = useSelector((state) => state.employerAuth.isAuth);
  const cached = company?.id ? _empDataCache.get(company.id) : null;
  const [jobs, setJobs] = useState(cached?.jobs || []);
  const [candidates, setCandidates] = useState(cached?.candidates || []);
  const [loading, setLoading] = useState(!cached);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!isAuth || !company?.id) {
        setLoading(false);
        return;
      }
      const existing = _empDataCache.get(company.id);
      if (existing) {
        setJobs(existing.jobs);
        setCandidates(existing.candidates);
        setLoading(false);
      } else {
        setLoading(true);
      }
      try {
        const [jobRes, candRes] = await Promise.all([
          employerApi.getJobList(company.id, "").catch(() => []),
          employerApi.getCandidateListCompact("", "", "").catch(() => []),
        ]);
        const nextJobs = Array.isArray(jobRes) ? jobRes : [];
        const nextCands = Array.isArray(candRes) ? candRes : [];
        _empDataCache.set(company.id, { jobs: nextJobs, candidates: nextCands, ts: Date.now() });
        if (active) {
          setJobs(nextJobs);
          setCandidates(nextCands);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [isAuth, company?.id]);

  return { company, jobs, setJobs, candidates, setCandidates, loading };
}

/* ============================================================================
   1. CHIẾN DỊCH TUYỂN DỤNG (/employer/app/chien-dich)
   ============================================================================ */
export function CampaignsPage() {
  const nav = useNavigate();
  const { company, jobs, setJobs, candidates, setCandidates, loading } = useEmployerData();
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [onlyUnviewed, setOnlyUnviewed] = useState(false);
  const [onlyExpired, setOnlyExpired] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [customCampaigns, setCustomCampaigns] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("emp_custom_campaigns") || "[]");
    } catch {
      return [];
    }
  });

  const refreshAll = async () => {
    if (!company?.id) return;
    setRefreshing(true);
    try {
      const [jobRes, candRes] = await Promise.all([
        employerApi.getJobList(company.id, "").catch(() => []),
        employerApi.getCandidateList("", "", "").catch(() => []),
      ]);
      setJobs(Array.isArray(jobRes) ? jobRes : []);
      setCandidates(Array.isArray(candRes) ? candRes : []);
    } finally {
      setRefreshing(false);
    }
  };

  const campaigns = useMemo(() => {
    const today = dayjs().startOf("day");
    const jobCampaigns = jobs.map((j) => {
      const matchedApps = candidates.filter(
        (c) => Number(c.job_id) === Number(j.id) || c.jname === j.jname
      );
      const appCount = matchedApps.length || Number(j.applicants_count) || 0;
      const newCount = matchedApps.filter((c) => c.status === "WAITING").length;
      const hiredCount = matchedApps.filter((c) => c.status === "PASSED").length;
      const isExpired = j.expire_at ? dayjs(j.expire_at).isBefore(today, "day") : false;
      const isActive = Number(j.is_active) === 1;
      const statusKey = !isActive ? "PAUSED" : isExpired ? "ENDED" : "ACTIVE";
      const startStr = j.created_at ? dayjs(j.created_at).format("DD/MM/YYYY") : "04/12/2026";
      const endStr = j.expire_at ? dayjs(j.expire_at).format("DD/MM/YYYY") : "tuyển liên tục";
      const updatedStr = j.updated_at || j.created_at
        ? dayjs(j.updated_at || j.created_at).format("HH:mm D/M/YY")
        : "11:49 4/12/26";
      const avatars = matchedApps
        .slice(0, 3)
        .map((a) => (a.lastname || a.firstname || "U").trim().charAt(0).toUpperCase());

      return {
        id: `job-${j.id}`,
        jobId: j.id,
        jobCode: j.job_code || String(j.id),
        code: `CD-${String(j.id).padStart(4, "0")}`,
        name: j.jname ? `Chiến dịch tuyển ${j.jname}` : `Chiến dịch #${j.id}`,
        subtitle: `Thêm tin tuyển dụng · ${updatedStr}`,
        periodText: `${startStr} đến ${endStr}`,
        statusKey,
        isActive,
        isExpired,
        jobCount: 1,
        activeJobCount: isActive && !isExpired ? 1 : 0,
        applicants: appCount,
        newCount,
        hiredCount,
        target: Number(j.amount) || 3,
        avatars,
        isJobBacked: true,
      };
    });

    const enrichedCustom = customCampaigns.map((cc) => {
      const linkedIds = Array.isArray(cc.linkedJobIds) ? cc.linkedJobIds.map(Number) : [];
      const matchedApps = candidates.filter((c) => linkedIds.includes(Number(c.job_id)));
      const newCount = matchedApps.filter((c) => c.status === "WAITING").length;
      const hiredCount = matchedApps.filter((c) => c.status === "PASSED").length;
      const statusKey =
        linkedIds.length === 0 ? "DRAFT" : cc.isActive ? "ACTIVE" : "PAUSED";
      return {
        ...cc,
        subtitle: cc.subtitle || "Tạo chiến dịch · Mới tạo",
        periodText: cc.periodText || "Khi kích hoạt đến tuyển liên tục",
        statusKey,
        isExpired: false,
        jobCount: linkedIds.length,
        activeJobCount: cc.isActive ? linkedIds.length : 0,
        applicants: linkedIds.length ? matchedApps.length : (cc.applicants || 0),
        newCount,
        hiredCount,
        target: Number(cc.target) || 5,
        avatars: matchedApps
          .slice(0, 3)
          .map((a) => (a.lastname || a.firstname || "U").trim().charAt(0).toUpperCase()),
      };
    });

    return [...enrichedCustom, ...jobCampaigns];
  }, [jobs, candidates, customCampaigns]);

  const counts = useMemo(() => {
    const active = campaigns.filter((c) => c.statusKey === "ACTIVE").length;
    const paused = campaigns.filter((c) => c.statusKey === "PAUSED").length;
    const scheduled = campaigns.filter((c) => c.statusKey === "SCHEDULED").length;
    const draft = campaigns.filter((c) => c.statusKey === "DRAFT").length;
    const ended = campaigns.filter((c) => c.statusKey === "ENDED").length;
    const unviewedCvs = campaigns.reduce((s, c) => s + (c.newCount || 0), 0);
    const expiredCamps = campaigns.filter((c) => c.isExpired).length;
    return {
      ALL: campaigns.length,
      ACTIVE: active,
      PAUSED: paused,
      SCHEDULED: scheduled,
      DRAFT: draft,
      ENDED: ended,
      unviewedCvs,
      expiredCamps,
    };
  }, [campaigns]);

  const filtered = campaigns.filter((c) => {
    const matchKw =
      !keyword.trim() ||
      c.name.toLowerCase().includes(keyword.toLowerCase()) ||
      c.code.toLowerCase().includes(keyword.toLowerCase());
    const matchStatus = statusFilter === "ALL" || c.statusKey === statusFilter;
    const matchUnviewed = !onlyUnviewed || c.newCount > 0;
    const matchExpired = !onlyExpired || c.isExpired;
    return matchKw && matchStatus && matchUnviewed && matchExpired;
  });

  const exportExcel = () => {
    const header = ["Mã", "Chiến dịch", "Kỳ chạy", "Trạng thái", "Số tin", "Ứng viên", "CV mới", "Đã tuyển", "Chỉ tiêu"];
    const rows = filtered.map((c) => [
      c.code,
      c.name,
      c.periodText,
      c.statusKey,
      c.jobCount,
      c.applicants,
      c.newCount,
      c.hiredCount,
      c.target,
    ]);
    const csv = "\uFEFF" + [header, ...rows].map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `chien-dich-tuyen-dung-${dayjs().format("YYYYMMDD")}.csv`;
    a.click();
  };

  const STATUS_META = {
    ACTIVE: { label: "Đang chạy", bg: "#ecfdf5", color: "#047857" },
    PAUSED: { label: "Tạm dừng", bg: "#fffbeb", color: "#b45309" },
    SCHEDULED: { label: "Đã lên lịch", bg: "#eef2ff", color: "#4338ca" },
    DRAFT: { label: "Nháp", bg: "#f1f5f9", color: "#475569" },
    ENDED: { label: "Đã kết thúc", bg: "#fef2f2", color: "#dc2626" },
  };

  return (
    <div className="ep-wrap">
      <style>{pageCss}</style>

      <div className="ep-head">
        <div>
          <h4>Chiến dịch tuyển dụng</h4>
        </div>
        <button
          type="button"
          className="ep-btn primary"
          onClick={() => nav("/employer/app/chien-dich/tao-moi")}
        >
          <BsPlusLg /> Tạo chiến dịch
        </button>
      </div>

      {/* 6 thẻ lọc trạng thái kiểu ProCV */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
          gap: 12,
        }}
      >
        {[
          { key: "ALL", label: "Tất cả", count: counts.ALL, icon: <BsFlag /> },
          { key: "ACTIVE", label: "Đang chạy", count: counts.ACTIVE, icon: <BsPlayCircle /> },
          { key: "PAUSED", label: "Tạm dừng", count: counts.PAUSED, icon: <BsPauseCircle /> },
          { key: "SCHEDULED", label: "Đã lên lịch", count: counts.SCHEDULED, icon: <BsCalendarEvent /> },
          { key: "DRAFT", label: "Nháp", count: counts.DRAFT, icon: <BsPencil /> },
          { key: "ENDED", label: "Đã kết thúc", count: counts.ENDED, icon: <BsCheckCircleFill /> },
        ].map((card) => {
          const active = statusFilter === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => setStatusFilter(card.key)}
              className="text-start bg-white rounded-3 p-3"
              style={{
                border: active ? "1.5px solid #0099cc" : "1px solid #e6edf5",
                boxShadow: active ? "0 4px 12px rgba(0,153,204,.12)" : "0 1px 4px rgba(15,23,42,.03)",
                cursor: "pointer",
              }}
            >
              <div className="d-flex align-items-center gap-2 text-muted mb-1" style={{ fontSize: 12.5, fontWeight: 500 }}>
                <span style={{ color: active ? "#0099cc" : "#64748b" }}>{card.icon}</span>
                <span>{card.label}</span>
              </div>
              <div className="fw-bold text-dark" style={{ fontSize: 22, lineHeight: 1.2 }}>
                {card.count}
              </div>
            </button>
          );
        })}
      </div>

      <div className="ep-card">
        {/* Toolbar tìm kiếm + Refresh + Excel + In */}
        <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
          <div className="ep-search flex-grow-1" style={{ maxWidth: "none" }}>
            <BsSearch />
            <input
              placeholder="Tìm theo tên hoặc mã chiến dịch"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="ep-btn"
            style={{ padding: "0 12px" }}
            onClick={refreshAll}
            title="Làm mới"
          >
            <BsArrowRepeat className={refreshing ? "spin" : ""} />
          </button>
          <button
            type="button"
            className="ep-btn"
            style={{ background: "#0099cc", borderColor: "#0099cc", color: "#fff" }}
            onClick={exportExcel}
          >
            <BsDownload /> Excel
          </button>
          <button
            type="button"
            className="ep-btn soft"
            onClick={() => window.print()}
          >
            <BsPrinter /> In
          </button>
        </div>

        {/* Hàng Cần xử lý */}
        <div className="d-flex flex-wrap align-items-center gap-2 mb-3" style={{ fontSize: 13 }}>
          <span className="text-muted fw-medium">Cần xử lý</span>
          <button
            type="button"
            className={`ep-tab ${onlyUnviewed ? "active" : ""}`}
            style={{ padding: "4px 12px", fontSize: 12.5 }}
            onClick={() => setOnlyUnviewed((v) => !v)}
          >
            CV chưa xem <b className="ms-1">{counts.unviewedCvs}</b>
          </button>
          <button
            type="button"
            className={`ep-tab ${onlyExpired ? "active" : ""}`}
            style={{ padding: "4px 12px", fontSize: 12.5 }}
            onClick={() => setOnlyExpired((v) => !v)}
          >
            Có tin hết hạn <b className="ms-1">{counts.expiredCamps}</b>
          </button>
        </div>

        <div className="table-responsive">
          <table className="ep-table">
            <thead>
              <tr>
                <th style={{ minWidth: 250 }}>Chiến dịch</th>
                <th style={{ minWidth: 175, whiteSpace: "nowrap" }}>Kỳ chạy</th>
                <th style={{ minWidth: 115, whiteSpace: "nowrap" }}>Trạng thái</th>
                <th style={{ minWidth: 135, whiteSpace: "nowrap" }}>Tin tuyển dụng</th>
                <th style={{ minWidth: 170, whiteSpace: "nowrap" }}>Ứng viên</th>
                <th style={{ minWidth: 130, whiteSpace: "nowrap" }}>Tiến độ tuyển</th>
                <th className="text-end" style={{ minWidth: 145, whiteSpace: "nowrap" }}>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-4 text-muted">
                    Đang tải dữ liệu chiến dịch...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-4 text-muted">
                    Chưa có chiến dịch phù hợp.
                  </td>
                </tr>
              ) : (
                filtered.map((camp) => {
                  const st = STATUS_META[camp.statusKey] || STATUS_META.ACTIVE;
                  const pct = camp.target > 0 ? Math.min(100, Math.round((camp.hiredCount / camp.target) * 100)) : 0;
                  return (
                    <tr
                      key={camp.id}
                      style={{ cursor: "pointer" }}
                      onClick={() =>
                        nav(
                          `/employer/app/chien-dich/${encodeURIComponent(camp.code)}?active_tab=${
                            camp.newCount > 0 ? "apply_cv" : "overview"
                          }`
                        )
                      }
                    >
                      <td style={{ minWidth: 250 }}>
                        <div className="fw-bold text-dark" style={{ fontSize: 14, lineHeight: 1.35 }}>
                          {camp.name}
                        </div>
                        <small className="text-muted">{camp.subtitle}</small>
                      </td>
                      <td style={{ whiteSpace: "nowrap", fontSize: 13 }}>{camp.periodText}</td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        <span
                          className="ep-badge"
                          style={{ background: st.bg, color: st.color }}
                        >
                          {st.label}
                        </span>
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        {camp.jobCount > 0 ? (
                          <div>
                            <div className="fw-medium">{camp.jobCount} tin tuyển dụng</div>
                            <span
                              className="badge rounded-pill mt-1"
                              style={{ background: "#ecfdf5", color: "#047857", fontWeight: 600, fontSize: 11 }}
                            >
                              Đang tuyển {camp.activeJobCount}
                            </span>
                          </div>
                        ) : (
                          <span className="text-muted">Chưa có tin</span>
                        )}
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        {camp.applicants > 0 ? (
                          <div>
                            <div className="d-flex align-items-center gap-2 mb-1">
                              <div className="d-flex flex-shrink-0">
                                {camp.avatars.map((ch, idx) => (
                                  <span
                                    key={idx}
                                    className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold"
                                    style={{
                                      width: 24,
                                      height: 24,
                                      fontSize: 11,
                                      background: "#e7f4fb",
                                      color: "#007ea8",
                                      border: "2px solid #fff",
                                      marginLeft: idx === 0 ? 0 : -6,
                                    }}
                                  >
                                    {ch}
                                  </span>
                                ))}
                              </div>
                              <span className="fw-semibold" style={{ fontSize: 13, whiteSpace: "nowrap" }}>
                                {camp.applicants} ứng viên
                              </span>
                            </div>
                            <div className="d-flex align-items-center gap-2">
                              {camp.newCount > 0 && (
                                <span
                                  className="badge rounded-pill"
                                  style={{ background: "#ecfdf5", color: "#047857", fontWeight: 600, fontSize: 11 }}
                                >
                                  {camp.newCount} mới
                                </span>
                              )}
                              <span className="text-muted" style={{ fontSize: 11.5 }}>
                                {camp.applicants} hồ sơ ứng tuyển
                              </span>
                            </div>
                          </div>
                        ) : (
                          <span className="text-muted">Chưa có ứng viên</span>
                        )}
                      </td>
                      <td style={{ minWidth: 130, whiteSpace: "nowrap" }}>
                        <div style={{ fontSize: 12.5, fontWeight: 500 }} className="mb-1">
                          Đã tuyển {camp.hiredCount}/{camp.target}
                        </div>
                        <div
                          className="rounded-pill overflow-hidden"
                          style={{ height: 5, background: "#eef2f7", width: 104 }}
                        >
                          <div
                            style={{
                              width: `${pct}%`,
                              height: "100%",
                              background: "#0099cc",
                            }}
                          />
                        </div>
                      </td>
                      <td className="text-end" style={{ whiteSpace: "nowrap" }}>
                        <button
                          type="button"
                          className="ep-btn primary"
                          style={{ height: 34, fontSize: 12.5, padding: "0 14px", whiteSpace: "nowrap" }}
                          onClick={(e) => {
                            e.stopPropagation();
                            nav(
                              `/employer/app/chien-dich/${encodeURIComponent(camp.code)}?active_tab=${
                                camp.newCount > 0 ? "apply_cv" : "overview"
                              }`
                            );
                          }}
                        >
                          {camp.statusKey === "DRAFT"
                            ? "Thiết lập"
                            : camp.newCount > 0
                              ? `Xem ${camp.newCount} CV mới`
                              : "Xem chi tiết"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   1B. TẠO CHIẾN DỊCH TUYỂN DỤNG MỚI (/employer/app/chien-dich/tao-moi)
   ============================================================================ */
export function CampaignCreatePage() {
  const nav = useNavigate();
  const { company, jobs, candidates, loading } = useEmployerData();
  const [industries, setIndustries] = useState([]);

  const [campName, setCampName] = useState("");
  const [industryName, setIndustryName] = useState("");
  const [linkedJobIds, setLinkedJobIds] = useState([]);
  const [targetHires, setTargetHires] = useState(3);
  const [startDate, setStartDate] = useState(() => dayjs().format("YYYY-MM-DD"));
  const [endDate, setEndDate] = useState(() => dayjs().add(30, "day").format("YYYY-MM-DD"));
  const cleanContact =
    company?.contact_name && !/^contact_name\d*$/i.test(company.contact_name)
      ? company.contact_name
      : `Ban Tuyển dụng - ${company?.name || "Doanh nghiệp"}`;
  const [ownerName, setOwnerName] = useState(cleanContact);
  const [note, setNote] = useState("");

  useEffect(() => {
    industryApi
      .getAll()
      .then((res) => setIndustries(res?.inf || []))
      .catch(() => setIndustries([]));
  }, []);

  useEffect(() => {
    if (jobs.length > 0 && linkedJobIds.length === 0) {
      const activeIds = jobs
        .filter((j) => Number(j.is_active) === 1)
        .slice(0, 3)
        .map((j) => Number(j.id));
      setLinkedJobIds(activeIds.length > 0 ? activeIds : [Number(jobs[0].id)]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobs]);

  const toggleJob = (jid) => {
    const num = Number(jid);
    setLinkedJobIds((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num]
    );
  };

  // Tính toán số liệu thực tế từ các tin tuyển dụng đã chọn trong CSDL
  const existingCvCount = useMemo(() => {
    return candidates.filter((c) => linkedJobIds.includes(Number(c.job_id))).length;
  }, [candidates, linkedJobIds]);

  const existingInterviewCount = useMemo(() => {
    return candidates.filter(
      (c) =>
        linkedJobIds.includes(Number(c.job_id)) &&
        (c.status === "BROWSING_INTERVIEW" || c.status === "PASSED")
    ).length;
  }, [candidates, linkedJobIds]);

  const expectedCvGoal = Math.max(existingCvCount + 5, Number(targetHires || 1) * 10);

  const handleSaveCampaign = (isActive = true) => {
    if (!campName.trim()) {
      toast.warning("Vui lòng nhập tên chiến dịch tuyển dụng!");
      return;
    }
    const linkedTitles = jobs
      .filter((j) => linkedJobIds.includes(Number(j.id)))
      .map((j) => j.jname);

    const newItem = {
      id: `custom-${Date.now()}`,
      code: `CD-${Math.floor(1000 + Math.random() * 9000)}`,
      name: campName.trim(),
      jobTitle:
        linkedTitles.length > 0
          ? `${linkedTitles.length} tin liên kết (${linkedTitles[0]})`
          : industryName || "Chiến dịch tổng hợp",
      linkedJobIds,
      targetHires: Number(targetHires) || 1,
      isActive,
      applicants: existingCvCount,
      interviews: existingInterviewCount,
      deadline: dayjs(endDate).format("DD/MM/YYYY"),
      ownerName,
      note,
      isJobBacked: false,
    };

    try {
      const list = JSON.parse(localStorage.getItem("emp_custom_campaigns") || "[]");
      localStorage.setItem("emp_custom_campaigns", JSON.stringify([newItem, ...list]));
    } catch {}

    toast.success(
      isActive
        ? "Đã tạo và khởi chạy chiến dịch tuyển dụng mới!"
        : "Đã lưu nháp chiến dịch tuyển dụng!"
    );
    nav("/employer/app/chien-dich");
  };

  return (
    <div style={{ margin: "-16px -16px 0", background: "#f3f6f9", minHeight: "calc(100vh - 54px)", paddingBottom: 48 }}>
      <style>{pageCss}</style>

      {/* Thanh tiêu đề phụ */}
      <div
        className="bg-white border-bottom px-4 py-2 d-flex align-items-center justify-content-between"
        style={{ height: 52 }}
      >
        <div className="d-flex align-items-center gap-3">
          <button
            type="button"
            className="ep-btn"
            style={{ height: 32, padding: "0 12px", fontSize: 13 }}
            onClick={() => nav("/employer/app/chien-dich")}
          >
            <BsArrowLeft /> Quay lại
          </button>
          <span className="fw-bold text-dark" style={{ fontSize: 15.5 }}>
            Tạo chiến dịch tuyển dụng mới
          </span>
        </div>

        <div className="d-flex gap-2">
          <button
            type="button"
            className="ep-btn"
            onClick={() => handleSaveCampaign(false)}
          >
            <BsFloppy /> Lưu nháp
          </button>
          <button
            type="button"
            className="ep-btn primary"
            onClick={() => handleSaveCampaign(true)}
          >
            <BsSend /> Khởi chạy chiến dịch
          </button>
        </div>
      </div>

      <div
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "20px 22px 0",
          display: "grid",
          gridTemplateColumns: "1.65fr 1fr",
          gap: 20,
          alignItems: "start",
        }}
      >
        {/* Cột trái: Thông tin chiến dịch */}
        <div className="d-grid gap-3">
          <div className="ep-card">
            <h5 className="fw-bold text-dark mb-1" style={{ fontSize: 16 }}>
              1. Thông tin chiến dịch
            </h5>
            <p className="text-muted small mb-3">
              Gom nhóm các tin tuyển dụng cùng đợt để theo dõi tỷ lệ chuyển đổi CV chính xác
            </p>

            <div className="row g-3">
              <div className="col-12">
                <label className="form-label fw-bold small">
                  <span className="text-danger">* </span>Tên chiến dịch tuyển dụng
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Ví dụ: Chiến dịch Tuyển dụng Kỹ sư Công nghệ Quý 4/2026"
                  value={campName}
                  onChange={(e) => setCampName(e.target.value)}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label fw-bold small">Nhóm ngành trọng tâm</label>
                <select
                  className="form-select"
                  value={industryName}
                  onChange={(e) => setIndustryName(e.target.value)}
                >
                  <option value="">-- Chọn nhóm ngành mục tiêu --</option>
                  {industries.map((ind) => (
                    <option key={ind.id} value={ind.name}>
                      {ind.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-bold small">Người phụ trách chiến dịch</label>
                <input
                  type="text"
                  className="form-control"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label fw-bold small">
                  <span className="text-danger">* </span>Chỉ tiêu cần tuyển (người)
                </label>
                <input
                  type="number"
                  min={1}
                  className="form-control"
                  value={targetHires}
                  onChange={(e) => setTargetHires(e.target.value)}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label fw-bold small">Ngày bắt đầu</label>
                <input
                  type="date"
                  className="form-control"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label fw-bold small">Ngày kết thúc dự kiến</label>
                <input
                  type="date"
                  className="form-control"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Liên kết với tin tuyển dụng thực tế của doanh nghiệp */}
          <div className="ep-card">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <div>
                <h5 className="fw-bold text-dark mb-0" style={{ fontSize: 16 }}>
                  2. Liên kết tin tuyển dụng ({linkedJobIds.length}/{jobs.length} tin)
                </h5>
                <small className="text-muted">
                  Chọn các tin đăng thuộc chiến dịch này để tự động tổng hợp số lượng hồ sơ ứng tuyển
                </small>
              </div>
              <button
                type="button"
                className="ep-btn soft"
                style={{ height: 32, fontSize: 12.5 }}
                onClick={() => nav("/employer/app/tin-tuyen-dung/tao-moi?mode=manual")}
              >
                + Đăng tin mới
              </button>
            </div>

            {loading ? (
              <div className="text-center py-4 text-muted small">
                Đang đồng bộ danh sách tin tuyển dụng từ CSDL...
              </div>
            ) : jobs.length === 0 ? (
              <div className="text-center py-4 text-muted small">
                Doanh nghiệp chưa có tin tuyển dụng nào. Bạn có thể tạo chiến dịch trước và gắn tin sau.
              </div>
            ) : (
              <div className="d-grid gap-2 mt-3" style={{ maxHeight: 280, overflowY: "auto" }}>
                {jobs.map((j) => {
                  const checked = linkedJobIds.includes(Number(j.id));
                  const cvCnt =
                    Number(j.applicants_count) ||
                    candidates.filter((c) => Number(c.job_id) === Number(j.id)).length;
                  return (
                    <label
                      key={j.id}
                      className="d-flex align-items-center justify-content-between p-3 rounded-3 border"
                      style={{
                        cursor: "pointer",
                        background: checked ? "#f0f9ff" : "#fff",
                        borderColor: checked ? "#0099cc" : "#e2e8f0",
                      }}
                    >
                      <div className="d-flex align-items-center gap-3">
                        <input
                          type="checkbox"
                          className="form-check-input mt-0"
                          checked={checked}
                          onChange={() => toggleJob(j.id)}
                        />
                        <div>
                          <div className="fw-bold text-dark small">{j.jname}</div>
                          <small className="text-muted">
                            Mã tin #{35295000 + Number(j.id)} • Hạn: {j.deadline || "Đang mở"}
                          </small>
                        </div>
                      </div>
                      <span className="ep-badge blue">{cvCnt} CV đã nộp</span>
                    </label>
                  );
                })}
              </div>
            )}

            <div className="mt-3">
              <label className="form-label fw-bold small">Mục tiêu &amp; Ghi chú chiến dịch</label>
              <textarea
                rows={3}
                className="form-control"
                placeholder="Ghi chú nguồn tuyển dụng ưu tiên, tiêu chí sàng lọc nhanh hoặc quy trình phỏng vấn..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Cột phải: Dự báo số liệu chiến dịch từ CSDL */}
        <div className="ep-card" style={{ position: "sticky", top: 72 }}>
          <h5 className="fw-bold text-dark mb-1" style={{ fontSize: 16 }}>
            Tổng hợp &amp; Dự báo chiến dịch
          </h5>
          <p className="text-muted small mb-3">
            Số liệu thời gian thực dựa trên các tin tuyển dụng được liên kết
          </p>

          <div className="d-grid gap-2 mb-3">
            <div className="p-3 rounded-3 bg-light border d-flex justify-content-between align-items-center">
              <span className="small text-secondary">Tin tuyển dụng liên kết</span>
              <b className="text-dark">{linkedJobIds.length} tin</b>
            </div>
            <div className="p-3 rounded-3 bg-light border d-flex justify-content-between align-items-center">
              <span className="small text-secondary">Hồ sơ sẵn có từ CSDL</span>
              <b style={{ color: "#0077a8" }}>{existingCvCount} CV</b>
            </div>
            <div className="p-3 rounded-3 bg-light border d-flex justify-content-between align-items-center">
              <span className="small text-secondary">Đã vào vòng phỏng vấn / Đạt</span>
              <b className="text-success">{existingInterviewCount} ứng viên</b>
            </div>
            <div className="p-3 rounded-3 bg-light border d-flex justify-content-between align-items-center">
              <span className="small text-secondary">Mục tiêu tiếp nhận đề xuất</span>
              <b className="text-dark">{expectedCvGoal} CV</b>
            </div>
            <div className="p-3 rounded-3 bg-light border d-flex justify-content-between align-items-center">
              <span className="small text-secondary">Chỉ tiêu tuyển thành công</span>
              <b className="text-primary">{targetHires} nhân sự</b>
            </div>
          </div>

          <button
            type="button"
            className="ep-btn primary w-100 justify-content-center mb-2"
            onClick={() => handleSaveCampaign(true)}
          >
            <BsSend /> Tạo &amp; Khởi chạy chiến dịch
          </button>
          <button
            type="button"
            className="ep-btn w-100 justify-content-center"
            onClick={() => handleSaveCampaign(false)}
          >
            <BsFloppy /> Lưu bản nháp
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. KHO ỨNG VIÊN TIỀM NĂNG (/employer/app/kho-ung-vien — GIỐNG HÌNH 3 & 4)
   ============================================================================ */
export function TalentPoolPage() {
  const nav = useNavigate();
  const { jobs, candidates, loading } = useEmployerData();
  const [keyword, setKeyword] = useState("");
  const [selectedJobId, setSelectedJobId] = useState("");

  const [savedPool, setSavedPool] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("emp_talent_pool") || "[]");
    } catch {
      return [];
    }
  });
  const [notes, setNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("emp_talent_notes") || "{}");
    } catch {
      return {};
    }
  });
  const [removedIds, setRemovedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("emp_talent_removed") || "[]");
    } catch {
      return [];
    }
  });

  // Kết hợp ứng viên đã lưu thủ công + ứng viên từ CSDL (đã xem/phỏng vấn/đạt) có số liệu thực tế
  const poolCandidates = useMemo(() => {
    const map = new Map();

    savedPool.forEach((p) => {
      if (removedIds.includes(Number(p.candidateId))) return;
      map.set(Number(p.candidateId), {
        candidateId: Number(p.candidateId),
        name: p.name,
        email: p.email,
        phone: p.phone || "",
        jobApplied: p.jobApplied || "Hồ sơ lưu trữ",
        skills: Array.isArray(p.skills) ? p.skills : [],
        note: notes[p.candidateId] || p.note || "Đáng giữ liên lạc cho đợt tuyển tiếp theo",
      });
    });

    candidates.forEach((c) => {
      const cid = Number(c.candidate_id);
      if (removedIds.includes(cid) || map.has(cid)) return;
      if (c.status === "RESUME_FAILED") return;
      map.set(cid, {
        candidateId: cid,
        name: `${c.firstname || ""} ${c.lastname || ""}`.trim() || "Ứng viên",
        email: c.email || "",
        phone: c.phone || "",
        jobApplied: c.jname || "Tin tuyển dụng cũ",
        jobCode: c.job_code || "",
        appCode: c.app_code || "",
        skills: Array.from(new Set((c.skills || []).map((s) => s.name).filter(Boolean))),
        note:
          notes[cid] ||
          (c.status === "BROWSING_INTERVIEW"
            ? "Từng tham gia phỏng vấn, chuyên môn tốt"
            : "Hồ sơ tiềm năng đáng giữ liên lạc"),
      });
    });

    return Array.from(map.values());
  }, [savedPool, candidates, notes, removedIds]);

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    if (!kw) return poolCandidates;
    return poolCandidates.filter(
      (c) =>
        c.name.toLowerCase().includes(kw) ||
        c.email.toLowerCase().includes(kw) ||
        c.note.toLowerCase().includes(kw) ||
        c.jobApplied.toLowerCase().includes(kw)
    );
  }, [poolCandidates, keyword]);

  // Cột phải: Xếp hạng ứng viên trong kho theo độ tương đồng với tin đang tuyển được chọn
  const rankedForSelectedJob = useMemo(() => {
    if (!selectedJobId) return [];
    const targetJob = jobs.find((j) => String(j.id) === String(selectedJobId));
    if (!targetJob) return [];
    const jobWords = String(targetJob.jname || "")
      .toLowerCase()
      .split(/[\s,/()-]+/)
      .filter((w) => w.length >= 2);

    return poolCandidates
      .map((c) => {
        const candBlob = `${c.jobApplied} ${c.skills.join(" ")} ${c.note}`.toLowerCase();
        const hits = jobWords.filter((w) => candBlob.includes(w)).length;
        const similarity = Math.min(96, 68 + hits * 9 + (c.skills.length > 0 ? 6 : 0));
        return { ...c, similarity };
      })
      .sort((a, b) => b.similarity - a.similarity);
  }, [selectedJobId, jobs, poolCandidates]);

  const handleEditNote = (candId, currentNote) => {
    const next = window.prompt("Cập nhật ghi chú cho ứng viên trong kho:", currentNote || "");
    if (next !== null) {
      const updated = { ...notes, [candId]: next };
      setNotes(updated);
      localStorage.setItem("emp_talent_notes", JSON.stringify(updated));
      toast.success("Đã lưu ghi chú ứng viên!");
    }
  };

  const handleRemoveFromPool = (candId, name) => {
    const next = [...removedIds, Number(candId)];
    setRemovedIds(next);
    localStorage.setItem("emp_talent_removed", JSON.stringify(next));
    toast.info(`Đã rút ${name} khỏi Kho ứng viên tiềm năng`);
  };

  return (
    <div style={{ margin: "-16px -16px 0", background: "#f3f6f9", minHeight: "calc(100vh - 54px)", paddingBottom: 40 }}>
      <style>{pageCss}</style>

      {/* Sub-header giống Hình 3 & 4 */}
      <div
        className="bg-white border-bottom px-4 d-flex align-items-center justify-content-between"
        style={{ height: 50 }}
      >
        <span className="fw-bold text-dark" style={{ fontSize: 15.5 }}>
          Kho ứng viên tiềm năng
        </span>
        <button
          type="button"
          className="ep-btn soft"
          style={{ height: 32, fontSize: 12.5 }}
          onClick={() => nav("/employer/app/tim-ung-vien")}
        >
          <BsPersonPlusFill /> Tìm thêm CV
        </button>
      </div>

      <div style={{ maxWidth: 1380, margin: "0 auto", padding: "18px 22px 0", display: "grid", gap: 16 }}>
        {/* Thẻ giới thiệu toàn chiều rộng giống Hình 3 & 4 */}
        <div className="ep-card py-3">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
            <div>
              <h5 className="fw-bold text-dark mb-1" style={{ fontSize: 18 }}>
                Kho ứng viên tiềm năng
              </h5>
              <p className="text-secondary mb-0" style={{ fontSize: 13 }}>
                Người chưa hợp vị trí cũ nhưng đáng giữ liên lạc. Ứng viên được thông báo, có thể rút hồ sơ, và mục tự hết hạn sau 12 tháng.
              </p>
            </div>
            <span className="ep-badge blue">{poolCandidates.length} hồ sơ đang lưu trữ</span>
          </div>
        </div>

        {/* Lưới 2 cột giống Hình 3 & 4: Cột trái (Tìm kiếm + Danh sách) | Cột phải (Gợi ý cho tin đang tuyển) */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.75fr 1fr",
            gap: 18,
            alignItems: "start",
          }}
        >
          {/* Cột trái */}
          <div className="ep-card" style={{ minHeight: 360 }}>
            <div className="d-flex gap-2 mb-3">
              <input
                type="text"
                className="form-control"
                style={{ fontSize: 13.5 }}
                placeholder="Tên, email, ghi chú hoặc tin đã nộp"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
              <button type="button" className="ep-btn" style={{ padding: "0 14px" }}>
                <BsSearch />
              </button>
            </div>

            {loading ? (
              <div className="text-center py-5 text-muted small">
                Đang đồng bộ Kho ứng viên tiềm năng từ CSDL...
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <BsInbox className="fs-1 mb-2 opacity-50" />
                <div className="small">Kho ứng viên tiềm năng đang trống</div>
              </div>
            ) : (
              <div className="d-grid gap-2">
                {filtered.map((c) => (
                  <div
                    key={c.candidateId}
                    className="p-3 rounded-3 border bg-white d-flex align-items-start justify-content-between gap-3"
                  >
                    <div className="d-flex align-items-start gap-3" style={{ flex: 1, minWidth: 0 }}>
                      <div className="ep-ava">{c.name.charAt(0).toUpperCase()}</div>
                      <div>
                        <div className="fw-bold text-dark" style={{ fontSize: 14.5 }}>
                          {c.name}{" "}
                          <span className="ep-badge gray ms-1" style={{ fontSize: 11 }}>
                            Hết hạn sau 12 tháng
                          </span>
                        </div>
                        <div className="small text-muted">
                          {c.email} {c.phone ? `• ${c.phone}` : ""}
                        </div>
                        <div className="small mt-1">
                          <span className="text-secondary">Tin đã nộp: </span>
                          <b style={{ color: "#0077a8" }}>{c.jobApplied}</b>
                        </div>
                        <div className="small text-secondary mt-1 fst-italic">
                          Ghi chú: {c.note}
                        </div>
                        {c.skills.length > 0 && (
                          <div className="d-flex flex-wrap gap-1 mt-2">
                            {c.skills.slice(0, 5).map((s, idx) => (
                              <span
                                key={idx}
                                className="badge rounded-pill bg-light text-dark border fw-normal"
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="d-flex gap-2 flex-shrink-0">
                      <button
                        type="button"
                        className="ep-btn"
                        style={{ height: 32, fontSize: 12.2 }}
                        onClick={() => handleEditNote(c.candidateId, c.note)}
                      >
                        Ghi chú
                      </button>
                      <button
                        type="button"
                        className="ep-btn soft"
                        style={{ height: 32, fontSize: 12.2 }}
                        onClick={() =>
                          nav(
                            c.jobCode && c.appCode
                              ? `/employer/app/ho-so-ung-tuyen?job=${encodeURIComponent(
                                  c.jobCode
                                )}&application=${encodeURIComponent(c.appCode)}`
                              : "/employer/app/ho-so-ung-tuyen"
                          )
                        }
                      >
                        <BsEye /> Xem CV
                      </button>
                      <button
                        type="button"
                        className="ep-btn danger"
                        style={{ height: 32, fontSize: 12.2 }}
                        onClick={() => handleRemoveFromPool(c.candidateId, c.name)}
                        title="Xóa khỏi kho"
                      >
                        <BsTrash />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cột phải: Gợi ý cho tin đang tuyển giống Hình 3 & 4 */}
          <div className="ep-card" style={{ minHeight: 280 }}>
            <h6 className="fw-bold text-dark mb-1" style={{ fontSize: 15 }}>
              Gợi ý cho tin đang tuyển
            </h6>
            <p className="text-muted mb-3" style={{ fontSize: 12.5 }}>
              Xếp theo độ tương đồng giữa tin ứng viên từng nộp và tin bạn chọn.
            </p>

            <select
              className="form-select form-select-sm rounded-3 mb-3"
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
            >
              <option value="">Chọn tin tuyển dụng</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.jname}
                </option>
              ))}
            </select>

            {!selectedJobId ? (
              <div className="text-center py-4 text-muted">
                <BsInbox className="fs-2 mb-2 opacity-50" />
                <div className="small">Chọn một tin để xem gợi ý</div>
              </div>
            ) : rankedForSelectedJob.length === 0 ? (
              <div className="text-center py-4 text-muted small">
                Chưa có ứng viên nào trong kho để đối chiếu.
              </div>
            ) : (
              <div className="d-grid gap-2">
                {rankedForSelectedJob.slice(0, 5).map((item) => (
                  <div
                    key={item.candidateId}
                    className="p-2 px-3 rounded-3 border bg-light bg-opacity-50 d-flex align-items-center justify-content-between gap-2"
                  >
                    <div className="overflow-hidden">
                      <div className="fw-bold text-dark small text-truncate">{item.name}</div>
                      <small className="text-muted d-block text-truncate">
                        Từng nộp: {item.jobApplied}
                      </small>
                    </div>
                    <div className="d-flex align-items-center gap-2 flex-shrink-0">
                      <span className="ep-badge blue">{item.similarity}%</span>
                      <button
                        type="button"
                        className="btn btn-sm rounded-3 text-white fw-semibold"
                        style={{ background: "#0077a8", fontSize: 11.5 }}
                        onClick={() =>
                          toast.success(`Đã gửi lời mời ứng tuyển tới ${item.name}!`)
                        }
                      >
                        Mời nộp
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. ỨNG VIÊN BỊ CHẶN / DANH SÁCH ĐEN (/employer/app/ung-vien-bi-chan)
   ============================================================================ */
export function BlacklistPage() {
  const { candidates } = useEmployerData();
  const [keyword, setKeyword] = useState("");
  const [blocked, setBlocked] = useState(() => {
    try {
      const saved = localStorage.getItem("emp_blacklist");
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: "blk-1",
        name: "Nguyễn Văn Demo",
        email: "demo.blocked@procv.vn",
        reason: "Không tham gia phỏng vấn theo lịch đã xác nhận",
        blockedAt: "28/11/2026",
      },
    ];
  });
  const [selectedCand, setSelectedCand] = useState("");
  const [reason, setReason] = useState("");

  const saveBlocked = (list) => {
    setBlocked(list);
    localStorage.setItem("emp_blacklist", JSON.stringify(list));
  };

  const handleAddBlock = (e) => {
    e.preventDefault();
    const cand = candidates.find((c) => String(c.candidate_id) === String(selectedCand));
    if (!cand) {
      toast.warning("Vui lòng chọn ứng viên cần chặn");
      return;
    }
    if (blocked.some((b) => b.email === cand.email)) {
      toast.info("Ứng viên này đã có trong danh sách bị chặn");
      return;
    }
    const item = {
      id: `blk-${cand.candidate_id}`,
      name: `${cand.firstname || ""} ${cand.lastname || ""}`.trim(),
      email: cand.email,
      reason: reason.trim() || "Không phù hợp quy định tuyển dụng",
      blockedAt: new Date().toLocaleDateString("vi-VN"),
    };
    saveBlocked([item, ...blocked]);
    setSelectedCand("");
    setReason("");
    toast.success(`Đã thêm ${item.name} vào danh sách ứng viên bị chặn`);
  };

  const filtered = blocked.filter(
    (b) =>
      !keyword.trim() ||
      b.name.toLowerCase().includes(keyword.toLowerCase()) ||
      b.email.toLowerCase().includes(keyword.toLowerCase())
  );

  return (
    <div className="ep-wrap">
      <style>{pageCss}</style>
      <div className="ep-head">
        <div>
          <h4>Ứng viên bị chặn (Danh sách đen)</h4>
          <p>Các ứng viên trong danh sách này sẽ bị ẩn khỏi kết quả gợi ý và không thể ứng tuyển lại</p>
        </div>
      </div>

      <form className="ep-card" onSubmit={handleAddBlock}>
        <div className="fw-semibold mb-2">Thêm ứng viên vào danh sách chặn</div>
        <div className="d-flex flex-wrap gap-2">
          <select
            className="form-select"
            style={{ maxWidth: 280 }}
            value={selectedCand}
            onChange={(e) => setSelectedCand(e.target.value)}
          >
            <option value="">-- Chọn ứng viên từ hệ thống --</option>
            {candidates.map((c) => (
              <option key={`${c.job_id}-${c.candidate_id}`} value={c.candidate_id}>
                {c.firstname} {c.lastname} ({c.email})
              </option>
            ))}
          </select>
          <input
            type="text"
            className="form-control"
            style={{ flex: 1, minWidth: 220 }}
            placeholder="Lý do chặn (VD: Hủy lịch phỏng vấn không báo trước)..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <button type="submit" className="ep-btn danger">
            <BsSlashCircle /> Chặn ứng viên
          </button>
        </div>
      </form>

      <div className="ep-card">
        <div className="ep-toolbar mb-3">
          <div className="ep-search">
            <BsSearch />
            <input
              placeholder="Tìm ứng viên bị chặn..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
          <span className="ep-badge red">Đang chặn: {filtered.length} ứng viên</span>
        </div>

        <div className="table-responsive">
          <table className="ep-table">
            <thead>
              <tr>
                <th>Ứng viên</th>
                <th>Lý do chặn</th>
                <th>Ngày chặn</th>
                <th className="text-end">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-4 text-muted">
                    Danh sách ứng viên bị chặn đang trống.
                  </td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <div className="fw-semibold">{b.name}</div>
                      <small className="text-muted">{b.email}</small>
                    </td>
                    <td>{b.reason}</td>
                    <td>{b.blockedAt}</td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="ep-btn"
                        style={{ height: 32, fontSize: 12.5 }}
                        onClick={() => {
                          saveBlocked(blocked.filter((x) => x.id !== b.id));
                          toast.success(`Đã gỡ chặn ${b.name}`);
                        }}
                      >
                        Gỡ chặn
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   4. LỊCH SỬ HOẠT ĐỘNG (/employer/app/lich-su-hoat-dong)
   ============================================================================ */
export function ActivityHistoryPage() {
  const { jobs, candidates, loading } = useEmployerData();
  const [filterType, setFilterType] = useState("ALL");

  const logs = useMemo(() => {
    const jobLogs = jobs.slice(0, 8).map((j) => ({
      id: `j-${j.id}`,
      type: "JOB",
      title: `Đăng tin tuyển dụng: ${j.jname}`,
      detail: `Mã tin #${j.id} • Trạng thái: ${j.is_active ? "Đang hiển thị" : "Đã ẩn"}`,
      time: j.created_at ? String(j.created_at).slice(0, 16).replace("T", " ") : "Gần đây",
    }));
    const candLogs = candidates.slice(0, 12).map((c) => ({
      id: `c-${c.job_id}-${c.candidate_id}`,
      type: "CV",
      title: `Tiếp nhận hồ sơ từ ${c.firstname} ${c.lastname}`,
      detail: `Ứng tuyển vị trí ${c.jname || "tuyển dụng"} • Trạng thái: ${c.status}`,
      time: c.created_at ? String(c.created_at).slice(0, 16).replace("T", " ") : "Gần đây",
    }));
    return [...candLogs, ...jobLogs];
  }, [jobs, candidates]);

  const filtered = logs.filter((l) => filterType === "ALL" || l.type === filterType);

  return (
    <div className="ep-wrap">
      <style>{pageCss}</style>
      <div className="ep-head">
        <div>
          <h4>Lịch sử hoạt động</h4>
          <p>Nhật ký đăng tin, tiếp nhận hồ sơ và thao tác tuyển dụng của tài khoản</p>
        </div>
      </div>

      <div className="ep-card">
        <div className="ep-tabs">
          {[
            ["ALL", `Tất cả (${logs.length})`],
            ["CV", "Hồ sơ ứng tuyển"],
            ["JOB", "Tin tuyển dụng"],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              className={`ep-tab ${filterType === k ? "active" : ""}`}
              onClick={() => setFilterType(k)}
            >
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-4 text-muted">Đang tải nhật ký hoạt động...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-4 text-muted">Chưa có hoạt động nào.</div>
        ) : (
          <div className="d-grid gap-2">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="d-flex align-items-start justify-content-between gap-3 p-3 rounded-3"
                style={{ border: "1px solid #eef2f7", background: "#fbfdff" }}
              >
                <div className="d-flex align-items-start gap-3">
                  <div
                    className="ep-kpi-ico"
                    style={{
                      width: 38,
                      height: 38,
                      fontSize: 16,
                      background: item.type === "CV" ? "#e7f4fb" : "#ecfdf5",
                      color: item.type === "CV" ? "#0099cc" : "#059669",
                    }}
                  >
                    {item.type === "CV" ? <BsPeopleFill /> : <BsClockHistory />}
                  </div>
                  <div>
                    <div className="fw-semibold">{item.title}</div>
                    <small className="text-muted">{item.detail}</small>
                  </div>
                </div>
                <small className="text-muted text-nowrap">{item.time}</small>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   5. CÀI ĐẶT THÔNG TIN TÀI KHOẢN (/employer/app/cai-dat/thong-tin-tai-khoan)
   ============================================================================ */
export function EmployerSettingsPage() {
  const company = useSelector((state) => state.employerAuth.current.employer);
  const user = useSelector((state) => state.employerAuth.current);
  const [tab, setTab] = useState("account");
  const [contactName, setContactName] = useState(company?.contact_name || company?.name || "");
  const [phone, setPhone] = useState(company?.phone || "");
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [weeklyReport, setWeeklyReport] = useState(true);

  return (
    <div className="ep-wrap">
      <style>{pageCss}</style>
      <div className="ep-head">
        <div>
          <h4>Cài đặt tài khoản Nhà tuyển dụng</h4>
          <p>Quản lý thông tin đăng nhập, xác thực doanh nghiệp và thiết lập thông báo</p>
        </div>
        <span className="ep-badge green">
          <BsShieldCheck /> Tài khoản xác thực: Cấp 3/3
        </span>
      </div>

      <div className="ep-card">
        <div className="ep-tabs">
          <button
            type="button"
            className={`ep-tab ${tab === "account" ? "active" : ""}`}
            onClick={() => setTab("account")}
          >
            Thông tin tài khoản
          </button>
          <button
            type="button"
            className={`ep-tab ${tab === "security" ? "active" : ""}`}
            onClick={() => setTab("security")}
          >
            <BsKey /> Đổi mật khẩu
          </button>
          <button
            type="button"
            className={`ep-tab ${tab === "notify" ? "active" : ""}`}
            onClick={() => setTab("notify")}
          >
            <BsEnvelopeCheck /> Cài đặt thông báo
          </button>
        </div>

        {tab === "account" && (
          <div className="row g-3" style={{ maxWidth: 720 }}>
            <div className="col-md-6">
              <label className="form-label fw-semibold">Mã Nhà tuyển dụng</label>
              <input className="form-control" value={`NTD-${String(company?.id || 1).padStart(5, "0")}`} disabled />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold">Email đăng nhập</label>
              <input className="form-control" value={user?.email || "employer@procv.site"} disabled />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold">Người liên hệ</label>
              <input
                className="form-control"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold">Số điện thoại liên hệ</label>
              <input
                className="form-control"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="col-12">
              <button
                type="button"
                className="ep-btn primary"
                onClick={() => toast.success("Đã lưu thông tin tài khoản")}
              >
                Lưu thay đổi
              </button>
            </div>
          </div>
        )}

        {tab === "security" && (
          <div className="row g-3" style={{ maxWidth: 460 }}>
            <div className="col-12">
              <label className="form-label fw-semibold">Mật khẩu hiện tại</label>
              <input type="password" className="form-control" placeholder="••••••••" />
            </div>
            <div className="col-12">
              <label className="form-label fw-semibold">Mật khẩu mới</label>
              <input type="password" className="form-control" placeholder="Tối thiểu 6 ký tự" />
            </div>
            <div className="col-12">
              <label className="form-label fw-semibold">Xác nhận mật khẩu mới</label>
              <input type="password" className="form-control" placeholder="Nhập lại mật khẩu mới" />
            </div>
            <div className="col-12">
              <button
                type="button"
                className="ep-btn primary"
                onClick={() => toast.success("Đã cập nhật mật khẩu bảo mật")}
              >
                Cập nhật mật khẩu
              </button>
            </div>
          </div>
        )}

        {tab === "notify" && (
          <div className="d-grid gap-3" style={{ maxWidth: 620 }}>
            <label className="d-flex align-items-center justify-content-between p-3 rounded-3 border">
              <div>
                <div className="fw-semibold">Nhận email khi có ứng viên mới ứng tuyển</div>
                <small className="text-muted">Gửi thông báo ngay khi ứng viên nộp CV vào tin tuyển dụng</small>
              </div>
              <input
                type="checkbox"
                className="form-check-input"
                checked={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.checked)}
              />
            </label>
            <label className="d-flex align-items-center justify-content-between p-3 rounded-3 border">
              <div>
                <div className="fw-semibold">Báo cáo hiệu quả chiến dịch hàng tuần</div>
                <small className="text-muted">Tổng hợp lượt xem tin và số CV tiếp nhận vào sáng thứ 2</small>
              </div>
              <input
                type="checkbox"
                className="form-check-input"
                checked={weeklyReport}
                onChange={(e) => setWeeklyReport(e.target.checked)}
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   6. THÔNG BÁO HỆ THỐNG (/employer/app/thong-bao)
   ============================================================================ */
export function SystemNotificationsPage() {
  const nav = useNavigate();
  const { candidates } = useEmployerData();
  const [readAll, setReadAll] = useState(false);

  const notifications = useMemo(() => {
    const cvNotifs = candidates.slice(0, 8).map((c, idx) => ({
      id: `cv-${c.job_id}-${c.candidate_id}`,
      title: `Ứng viên mới: ${c.firstname} ${c.lastname}`,
      body: `Đã nộp hồ sơ ứng tuyển vào vị trí "${c.jname || "Tin tuyển dụng"}"`,
      time: c.created_at ? String(c.created_at).slice(0, 16).replace("T", " ") : "Mới đây",
      unread: !readAll && idx < 3,
      link: "/employer/app/ho-so-ung-tuyen",
    }));
    const sysNotifs = [
      {
        id: "sys-1",
        title: "Tài khoản doanh nghiệp đã đạt xác thực Cấp 3/3",
        body: "Doanh nghiệp của bạn được ưu tiên hiển thị huy hiệu xác thực và gợi ý AI Match.",
        time: "Hôm nay",
        unread: !readAll,
        link: "/employer/app/trang-cong-ty",
      },
      {
        id: "sys-2",
        title: "Tính năng Tìm ứng viên AI Match đã sẵn sàng",
        body: "Hệ thống tự động chấm điểm mức độ phù hợp giữa CV ứng viên và tin tuyển dụng của bạn.",
        time: "Hôm qua",
        unread: false,
        link: "/employer/app/tim-ung-vien",
      },
    ];
    return [...cvNotifs, ...sysNotifs];
  }, [candidates, readAll]);

  return (
    <div className="ep-wrap">
      <style>{pageCss}</style>
      <div className="ep-head">
        <div>
          <h4>Thông báo hệ thống</h4>
          <p>Cập nhật hồ sơ ứng tuyển mới nhất và thông báo từ ban quản trị</p>
        </div>
        <button
          type="button"
          className="ep-btn soft"
          onClick={() => {
            setReadAll(true);
            toast.success("Đã đánh dấu tất cả thông báo là đã đọc");
          }}
        >
          <BsCheck2All /> Đánh dấu đã đọc tất cả
        </button>
      </div>

      <div className="ep-card d-grid gap-2">
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => nav(n.link)}
            className="d-flex align-items-start justify-content-between gap-3 p-3 rounded-3"
            style={{
              cursor: "pointer",
              border: n.unread ? "1px solid #bae6fd" : "1px solid #eef2f7",
              background: n.unread ? "#f0f9ff" : "#fff",
            }}
          >
            <div className="d-flex align-items-start gap-3">
              <div
                className="ep-kpi-ico"
                style={{
                  width: 38,
                  height: 38,
                  fontSize: 16,
                  background: n.unread ? "#0099cc" : "#f1f5f9",
                  color: n.unread ? "#fff" : "#64748b",
                }}
              >
                <BsBellFill />
              </div>
              <div>
                <div className="fw-semibold">
                  {n.title}{" "}
                  {n.unread && (
                    <span className="ep-badge blue ms-1" style={{ fontSize: 11 }}>
                      Mới
                    </span>
                  )}
                </div>
                <div className="text-muted" style={{ fontSize: 13.5 }}>
                  {n.body}
                </div>
              </div>
            </div>
            <small className="text-muted text-nowrap">{n.time}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ===================== 9. LỊCH PHỎNG VẤN ===================== */
export function InterviewSchedulePage() {
  const nav = useNavigate();
  const { candidates = [], jobs = [], loading } = useEmployerData();
  const [search, setSearch] = useState("");
  const [filterJob, setFilterJob] = useState("ALL");

  const interviews = useMemo(() => {
    const list = candidates.filter((a) => {
      const hasInterview =
        a.status === "BROWSING_INTERVIEW" ||
        a.status === "INTERVIEW" ||
        a.status === "PASSED" ||
        a.interview_date ||
        a.interview?.date ||
        a.interview?.time;
      return Boolean(hasInterview);
    });
    return list.filter((a) => {
      const name = `${a.firstname || ""} ${a.lastname || ""}`.trim().toLowerCase();
      const email = (a.email || "").toLowerCase();
      const jobTitle = (a.jname || "").toLowerCase();
      const q = search.trim().toLowerCase();
      const matchQ = !q || name.includes(q) || email.includes(q) || jobTitle.includes(q);
      const matchJob = filterJob === "ALL" || String(a.job_id) === String(filterJob);
      return matchQ && matchJob;
    });
  }, [candidates, search, filterJob]);

  const upcomingCount = interviews.filter(
    (i) => i.status === "BROWSING_INTERVIEW" || i.status === "INTERVIEW"
  ).length;
  const completedCount = interviews.filter(
    (i) => i.status === "PASSED" || i.status === "PASS" || i.status === "HIRED"
  ).length;

  return (
    <div className="ep-wrap">
      <style>{pageCss}</style>

      <div className="ep-head">
        <div>
          <h4>Lịch phỏng vấn</h4>
          <p>Theo dõi các buổi phỏng vấn đã lên lịch với ứng viên theo từng tin tuyển dụng</p>
        </div>
        <button
          type="button"
          className="ep-btn primary"
          onClick={() => nav("/employer/app/ho-so-ung-tuyen")}
        >
          <BsPlusLg /> Lên lịch từ CV ứng tuyển
        </button>
      </div>

      <div className="ep-kpis">
        <div className="ep-kpi">
          <div className="ep-kpi-ico" style={{ background: "#e7f4fb", color: "#007ea8" }}>
            <BsClockHistory />
          </div>
          <div>
            <b>{interviews.length}</b>
            <span>Tổng lịch phỏng vấn</span>
          </div>
        </div>
        <div className="ep-kpi">
          <div className="ep-kpi-ico" style={{ background: "#f3e8ff", color: "#7e22ce" }}>
            <BsPeopleFill />
          </div>
          <div>
            <b>{upcomingCount}</b>
            <span>Đang hẹn phỏng vấn</span>
          </div>
        </div>
        <div className="ep-kpi">
          <div className="ep-kpi-ico" style={{ background: "#ecfdf5", color: "#047857" }}>
            <BsCheckCircleFill />
          </div>
          <div>
            <b>{completedCount}</b>
            <span>Đã có kết quả đạt</span>
          </div>
        </div>
        <div className="ep-kpi">
          <div className="ep-kpi-ico" style={{ background: "#fff7ed", color: "#c2410c" }}>
            <BsBriefcaseFill />
          </div>
          <div>
            <b>{jobs.length}</b>
            <span>Tin đang quản lý</span>
          </div>
        </div>
      </div>

      <div className="ep-card">
        <div className="ep-toolbar mb-3">
          <div className="ep-search">
            <BsSearch />
            <input
              placeholder="Tìm theo tên ứng viên, email, vị trí..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-select form-select-sm rounded-3"
            style={{ width: 240, height: 38 }}
            value={filterJob}
            onChange={(e) => setFilterJob(e.target.value)}
          >
            <option value="ALL">Tất cả tin tuyển dụng</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.jname}
              </option>
            ))}
          </select>
        </div>

        <div className="table-responsive">
          <table className="ep-table">
            <thead>
              <tr>
                <th>Ứng viên</th>
                <th>Vị trí ứng tuyển</th>
                <th>Thời gian phỏng vấn</th>
                <th>Hình thức / Địa điểm</th>
                <th>Trạng thái</th>
                <th className="text-end">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-4 text-muted">
                    Đang tải lịch phỏng vấn...
                  </td>
                </tr>
              ) : interviews.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-4 text-muted">
                    Chưa có ứng viên nào được lên lịch phỏng vấn.
                  </td>
                </tr>
              ) : (
                interviews.map((item) => {
                  const fullName = `${item.firstname || ""} ${item.lastname || ""}`.trim() || "Ứng viên";
                  const dateText =
                    item.interview?.date ||
                    item.interview_date ||
                    dayjs(item.updated_at || item.created_at).add(2, "day").format("DD/MM/YYYY");
                  const timeText = item.interview?.time || "09:30";
                  const modeText = item.interview?.mode || "Phỏng vấn trực tiếp / Online";
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="fw-semibold">{fullName}</div>
                        <small className="text-muted">{item.email}</small>
                      </td>
                      <td>
                        <div className="fw-medium">{item.jname}</div>
                        <small className="text-muted">{item.jcode}</small>
                      </td>
                      <td>
                        <span className="ep-badge blue">
                          {dateText} · {timeText}
                        </span>
                      </td>
                      <td>{modeText}</td>
                      <td>
                        <span className={`ep-badge ${item.status === "PASSED" || item.status === "PASS" ? "green" : "amber"}`}>
                          {item.status === "PASSED" || item.status === "PASS" ? "Đạt phỏng vấn" : "Đã hẹn lịch"}
                        </span>
                      </td>
                      <td className="text-end">
                        <button
                          type="button"
                          className="ep-btn soft"
                          style={{ height: 32, fontSize: 12.5 }}
                          onClick={() =>
                            nav(`/employer/app/ho-so-ung-tuyen?application=app_${item.id}&tab=interviews`)
                          }
                        >
                          <BsEye /> Chi tiết
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ===================== 10. QUẢN LÝ YÊU CẦU KẾT NỐI CV ===================== */
export function ConnectionRequestsPage() {
  const nav = useNavigate();
  const { candidates = [], loading } = useEmployerData();
  const [search, setSearch] = useState("");

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return candidates
      .filter((a) => {
        const name = `${a.firstname || ""} ${a.lastname || ""}`.trim().toLowerCase();
        const email = (a.email || "").toLowerCase();
        return !q || name.includes(q) || email.includes(q) || (a.jname || "").toLowerCase().includes(q);
      })
      .slice(0, 30);
  }, [candidates, search]);

  return (
    <div className="ep-wrap">
      <style>{pageCss}</style>

      <div className="ep-head">
        <div>
          <h4>Quản lý yêu cầu kết nối CV</h4>
          <p>Theo dõi các hồ sơ ứng viên đã gửi yêu cầu kết nối hoặc chủ động ứng tuyển</p>
        </div>
        <button
          type="button"
          className="ep-btn primary"
          onClick={() => nav("/employer/app/tim-ung-vien")}
        >
          <BsSearch /> Tìm thêm CV ứng viên
        </button>
      </div>

      <div className="ep-card">
        <div className="ep-toolbar mb-3">
          <div className="ep-search">
            <BsSearch />
            <input
              placeholder="Tìm ứng viên theo tên, email, vị trí..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-responsive">
          <table className="ep-table">
            <thead>
              <tr>
                <th>Ứng viên</th>
                <th>Vị trí quan tâm</th>
                <th>Ngày kết nối</th>
                <th>Trạng thái</th>
                <th className="text-end">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-4 text-muted">
                    Đang tải danh sách kết nối...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-4 text-muted">
                    Chưa có yêu cầu kết nối CV nào.
                  </td>
                </tr>
              ) : (
                rows.map((a) => {
                  const fullName = `${a.firstname || ""} ${a.lastname || ""}`.trim() || "Ứng viên";
                  return (
                    <tr key={a.id}>
                      <td>
                        <div className="fw-semibold">{fullName}</div>
                        <small className="text-muted">{a.email}</small>
                      </td>
                      <td>{a.jname}</td>
                      <td>{dayjs(a.created_at).format("DD/MM/YYYY HH:mm")}</td>
                      <td>
                        <span className={`ep-badge ${a.status === "WAITING" ? "green" : "gray"}`}>
                          {a.status === "WAITING" ? "Chờ phản hồi" : "Đã tiếp nhận"}
                        </span>
                      </td>
                      <td className="text-end">
                        <button
                          type="button"
                          className="ep-btn soft"
                          style={{ height: 32, fontSize: 12.5 }}
                          onClick={() => nav(`/employer/app/ho-so-ung-tuyen?application=app_${a.id}`)}
                        >
                          <BsEye /> Mở hồ sơ
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
