import { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  BsCalendarCheck,
  BsFileEarmarkText,
  BsChevronDown,
  BsChevronUp,
  BsCheckCircleFill,
  BsCompass,
  BsGeoAlt,
  BsCashStack,
  BsBoxArrowUpRight,
  BsClockHistory,
  BsXCircleFill,
} from "react-icons/bs";
import candidateApi from "../../../api/candidate";
import jobApi from "../../../api/job";
import { AppContext } from "../../../App";

const user_icon = process.env.PUBLIC_URL + "/image/user_icon.png";

const STATUS_MAP = {
  WAITING: {
    label: "Đã ứng tuyển",
    desc: "Hồ sơ đã gửi thành công, đang chờ Nhà tuyển dụng xem",
    bg: "#e7f4fb",
    color: "#0077a8",
    step: 1,
  },
  BROWSING_RESUME: {
    label: "NTD đã duyệt CV",
    desc: "Nhà tuyển dụng đánh giá hồ sơ phù hợp và đang xem xét",
    bg: "#eff6ff",
    color: "#2563eb",
    step: 2,
  },
  BROWSING_INTERVIEW: {
    label: "Mời phỏng vấn",
    desc: "Hồ sơ vượt qua vòng loại, đang trong giai đoạn phỏng vấn",
    bg: "#fffbeb",
    color: "#d97706",
    step: 3,
  },
  PASSED: {
    label: "Trúng tuyển",
    desc: "Chúc mừng! Nhà tuyển dụng đã xác nhận tiếp nhận bạn",
    bg: "#ecfdf5",
    color: "#059669",
    step: 4,
  },
  RESUME_FAILED: {
    label: "Hồ sơ chưa phù hợp",
    desc: "Nhà tuyển dụng phản hồi hồ sơ chưa phù hợp ở đợt tuyển này",
    bg: "#fef2f2",
    color: "#dc2626",
    step: 2,
    failed: true,
  },
  INTERVIEW_FAILED: {
    label: "Chưa đạt phỏng vấn",
    desc: "Cảm ơn bạn đã tham gia phỏng vấn cùng doanh nghiệp",
    bg: "#fef2f2",
    color: "#dc2626",
    step: 3,
    failed: true,
  },
};

const appCss = `
.aj-wrap{display:grid;gap:22px}
.aj-box{
  background:#fff;border:1px solid #e6edf5;border-radius:18px;padding:24px;
  box-shadow:0 2px 12px rgba(15,23,42,.04);
}
.aj-pills{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 20px}
.aj-pill{
  border:1px solid #e2e8f0;background:#f8fafc;color:#475569;border-radius:999px;
  padding:6px 15px;font-size:13px;font-weight:600;cursor:pointer;transition:all .15s;
}
.aj-pill:hover{border-color:#0099cc;color:#0077a8}
.aj-pill.active{background:#0099cc;border-color:#0099cc;color:#fff;box-shadow:0 3px 10px rgba(0,153,204,.22)}

.aj-card{
  border:1px solid #e6edf5;border-radius:16px;padding:18px 20px;background:#fff;
  transition:border-color .15s,box-shadow .15s;
}
.aj-card:hover{border-color:#0099cc;box-shadow:0 8px 22px rgba(0,153,204,.08)}
.aj-logo{
  width:66px;height:66px;border-radius:12px;border:1px solid #eef2f7;background:#f8fafc;
  display:flex;align-items:center;justify-content:center;padding:6px;flex-shrink:0;
}
.aj-logo img{max-width:100%;max-height:100%;object-fit:contain}
.aj-status-badge{
  border-radius:999px;padding:5px 12px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:5px;
}

.aj-steps{
  display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:12px;
  padding:14px;background:#f8fbff;border-radius:12px;border:1px solid #e2ecf7;
}
.aj-step{display:flex;align-items:center;gap:8px;font-size:12.5px;color:#94a3b8;font-weight:600}
.aj-step.done{color:#0f172a}
.aj-step.fail{color:#dc2626}
.aj-step-dot{
  width:22px;height:22px;border-radius:50%;display:grid;place-items:center;
  font-size:11px;font-weight:800;background:#e2e8f0;color:#64748b;flex-shrink:0;
}
.aj-step.done .aj-step-dot{background:#0099cc;color:#fff}
.aj-step.fail .aj-step-dot{background:#dc2626;color:#fff}

@media(max-width:768px){
  .aj-steps{grid-template-columns:1fr 1fr}
}
`;

