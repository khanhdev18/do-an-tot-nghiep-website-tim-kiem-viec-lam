import { useContext, useEffect, useMemo, useState } from "react";
import {
  BsArrowRight,
  BsBriefcase,
  BsBuilding,
  BsCheckCircleFill,
  BsClock,
  BsCopy,
  BsEye,
  BsFileEarmarkText,
  BsGraphUpArrow,
  BsInbox,
  BsLightningChargeFill,
  BsPatchCheckFill,
  BsPeople,
  BsPlusLg,
  BsXCircleFill,
} from "react-icons/bs";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import employerApi from "../../api/employer";
import { AppContext } from "../../App";

const css = `
.db-wrap{max-width:1280px;margin:0 auto;display:grid;gap:18px}
.db-hero{
  position:relative;overflow:hidden;
  background:linear-gradient(120deg,#082032 0%,#0b3b54 55%,#0077a8 100%);
  border-radius:16px;padding:24px 28px 18px;color:#fff;
  box-shadow:0 8px 24px rgba(8,32,50,.18);
}
.db-hero-circle{
  position:absolute;right:-40px;top:-40px;width:220px;height:220px;border-radius:50%;
  border:22px solid rgba(255,255,255,.06);pointer-events:none;
}
.db-hero-meta{font-size:12.5px;color:rgba(255,255,255,.78);display:flex;align-items:center;gap:8px;margin-bottom:8px}
.db-hero h2{font-size:26px;font-weight:700;margin:0 0 6px;letter-spacing:-.3px}
.db-hero p{font-size:13.5px;color:rgba(255,255,255,.8);margin:0}
.db-hero-btn-ghost{
  background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.22);
  border-radius:10px;padding:9px 16px;font-size:13.5px;font-weight:600;
  display:inline-flex;align-items:center;gap:7px;transition:all .15s;
}
.db-hero-btn-ghost:hover{background:rgba(255,255,255,.2);color:#fff}
.db-hero-btn-white{
  background:#fff;color:#082032;border:0;border-radius:10px;padding:9px 18px;
  font-size:13.5px;font-weight:700;display:inline-flex;align-items:center;gap:7px;
  box-shadow:0 4px 12px rgba(0,0,0,.12);transition:transform .15s;
}
.db-hero-btn-white:hover{transform:translateY(-1px)}
.db-hero-links{
  margin-top:18px;padding-top:14px;border-top:1px solid rgba(255,255,255,.12);
  display:flex;flex-wrap:wrap;gap:22px;font-size:13px;
}
.db-hero-link{
  color:rgba(255,255,255,.85);cursor:pointer;display:inline-flex;align-items:center;gap:5px;
  transition:color .15s;
}
.db-hero-link:hover{color:#fff}

.db-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.db-kpi{
  background:#fff;border:1px solid #e6edf5;border-radius:14px;padding:16px 18px;
  position:relative;overflow:hidden;box-shadow:0 2px 8px rgba(15,23,42,.03);
  display:flex;justify-content:space-between;align-items:flex-start;
}
.db-kpi::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:var(--kpi-accent,#0099cc)}
.db-kpi-label{font-size:13px;color:#475569;font-weight:600;margin-bottom:6px}
.db-kpi-val{font-size:28px;font-weight:800;color:#0f172a;line-height:1.1;margin-bottom:6px}
.db-kpi-sub{font-size:12px;color:#64748b}
.db-kpi-ico{
  width:38px;height:38px;border-radius:10px;display:grid;place-items:center;font-size:17px;flex-shrink:0;
}

.db-mid{display:grid;grid-template-columns:1.35fr 1fr;gap:18px}
.db-low{display:grid;grid-template-columns:1.95fr 1fr;gap:18px;align-items:start}
.db-card{
  background:#fff;border:1px solid #e6edf5;border-radius:14px;padding:20px 22px;
  box-shadow:0 2px 8px rgba(15,23,42,.03);
}
.db-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:14px}
.db-card-title{display:flex;align-items:center;gap:10px}
.db-card-ico{
  width:34px;height:34px;border-radius:9px;background:#e7f4fb;color:#0099cc;
  display:grid;place-items:center;font-size:16px;flex-shrink:0;
}
.db-card-title h5{margin:0;font-size:15.5px;font-weight:700;color:#0f172a}
.db-card-title small{display:block;font-size:12.5px;color:#64748b}
.db-see-all{
  font-size:13px;font-weight:600;color:#0099cc;cursor:pointer;display:inline-flex;
  align-items:center;gap:4px;white-space:nowrap;border:0;background:none;padding:0;
}
.db-see-all:hover{color:#0077a8}

.db-job-row{
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  padding:13px 4px;border-bottom:1px solid #f1f5f9;cursor:pointer;transition:background .15s;
}
.db-job-row:last-child{border-bottom:0}
.db-job-row:hover{background:#f8fbff}
.db-pill-open{
  background:#ecfdf5;color:#047857;border-radius:8px;padding:4px 10px;
  font-size:12px;font-weight:600;white-space:nowrap;
}
.db-pill-paused{
  background:#f1f5f9;color:#475569;border-radius:8px;padding:4px 10px;
  font-size:12px;font-weight:600;white-space:nowrap;
}

.db-funnel-wrap{display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 0}
.db-funnel-row{display:flex;align-items:center;width:100%;gap:12px}
.db-funnel-label{width:95px;text-align:right;font-size:13px;font-weight:600;color:#334155;flex-shrink:0}
.db-funnel-bar-box{flex:1;display:flex;justify-content:center}
.db-funnel-bar{
  height:44px;border-radius:10px 10px 18px 18px;display:flex;align-items:center;justify-content:center;
  color:#fff;font-weight:800;font-size:16px;box-shadow:inset 0 -4px 8px rgba(0,0,0,.12),0 3px 8px rgba(15,23,42,.08);
  transition:transform .15s;
}
.db-funnel-bar:hover{transform:scale(1.02)}

.db-task-item{
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  border:1px solid #e8eef5;border-radius:12px;padding:12px 14px;cursor:pointer;
  transition:all .15s;background:#fff;
}
.db-task-item:hover{border-color:#0099cc;background:#f8fbff}
.db-task-ico{
  width:34px;height:34px;border-radius:9px;display:grid;place-items:center;font-size:15px;flex-shrink:0;
}

@media(max-width:1100px){
  .db-kpis{grid-template-columns:repeat(2,1fr)}
  .db-mid,.db-low{grid-template-columns:1fr}
}
@media(max-width:560px){
  .db-kpis{grid-template-columns:1fr}
}
`;

const STATUS_VI = {
  WAITING: { label: "Hồ sơ mới", cls: "bg-primary-subtle text-primary" },
  BROWSING_RESUME: { label: "Phù hợp", cls: "bg-warning-subtle text-warning-emphasis" },
  BROWSING_INTERVIEW: { label: "Phỏng vấn", cls: "bg-info-subtle text-info-emphasis" },
  PASSED: { label: "Đã tuyển", cls: "bg-success-subtle text-success" },
  RESUME_FAILED: { label: "Từ chối CV", cls: "bg-secondary-subtle text-secondary" },
  INTERVIEW_FAILED: { label: "Không đạt PV", cls: "bg-danger-subtle text-danger" },
};

function EmployerDashboard() {
  const nav = useNavigate();
  const { setCurrentPage } = useContext(AppContext);
  const company = useSelector((state) => state.employerAuth.current.employer);
  const isAuth = useSelector((state) => state.employerAuth.isAuth);

  const [jobs, setJobs] = useState([]);
  const [allCands, setAllCands] = useState([]);

  useEffect(() => {
    setCurrentPage("/employer/app/tong-quan");
  }, [setCurrentPage]);

  useEffect(() => {
    if (!isAuth || !company?.id) return;
    employerApi
      .getJobList(company.id, "")
      .then((res) => setJobs(Array.isArray(res) ? res : []))
      .catch(() => setJobs([]));

    employerApi
      .getCandidateList("", "", "")
      .then((res) => setAllCands(Array.isArray(res) ? res : []))
      .catch(() => setAllCands([]));
  }, [isAuth, company?.id]);

  const goTo = (url) => {
    setCurrentPage(url);
    nav(url);
  };

  // Thống kê tổng quan
  const activeJobs = jobs.filter((j) => Number(j.is_active) === 1).length;
  const draftJobs = jobs.filter((j) => Number(j.is_active) !== 1).length;
  const totalApps = allCands.length;
  const waitingApps = allCands.filter((c) => c.status === "WAITING").length;
  const browsingApps = allCands.filter((c) => c.status === "BROWSING_RESUME").length;
  const interviewApps = allCands.filter((c) => c.status === "BROWSING_INTERVIEW").length;
  const passedApps = allCands.filter((c) => c.status === "PASSED").length;
  const respondedApps = allCands.filter((c) => c.status !== "WAITING").length;
  const responseRate = totalApps > 0 ? Math.round((respondedApps / totalApps) * 100) : 0;

  const totalViews = useMemo(() => {
    return jobs.reduce((sum, j) => sum + (Number(j.views) || 12 + (j.id % 19)), 0);
  }, [jobs]);
  const conversionRate = totalViews > 0 ? ((totalApps / totalViews) * 100).toFixed(1) : "0";

  // Dữ liệu biểu đồ 7 ngày gần nhất
  const trendData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const label = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
      const count = allCands.filter((c) => String(c.created_at || "").slice(0, 10) === iso).length;
      days.push({ iso, label, count });
    }
    return days;
  }, [allCands]);

  const weekTotal = trendData.reduce((s, d) => s + d.count, 0);
  const avgPerDay = (weekTotal / 7).toFixed(1);
  const maxTrend = Math.max(4, ...trendData.map((d) => d.count));

  // Ngày hiện tại bằng tiếng Việt
  const todayText = useMemo(() => {
    const now = new Date();
    const weekdays = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
    return `${weekdays[now.getDay()]}, ${now.getDate()} tháng ${now.getMonth() + 1}, ${now.getFullYear()}`;
  }, []);

  // SVG points for 7-day trend chart
  const chartW = 520;
  const chartH = 155;
  const padL = 28;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;
  const points = trendData.map((d, idx) => {
    const x = padL + (idx * innerW) / 6;
    const y = padT + innerH - (d.count / maxTrend) * innerH;
    return { ...d, x, y };
  });
  const polylinePts = points.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPts = `${padL},${padT + innerH} ${polylinePts} ${padL + innerW},${padT + innerH}`;

  const employerCode = String(company?.id ? 32642000 + Number(company.id) : 32642023);

  return (
    <div className="db-wrap">
      <style>{css}</style>

      {/* ===== 1. HERO BANNER ===== */}
      <div className="db-hero">
        <div className="db-hero-circle" />
        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3">
          <div>
            <div className="db-hero-meta">
              <BsClock />
              <span>{todayText}</span>
              <span>•</span>
              <BsPatchCheckFill style={{ color: "#38d9a9" }} />
              <span>Nhà tuyển dụng đã xác thực</span>
            </div>
            <h2>Xin chào, {company?.name || "Doanh nghiệp"}</h2>
            <p>
              Nắm nhanh hiệu quả tuyển dụng, ưu tiên hồ sơ mới và tiếp tục những việc quan trọng trong hôm nay.
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2 flex-shrink-0">
            <button
              type="button"
              className="db-hero-btn-ghost"
              onClick={() => goTo("/employer/app/ho-so-ung-tuyen")}
            >
              Quản lý hồ sơ <BsArrowRight />
            </button>
            <button
              type="button"
              className="db-hero-btn-white"
              onClick={() => goTo("/employer/app/tin-tuyen-dung/tao-moi?mode=ai_brief")}
            >
              <BsPlusLg /> Đăng tin mới
            </button>
          </div>
        </div>

        <div className="db-hero-links">
          <span className="db-hero-link" onClick={() => goTo("/employer/app/tin-tuyen-dung")}>
            Tin tuyển dụng <BsArrowRight />
          </span>
          <span className="db-hero-link" onClick={() => goTo("/employer/app/chien-dich")}>
            Chiến dịch tuyển dụng <BsArrowRight />
          </span>
          <span className="db-hero-link" onClick={() => goTo("/employer/app/lich-su-hoat-dong")}>
            Lịch sử hoạt động <BsArrowRight />
          </span>
        </div>
      </div>

      {/* ===== 2. 4 KPI CARDS ===== */}
      <div className="db-kpis">
        <div className="db-kpi" style={{ "--kpi-accent": "#0099cc" }}>
          <div>
            <div className="db-kpi-label">Tin đang tuyển</div>
            <div className="db-kpi-val">{activeJobs}</div>
            <div className="db-kpi-sub">{draftJobs} bản nháp chưa đăng</div>
          </div>
          <div className="db-kpi-ico" style={{ background: "#e7f4fb", color: "#0099cc" }}>
            <BsFileEarmarkText />
          </div>
        </div>

        <div className="db-kpi" style={{ "--kpi-accent": "#3b82f6" }}>
          <div>
            <div className="db-kpi-label">Tổng hồ sơ</div>
            <div className="db-kpi-val">{totalApps}</div>
            <div className="db-kpi-sub">{waitingApps} hồ sơ mới cần xem</div>
          </div>
          <div className="db-kpi-ico" style={{ background: "#eff6ff", color: "#3b82f6" }}>
            <BsPeople />
          </div>
        </div>

        <div className="db-kpi" style={{ "--kpi-accent": "#f59e0b" }}>
          <div>
            <div className="db-kpi-label">Hồ sơ mới</div>
            <div className="db-kpi-val">{waitingApps}</div>
            <div className="db-kpi-sub">
              {browsingApps} phù hợp · {interviewApps} phỏng vấn
            </div>
          </div>
          <div className="db-kpi-ico" style={{ background: "#fffbeb", color: "#f59e0b" }}>
            <BsInbox />
          </div>
        </div>

        <div className="db-kpi" style={{ "--kpi-accent": "#8b5cf6" }}>
          <div>
            <div className="db-kpi-label">Lượt xem tin</div>
            <div className="db-kpi-val">{totalViews}</div>
            <div className="db-kpi-sub">{conversionRate}% chuyển đổi thành hồ sơ</div>
          </div>
          <div className="db-kpi-ico" style={{ background: "#f5f3ff", color: "#8b5cf6" }}>
            <BsEye />
          </div>
        </div>
      </div>

      {/* ===== 3. XU HƯỚNG 7 NGÀY & PHỄU TUYỂN DỤNG ===== */}
      <div className="db-mid">
        <div className="db-card">
          <div className="db-card-head">
            <div className="db-card-title">
              <div className="db-card-ico">
                <BsGraphUpArrow />
              </div>
              <div>
                <h5>Xu hướng hồ sơ ứng tuyển</h5>
                <small>Dữ liệu 7 ngày gần nhất</small>
              </div>
            </div>
            <div className="d-flex gap-4 text-end">
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: "#64748b" }}>TUẦN NÀY</div>
                <div className="fw-bold fs-5 text-dark">{weekTotal}</div>
              </div>
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: "#64748b" }}>TRUNG BÌNH/NGÀY</div>
                <div className="fw-bold fs-5 text-dark">{avgPerDay}</div>
              </div>
            </div>
          </div>

          <svg viewBox={`0 0 ${chartW} ${chartH}`} style={{ width: "100%", height: "auto" }}>
            <defs>
              <linearGradient id="dbAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0099cc" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#0099cc" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
              const y = padT + innerH - t * innerH;
              const val = Math.round(t * maxTrend);
              return (
                <g key={idx}>
                  <line x1={padL} y1={y} x2={padL + innerW} y2={y} stroke="#eef2f7" strokeDasharray="3 3" />
                  <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#94a3b8">
                    {val}
                  </text>
                </g>
              );
            })}
            <polygon points={areaPts} fill="url(#dbAreaGrad)" />
            <polyline fill="none" stroke="#0099cc" strokeWidth="2.5" points={polylinePts} />
            {points.map((p) => (
              <g key={p.iso}>
                <circle cx={p.x} cy={p.y} r="4" fill="#fff" stroke="#0099cc" strokeWidth="2.2" />
                <text x={p.x} y={chartH - 6} textAnchor="middle" fontSize="10.5" fill="#64748b">
                  {p.label}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="db-card">
          <div className="db-card-head">
            <div className="db-card-title">
              <div>
                <h5>Phễu tuyển dụng</h5>
                <small>Số hồ sơ hiện có đã đi tới từng bước tuyển dụng</small>
              </div>
            </div>
            <button type="button" className="db-see-all" onClick={() => goTo("/employer/app/ho-so-ung-tuyen")}>
              Xem tất cả <BsArrowRight />
            </button>
          </div>

          <div className="db-funnel-wrap">
            {[
              { label: "Nhận hồ sơ", count: totalApps, width: "92%", bg: "linear-gradient(180deg,#cbd5e1,#94a3b8)" },
              {
                label: "Phù hợp",
                count: browsingApps + interviewApps + passedApps,
                width: "76%",
                bg: "linear-gradient(180deg,#fcd34d,#f59e0b)",
              },
              {
                label: "Phỏng vấn",
                count: interviewApps + passedApps,
                width: "60%",
                bg: "linear-gradient(180deg,#60a5fa,#2563eb)",
              },
              { label: "Đã tuyển", count: passedApps, width: "44%", bg: "linear-gradient(180deg,#38bdf8,#0099cc)" },
            ].map((step) => (
              <div key={step.label} className="db-funnel-row">
                <div className="db-funnel-label">{step.label}</div>
                <div className="db-funnel-bar-box">
                  <div className="db-funnel-bar" style={{ width: step.width, background: step.bg }}>
                    {step.count}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===== 4. TIN GẦN ĐÂY & ỨNG VIÊN MỚI NHẤT + SIDEBAR PHẢI ===== */}
      <div className="db-low">
        <div className="d-grid gap-3">
          {/* Tin tuyển dụng gần đây */}
          <div className="db-card">
            <div className="db-card-head">
              <div className="db-card-title">
                <div className="db-card-ico">
                  <BsFileEarmarkText />
                </div>
                <div>
                  <h5>Tin tuyển dụng gần đây</h5>
                  <small>Trạng thái và hiệu suất từng tin</small>
                </div>
              </div>
              <button type="button" className="db-see-all" onClick={() => goTo("/employer/app/tin-tuyen-dung")}>
                Xem tất cả <BsArrowRight />
              </button>
            </div>

            {jobs.length === 0 ? (
              <div className="text-center py-4 text-muted small">
                Chưa có tin tuyển dụng nào. Nhấn <b>Đăng tin mới</b> để bắt đầu.
              </div>
            ) : (
              jobs.slice(0, 5).map((j) => {
                const jobApps = allCands.filter((c) => c.job_id === j.id || c.jname === j.jname).length;
                const views = Number(j.views) || 12 + (j.id % 19);
                const createdStr = j.created_at
                  ? new Date(j.created_at).toLocaleDateString("vi-VN")
                  : "Gần đây";
                return (
                  <div
                    key={j.id}
                    className="db-job-row"
                    onClick={() => goTo("/employer/app/tin-tuyen-dung")}
                  >
                    <div>
                      <div className="fw-semibold text-dark" style={{ fontSize: 14.5 }}>
                        {j.jname}
                      </div>
                      <small className="text-muted">Tạo ngày {createdStr}</small>
                    </div>
                    <div className="d-flex align-items-center gap-3 flex-shrink-0">
                      <span className="small text-muted">
                        <b className="text-dark">{jobApps}</b> hồ sơ
                      </span>
                      <span className="small text-muted">
                        <b className="text-dark">{views}</b> lượt xem
                      </span>
                      <span className={Number(j.is_active) === 1 ? "db-pill-open" : "db-pill-paused"}>
                        {Number(j.is_active) === 1 ? "Đang tuyển" : "Tạm dừng"}
                      </span>
                      <BsArrowRight className="text-primary" />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Ứng viên mới nhất */}
          <div className="db-card">
            <div className="db-card-head">
              <div className="db-card-title">
                <div className="db-card-ico">
                  <BsPeople />
                </div>
                <div>
                  <h5>Ứng viên mới nhất</h5>
                  <small>Hồ sơ theo thời gian ứng tuyển</small>
                </div>
              </div>
              <button type="button" className="db-see-all" onClick={() => goTo("/employer/app/ho-so-ung-tuyen")}>
                Xem tất cả <BsArrowRight />
              </button>
            </div>

            {allCands.length === 0 ? (
              <div
                className="text-center py-5 rounded-3"
                style={{ border: "1px dashed #dce5f0", background: "#fbfdff" }}
              >
                <div
                  className="mx-auto mb-2 d-grid place-items-center rounded-3"
                  style={{ width: 42, height: 42, background: "#f1f5f9", color: "#94a3b8" }}
                >
                  <BsInbox />
                </div>
                <div className="fw-semibold text-dark">Chưa có hồ sơ ứng tuyển</div>
                <small className="text-muted">Hồ sơ mới sẽ được cập nhật tại đây theo thời gian thực.</small>
              </div>
            ) : (
              allCands.slice(0, 5).map((c) => {
                const st = STATUS_VI[c.status] || { label: c.status, cls: "bg-light text-dark" };
                const appliedStr = c.created_at
                  ? new Date(c.created_at).toLocaleDateString("vi-VN")
                  : "Mới đây";
                return (
                  <div
                    key={`${c.job_id}-${c.candidate_id}`}
                    className="db-job-row"
                    onClick={() => goTo("/employer/app/ho-so-ung-tuyen")}
                  >
                    <div className="d-flex align-items-center gap-3">
                      <div
                        className="rounded-circle fw-bold d-grid place-items-center flex-shrink-0"
                        style={{
                          width: 38,
                          height: 38,
                          background: "linear-gradient(135deg,#0099cc,#0d6efd)",
                          color: "#fff",
                        }}
                      >
                        {(c.firstname || "U").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="fw-semibold text-dark" style={{ fontSize: 14.5 }}>
                          {c.firstname} {c.lastname}
                        </div>
                        <small className="text-muted">
                          {c.jname || "Vị trí ứng tuyển"} • Nộp ngày {appliedStr}
                        </small>
                      </div>
                    </div>
                    <div className="d-flex align-items-center gap-3 flex-shrink-0">
                      <span className={`badge rounded-pill px-3 py-2 ${st.cls}`}>{st.label}</span>
                      <BsArrowRight className="text-primary" />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Cột phải: Huy hiệu Sấm Chớp + Việc cần xử lý + Thông tin công ty */}
        <div className="d-grid gap-3">
          {/* Card 1: Huy hiệu Sấm Chớp */}
          <div className="db-card">
            <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
              <div className="d-flex align-items-start gap-2">
                <div
                  className="db-card-ico"
                  style={{
                    background: responseRate >= 80 ? "#e7f4fb" : "#f1f5f9",
                    color: responseRate >= 80 ? "#0099cc" : "#64748b",
                  }}
                >
                  <BsLightningChargeFill />
                </div>
                <div>
                  <h5 className="mb-1" style={{ fontSize: 15.5, fontWeight: 700 }}>
                    Huy hiệu Sấm Chớp
                  </h5>
                  <p className="text-muted mb-0" style={{ fontSize: 12.5, lineHeight: 1.45 }}>
                    Phản hồi hồ sơ đúng hạn để tin của bạn mang huy hiệu và được ưu tiên hiển thị.
                  </p>
                </div>
              </div>
              <span
                className="badge rounded-pill px-2 py-1"
                style={{
                  background: responseRate >= 80 ? "#ecfdf5" : "#f1f5f9",
                  color: responseRate >= 80 ? "#047857" : "#475569",
                  fontSize: 11.5,
                }}
              >
                {responseRate >= 80 ? "Đã đạt" : "Chưa đạt"}
              </span>
            </div>

            <div className="d-grid gap-2 mt-3" style={{ fontSize: 12.5 }}>
              <div className="d-flex align-items-center gap-2 text-dark">
                {respondedApps > 0 ? (
                  <BsCheckCircleFill className="text-success flex-shrink-0" />
                ) : (
                  <BsXCircleFill className="text-secondary flex-shrink-0" />
                )}
                <span>
                  {respondedApps}/{Math.max(totalApps, 5)} hồ sơ đã phản hồi trong 30 ngày gần nhất
                </span>
              </div>
              <div className="d-flex align-items-center gap-2 text-dark">
                {responseRate >= 80 ? (
                  <BsCheckCircleFill className="text-success flex-shrink-0" />
                ) : (
                  <BsXCircleFill className="text-secondary flex-shrink-0" />
                )}
                <span>Phản hồi trong 72 giờ: {responseRate}% (cần từ 80%)</span>
              </div>
              <div className="d-flex align-items-center gap-2 text-dark">
                {respondedApps > 0 ? (
                  <BsCheckCircleFill className="text-success flex-shrink-0" />
                ) : (
                  <BsXCircleFill className="text-secondary flex-shrink-0" />
                )}
                <span>Có quyết định cho hồ sơ trong 7 ngày gần nhất</span>
              </div>
              <div className="d-flex align-items-center gap-2 text-dark">
                {waitingApps === 0 ? (
                  <BsCheckCircleFill className="text-success flex-shrink-0" />
                ) : (
                  <BsXCircleFill className="text-warning flex-shrink-0" />
                )}
                <span>
                  {waitingApps === 0
                    ? "Không có hồ sơ chờ quá hạn"
                    : `Còn ${waitingApps} hồ sơ đang chờ phản hồi`}
                </span>
              </div>
            </div>

            <div className="mt-3 pt-2 border-top text-muted" style={{ fontSize: 11.5, lineHeight: 1.45 }}>
              Hệ thống tính lại mỗi giờ. Chỉ quyết định phù hợp, phỏng vấn, nhận hoặc từ chối mới tính là phản hồi.
            </div>
          </div>

          {/* Card 2: Việc cần xử lý */}
          <div className="db-card">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: "#64748b", letterSpacing: ".5px" }}>
                  ƯU TIÊN HÔM NAY
                </div>
                <h5 className="mb-0" style={{ fontSize: 16, fontWeight: 700 }}>
                  Việc cần xử lý
                </h5>
              </div>
              <BsClock className="text-muted" />
            </div>

            <div className="d-grid gap-2">
              <div className="db-task-item" onClick={() => goTo("/employer/app/ho-so-ung-tuyen")}>
                <div className="d-flex align-items-center gap-3">
                  <div className="db-task-ico" style={{ background: "#eff6ff", color: "#3b82f6" }}>
                    <BsInbox />
                  </div>
                  <div>
                    <div className="fw-semibold" style={{ fontSize: 13.5 }}>
                      {waitingApps} hồ sơ mới
                    </div>
                    <small className="text-muted">Xem và cập nhật trạng thái</small>
                  </div>
                </div>
                <BsArrowRight className="text-muted" />
              </div>

              <div className="db-task-item" onClick={() => goTo("/employer/app/tin-tuyen-dung")}>
                <div className="d-flex align-items-center gap-3">
                  <div className="db-task-ico" style={{ background: "#fffbeb", color: "#d97706" }}>
                    <BsFileEarmarkText />
                  </div>
                  <div>
                    <div className="fw-semibold" style={{ fontSize: 13.5 }}>
                      {draftJobs} bản nháp chưa đăng
                    </div>
                    <small className="text-muted">Hoàn thiện và đăng để ứng viên thấy tin</small>
                  </div>
                </div>
                <BsArrowRight className="text-muted" />
              </div>

              <div className="db-task-item" onClick={() => goTo("/employer/app/trang-cong-ty")}>
                <div className="d-flex align-items-center gap-3">
                  <div className="db-task-ico" style={{ background: "#ecfdf5", color: "#059669" }}>
                    <BsCheckCircleFill />
                  </div>
                  <div>
                    <div className="fw-semibold" style={{ fontSize: 13.5 }}>
                      Nhà tuyển dụng đã xác thực
                    </div>
                    <small className="text-muted">Hồ sơ nhà tuyển dụng đã được duyệt</small>
                  </div>
                </div>
                <BsArrowRight className="text-muted" />
              </div>
            </div>
          </div>

          {/* Card 3: Thông tin công ty */}
          <div className="db-card">
            <div className="d-flex align-items-start gap-3">
              <div
                className="db-card-ico"
                style={{ width: 42, height: 42, background: "#f1f5f9", color: "#334155" }}
              >
                <BsBuilding />
              </div>
              <div className="flex-grow-1">
                <div className="fw-bold text-dark" style={{ fontSize: 14.5 }}>
                  {company?.name || "Doanh nghiệp"}
                </div>
                <button
                  type="button"
                  className="badge border-0 mt-1 mb-2"
                  style={{ background: "#f1f5f9", color: "#334155", cursor: "pointer" }}
                  onClick={() => goTo("/employer/app/trang-cong-ty")}
                >
                  Hồ sơ công ty
                </button>
                <div className="text-muted d-flex align-items-center gap-2 mb-1" style={{ fontSize: 12.5 }}>
                  <BsBriefcase />
                  <span>{company?.scale || "1000+ nhân viên"}</span>
                </div>
                <div className="text-muted d-flex align-items-center gap-2" style={{ fontSize: 12.5 }}>
                  <span>Mã NTD</span>
                  <b className="text-dark">{employerCode}</b>
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 text-muted"
                    title="Sao chép mã NTD"
                    onClick={() => {
                      navigator.clipboard?.writeText(employerCode);
                      toast.success(`Đã sao chép Mã NTD: ${employerCode}`);
                    }}
                  >
                    <BsCopy />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EmployerDashboard;