function extractCvName(cvLink, metaTitle) {
  if (metaTitle) return metaTitle;
  if (!cvLink) return "CV trực tuyến";
  if (cvLink.includes("/cv/")) return "CV trực tuyến trên hệ thống";
  const parts = String(cvLink).split("/");
  return decodeURIComponent(parts[parts.length - 1] || "CV đính kèm");
}

function AppliedJobs() {
  const { setCurrentPage } = useContext(AppContext);
  const user = useSelector((state) => state.candAuth.current);
  const isAuth = useSelector((state) => state.candAuth.isAuth);

  const [jobs, setJobs] = useState([]);
  const [suggestedJobs, setSuggestedJobs] = useState([]);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(false);

  const metaMap = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("applied_jobs_meta") || "{}");
    } catch {
      return {};
    }
  }, []);

  const getAppliedJobs = async () => {
    if (!user?.id && !localStorage.getItem("candidate_jwt")) return;
    setLoading(true);
    try {
      const res = await candidateApi.getAppliedJobs(user?.id || 0);
      setJobs(Array.isArray(res) ? res : []);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage("/tai-khoan/viec-lam-da-ung-tuyen");
    if (isAuth || localStorage.getItem("candidate_jwt")) {
      getAppliedJobs();
    }
    jobApi
      .getHotList()
      .then((res) => setSuggestedJobs((res?.data || []).slice(0, 4)))
      .catch(() => setSuggestedJobs([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuth, user?.id]);

  // Bộ lọc chính xác theo từng trạng thái (đã sửa lỗi luôn return true trước đó)
  const filteredJobs = useMemo(() => {
    return jobs.filter((item) => {
      if (filterStatus === "ALL") return true;
      if (filterStatus === "WAITING") return item.status === "WAITING";
      if (filterStatus === "SEEN") return item.status === "BROWSING_RESUME";
      if (filterStatus === "INTERVIEW") return item.status === "BROWSING_INTERVIEW";
      if (filterStatus === "PASSED") return item.status === "PASSED";
      if (filterStatus === "FAILED")
        return item.status === "RESUME_FAILED" || item.status === "INTERVIEW_FAILED";
      return true;
    });
  }, [jobs, filterStatus]);

  const counts = useMemo(
    () => ({
      ALL: jobs.length,
      WAITING: jobs.filter((j) => j.status === "WAITING").length,
      SEEN: jobs.filter((j) => j.status === "BROWSING_RESUME").length,
      INTERVIEW: jobs.filter((j) => j.status === "BROWSING_INTERVIEW").length,
      PASSED: jobs.filter((j) => j.status === "PASSED").length,
      FAILED: jobs.filter(
        (j) => j.status === "RESUME_FAILED" || j.status === "INTERVIEW_FAILED"
      ).length,
    }),
    [jobs]
  );

  return (
    <div className="aj-wrap">
      <style>{appCss}</style>

      {/* ===== KHỐI CHÍNH: DANH SÁCH VIỆC LÀM ĐÃ ỨNG TUYỂN ===== */}
      <div className="aj-box">
        <div>
          <h4 className="fw-bold text-dark mb-1">
            Danh sách <span style={{ color: "#0099cc" }}>{jobs.length}</span> việc làm đã ứng tuyển
          </h4>
          <p className="text-secondary small mb-0">
            Theo dõi lịch sử nộp CV và trạng thái phản hồi mới nhất từ nhà tuyển dụng.
          </p>
        </div>

        {/* Các tab lọc trạng thái */}
        <div className="aj-pills">
          {[
            ["ALL", `Tất cả (${counts.ALL})`],
            ["WAITING", `Đã ứng tuyển (${counts.WAITING})`],
            ["SEEN", `NTD đã duyệt CV (${counts.SEEN})`],
            ["INTERVIEW", `Mời phỏng vấn (${counts.INTERVIEW})`],
            ["PASSED", `Trúng tuyển (${counts.PASSED})`],
            ["FAILED", `Chưa phù hợp (${counts.FAILED})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`aj-pill ${filterStatus === key ? "active" : ""}`}
              onClick={() => setFilterStatus(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Danh sách card ứng tuyển */}
        {loading ? (
          <div className="text-center py-5 text-muted">Đang tải danh sách việc làm đã ứng tuyển...</div>
        ) : filteredJobs.length > 0 ? (
          <div className="d-grid gap-3">
            {filteredJobs.map((item) => {
              const st = STATUS_MAP[item.status] || STATUS_MAP.WAITING;
              const meta = metaMap[String(item.id)] || {};
              const cvDisplay = extractCvName(item.cv_link, meta.cv_title);
              const cvHref = item.cv_link || meta.cv_link || "/tai-khoan/cv-cua-toi";
              const isExpanded = expandedId === item.id;
              const salary =
                item.min_salary && item.max_salary
                  ? `${item.min_salary} - ${item.max_salary} triệu`
                  : "Thỏa thuận";

              return (
                <div key={`applied_${item.id}`} className="aj-card">
                  <div className="d-flex flex-column flex-md-row align-items-md-start justify-content-between gap-3">
                    <div className="d-flex align-items-start gap-3">
                      <Link
                        to={item.employer_id ? `/cong-ty/${item.employer_id}` : `/viec-lam/${item.id}`}
                        className="aj-logo"
                      >
                        <img
                          src={item.employer_logo || user_icon}
                          alt={item.name}
                        />
                      </Link>

                      <div>
                        <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                          <Link
                            to={`/viec-lam/${item.id}`}
                            className="fw-bold text-dark text-decoration-none fs-6"
                          >
                            {item.jname}
                          </Link>
                          <BsCheckCircleFill className="text-success" style={{ fontSize: 13 }} />
                        </div>

                        <div className="text-secondary fw-semibold small mb-2">
                          {item.name}
                        </div>

                        <div className="d-flex flex-wrap gap-3 text-muted small">
                          <span className="d-inline-flex align-items-center gap-1">
                            <BsCalendarCheck style={{ color: "#0099cc" }} />
                            Ứng tuyển: <b className="text-dark">{item.postDate || "Mới đây"}</b>
                          </span>

                          <span className="d-inline-flex align-items-center gap-1">
                            <BsFileEarmarkText style={{ color: "#0099cc" }} />
                            CV đã nộp:{" "}
                            <a
                              href={cvHref}
                              target="_blank"
                              rel="noreferrer"
                              className="fw-semibold text-decoration-none"
                              style={{ color: "#0077a8" }}
                            >
                              {cvDisplay} <BsBoxArrowUpRight style={{ fontSize: 11 }} />
                            </a>
                          </span>

                          <span className="d-inline-flex align-items-center gap-1">
                            <BsCashStack className="text-primary" />
                            <b className="text-dark">{salary}</b>
                          </span>

                          {meta.preferred_location && (
                            <span className="d-inline-flex align-items-center gap-1">
                              <BsGeoAlt />
                              {meta.preferred_location}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="d-flex flex-md-column align-items-md-end justify-content-between gap-2 flex-shrink-0">
                      <span
                        className="aj-status-badge"
                        style={{ background: st.bg, color: st.color }}
                      >
                        {st.failed ? <BsXCircleFill /> : <BsClockHistory />}
                        {st.label}
                      </span>

                      <div className="d-flex gap-2">
                        <a
                          href={cvHref}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-sm btn-light border rounded-pill px-3 fw-semibold"
                        >
                          Xem CV
                        </a>
                        <Link
                          to={`/viec-lam/${item.id}`}
                          className="btn btn-sm rounded-pill px-3 fw-semibold text-white"
                          style={{ background: "#0099cc", border: 0 }}
                        >
                          Xem việc làm
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Dòng tóm tắt trạng thái + nút mở rộng tiến trình */}
                  <div className="mt-3 pt-2 border-top d-flex flex-wrap align-items-center justify-content-between gap-2 small">
                    <span className="text-secondary">{st.desc}</span>
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-decoration-none fw-bold d-inline-flex align-items-center gap-1"
                      style={{ color: "#0099cc" }}
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    >
                      Chi tiết tiến trình {isExpanded ? <BsChevronUp /> : <BsChevronDown />}
                    </button>
                  </div>

                  {isExpanded && (
                    <div>
                      <div className="aj-steps">
                        {[
                          [1, "1. Đã nộp hồ sơ"],
                          [2, "2. NTD duyệt CV"],
                          [3, "3. Phỏng vấn"],
                          [4, "4. Kết quả"],
                        ].map(([stepNum, title]) => {
                          const reached = st.step >= stepNum;
                          const isFailStep = st.failed && st.step === stepNum;
                          return (
                            <div
                              key={stepNum}
                              className={`aj-step ${
                                isFailStep ? "fail" : reached ? "done" : ""
                              }`}
                            >
                              <span className="aj-step-dot">
                                {isFailStep ? "×" : reached ? "✓" : stepNum}
                              </span>
                              <span>{title}</span>
                            </div>
                          );
                        })}
                      </div>

                      {meta.cover_letter && (
                        <div className="mt-2 p-3 rounded-3 bg-light border small text-secondary">
                          <b className="text-dark d-block mb-1">Thư giới thiệu đã gửi:</b>
                          {meta.cover_letter}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty State chuẩn ProCV */
          <div
            className="text-center py-5 px-3 rounded-4"
            style={{ border: "1px dashed #dce6f2", background: "#fbfdff" }}
          >
            <svg width="110" height="100" viewBox="0 0 124 106" fill="none" className="mb-2">
              <ellipse cx="62" cy="96" rx="44" ry="7" fill="#dbeafe" />
              <circle cx="62" cy="14" r="4" fill="#0099cc" />
              <line x1="62" y1="18" x2="62" y2="26" stroke="#0099cc" strokeWidth="2.5" />
              <rect x="36" y="26" width="52" height="36" rx="16" fill="#fff" stroke="#0099cc" strokeWidth="2.5" />
              <rect x="43" y="33" width="38" height="20" rx="9" fill="#0f212d" />
              <circle cx="54" cy="43" r="4" fill="#38bdf8" />
              <circle cx="70" cy="43" r="4" fill="#38bdf8" />
              <rect x="44" y="64" width="36" height="22" rx="9" fill="#f0f9ff" stroke="#0099cc" strokeWidth="2" />
            </svg>
            <h6 className="fw-bold text-dark mb-1">
              {jobs.length === 0
                ? "Bạn chưa ứng tuyển việc làm nào"
                : "Không có hồ sơ nào ở trạng thái này"}
            </h6>
            <p className="text-muted small mb-3 mx-auto" style={{ maxWidth: 420 }}>
              Khám phá hàng trăm cơ hội việc làm xác thực và ứng tuyển nhanh bằng CV trực tuyến của bạn.
            </p>
            <Link
              to="/viec-lam"
              className="btn rounded-pill px-4 py-2 text-white fw-bold d-inline-flex align-items-center gap-2"
              style={{ background: "#0099cc", border: 0 }}
            >
              <BsCompass /> Khám phá việc làm
            </Link>
          </div>
        )}
      </div>

      {/* ===== KHỐI PHỤ: VIỆC LÀM BẠN CÓ THỂ QUAN TÂM ===== */}
      {suggestedJobs.length > 0 && (
        <div className="aj-box">
          <div className="mb-3">
            <h5 className="fw-bold text-dark mb-1">Việc làm bạn có thể quan tâm</h5>
            <p className="text-secondary small mb-0">
              Các tin tuyển dụng mới đang mở phù hợp với hồ sơ của bạn.
            </p>
          </div>
          <div className="d-grid gap-3">
            {suggestedJobs.map((sj) => (
              <div key={`sug_${sj.id}`} className="aj-card py-3">
                <div className="d-flex align-items-center justify-content-between gap-3">
                  <div className="d-flex align-items-center gap-3">
                    <div className="aj-logo" style={{ width: 54, height: 54 }}>
                      <img src={sj.employer?.logo || user_icon} alt={sj.jname} />
                    </div>
                    <div>
                      <Link
                        to={`/viec-lam/${sj.id}`}
                        className="fw-bold text-dark text-decoration-none d-block"
                      >
                        {sj.jname}
                      </Link>
                      <small className="text-muted">{sj.employer?.name}</small>
                    </div>
                  </div>
                  <div className="fw-bold text-nowrap" style={{ color: "#0099cc" }}>
                    {sj.min_salary && sj.max_salary
                      ? `${sj.min_salary} - ${sj.max_salary} triệu`
                      : "Thỏa thuận"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default AppliedJobs;
