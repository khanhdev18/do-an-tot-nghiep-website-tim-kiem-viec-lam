import { useEffect, useState } from "react";
import {
  BsCheckCircle,
  BsEye,
  BsXCircle,
  BsLightbulbFill,
  BsPersonFill,
  BsStars,
  BsBriefcase,
  BsCheckLg,
  BsEnvelope,
  BsTelephone
} from "react-icons/bs";
import "./custom.css";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { MessagePopup } from "./popup";
import employerApi from "../../../api/employer";
import jobApi from "../../../api/job";
import skillApi from "../../../api/skill";
import Form from "react-bootstrap/Form";
import Nav from "react-bootstrap/Nav";
import Tab from "react-bootstrap/Tab";
import clsx from "clsx";

/* ===================== CSS ===================== */
const css = `
.cl-page{max-width:1240px;margin:0 auto;display:grid;gap:16px}
.cl-title{background:#fff;border-radius:14px;padding:18px 24px;box-shadow:0 2px 12px rgba(33,47,63,.06)}
.cl-title h4{margin:0;font-size:20px;font-weight:700;color:#212529}
.cl-banner{display:flex;align-items:center;gap:14px;background:linear-gradient(90deg,#e7f1ff,#f5f9ff);border:1px solid #cfe2ff;border-radius:12px;padding:14px 18px;font-size:14px;color:#212529}
.cl-banner-ico{width:34px;height:34px;border-radius:50%;background:#fff;color:#0d6efd;display:grid;place-items:center;flex-shrink:0;box-shadow:0 1px 4px rgba(13,110,253,.25)}
.cl-banner b{color:#0d6efd}

.cl-tools{background:#fff;border-radius:14px;padding:18px 24px 20px;box-shadow:0 2px 12px rgba(33,47,63,.06)}
.cl-tabs{display:flex;gap:24px;border-bottom:2px solid #eef1f5;margin-bottom:16px;flex-wrap:wrap}
.cl-tab{border:0;background:transparent;padding:0 2px 10px;font-weight:600;font-size:15px;color:#6c757d;border-bottom:3px solid transparent;margin-bottom:-2px;transition:color .15s;display:flex;align-items:center;gap:6px}
.cl-tab:hover{color:#0d6efd}
.cl-tab.on{color:#0d6efd;border-bottom-color:#0d6efd}

.cl-filters{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.cl-search-input{flex:1;min-width:240px;max-width:340px;border:1px solid #dee2e6;border-radius:8px;padding:8px 14px;font-size:14px;outline:none;background:#fff}
.cl-search-input:focus{border-color:#86b7fe;box-shadow:0 0 0 3px rgba(13,110,253,.15)}
.cl-search-btn{background:#0d6efd;color:#fff;border:0;border-radius:8px;padding:8px 20px;font-size:14px;font-weight:600;transition:background .15s}
.cl-search-btn:hover{background:#0b5ed7}
.cl-status{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600;color:#495057}

.cl-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.cl-card{background:#fff;border-radius:14px;padding:16px;display:flex;gap:16px;box-shadow:0 2px 12px rgba(33,47,63,.06);min-height:220px}
.cl-thumb{width:180px;min-width:180px;border-radius:10px;background:linear-gradient(160deg,#0d6efd,#0a58ca);color:#fff;display:flex;flex-direction:column;justify-content:space-between;padding:14px}
.cl-thumb.recom{background:linear-gradient(160deg,#198754,#0f5132)}
.cl-thumb small{font-weight:700;font-size:13px;opacity:.95}
.cl-thumb strong{font-size:17px;line-height:1.25;font-weight:700}
.cl-thumb .ava{align-self:flex-end;width:68px;height:68px;border-radius:50%;background:rgba(255,255,255,.2);display:grid;place-items:center;font-size:34px}
.cl-body{flex:1;display:flex;flex-direction:column;min-width:0}
.cl-body h5{margin:2px 0 8px;font-size:17px;font-weight:700;color:#212529}
.cl-list{list-style:none;padding:0;margin:0 0 10px 0;display:grid;gap:6px;font-size:14px;color:#495057}
.cl-list li{display:flex;gap:8px;align-items:flex-start;line-height:1.4;word-break:break-word}
.cl-list li::before{content:"";width:8px;height:8px;border-radius:50%;background:#0d6efd;box-shadow:0 0 0 2px #e7f1ff;margin-top:6px;flex-shrink:0}

.cl-skills-box{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:12px}
.cl-skill-badge{background:#eef2f7;color:#334155;border-radius:12px;padding:2px 8px;font-size:12px;font-weight:600}
.cl-skill-badge.matched{background:#d1e7dd;color:#0f5132;border:1px solid #badbcc}

.cl-match-pill{background:#198754;color:#fff;border-radius:16px;padding:3px 10px;font-size:13px;font-weight:700;display:inline-flex;align-items:center;gap:4px}

.cl-actions{margin-top:auto;padding-top:10px;display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}
.cl-btn{display:inline-flex;align-items:center;gap:6px;border-radius:8px;padding:6px 14px;font-size:13px;font-weight:600;background:#fff;border:1px solid #0d6efd;color:#0d6efd;transition:all .15s;text-decoration:none}
.cl-btn:hover{background:#0d6efd;color:#fff}
.cl-btn.fill{background:#0d6efd;color:#fff}
.cl-btn.fill:hover{background:#0b5ed7}
.cl-btn.danger{border-color:#dc3545;color:#dc3545}
.cl-btn.danger:hover{background:#dc3545;color:#fff}
.cl-empty{background:#fff;border-radius:14px;text-align:center;padding:44px 0;color:#6c757d;box-shadow:0 2px 12px rgba(33,47,63,.06)}
.cl-error{background:#fff;border-radius:14px;text-align:center;padding:24px 0;color:#dc3545;font-size:14px}
@media(max-width:991px){
  .cl-grid{grid-template-columns:1fr}
}
@media(max-width:575px){
  .cl-card{flex-direction:column}
  .cl-thumb{width:100%;min-width:0;flex-direction:row;align-items:center}
  .cl-thumb .ava{width:50px;height:50px;font-size:24px}
}
`;

const stepLabel = {
  step1: "Duyệt hồ sơ",
  step2: "Duyệt phỏng vấn",
  step3: "Đã tiếp nhận",
  step4: "✨ Gợi ý ứng viên phù hợp (AI Match)",
};

function CandidateList({ defaultStep = "step1" }) {
  const { register, handleSubmit } = useForm();
  const [candidates, setCandidates] = useState([]);
  const [curCandidate, setCurCandidate] = useState({});
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("WAITING");
  const [step, setStep] = useState(defaultStep);

  useEffect(() => {
    setStep(defaultStep);
  }, [defaultStep]);
  const [showDialog, setShowDialog] = useState(false);
  const [loadError, setLoadError] = useState("");

  // Bổ sung: Lọc theo kỹ năng & Danh sách kỹ năng phong phú
  const [allSkills, setAllSkills] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState("");

  // Bổ sung: Gợi ý ứng viên theo tin tuyển dụng
  const [employerJobs, setEmployerJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [recommendedCandidates, setRecommendedCandidates] = useState([]);
  const [isRecomLoading, setIsRecomLoading] = useState(false);

  const company = useSelector((state) => state.employerAuth.current.employer);
  const isAuth = useSelector((state) => state.employerAuth.isAuth);

  // Tải danh mục kỹ năng phong phú
  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const res = await skillApi.getReqSkills();
        setAllSkills(res || []);
      } catch (e) {
        console.error("Lỗi tải kỹ năng:", e);
      }
    };
    fetchSkills();
  }, []);

  // Tải danh sách công việc của công ty để so khớp
  useEffect(() => {
    const fetchEmployerJobs = async () => {
      if (company && company.id) {
        try {
          const res = await employerApi.getJobList(company.id, "");
          setEmployerJobs(res || []);
          if (res && res.length > 0) {
            setSelectedJobId(res[0].id);
          }
        } catch (e) {
          console.error("Lỗi tải danh sách việc làm:", e);
        }
      }
    };
    if (isAuth) fetchEmployerJobs();
  }, [isAuth, company]);

  // Tải danh sách ứng viên thông thường
  const getCandidateList = async () => {
    if (step === "step4") return;
    try {
      const res = await employerApi.getCandidateList(keyword, status, selectedSkill);
      setCandidates(res);
      setLoadError("");
    } catch (error) {
      setCandidates([]);
      setLoadError(
        error.response?.data?.message ||
          error.message ||
          "Không thể tải danh sách ứng viên."
      );
    }
  };

  // Tải gợi ý ứng viên phù hợp theo tin tuyển dụng đã chọn
  const getRecommendedCandidates = async (jobId) => {
    if (!jobId) return;
    setIsRecomLoading(true);
    try {
      const res = await jobApi.getRecommendedCandidates(jobId);
      setRecommendedCandidates(res || []);
      setLoadError("");
    } catch (error) {
      setRecommendedCandidates([]);
      setLoadError(
        error.response?.data?.message ||
          error.message ||
          "Không thể tải danh sách ứng viên gợi ý."
      );
    } finally {
      setIsRecomLoading(false);
    }
  };

  useEffect(() => {
    if (step === "step4") {
      if (selectedJobId) getRecommendedCandidates(selectedJobId);
    } else {
      getCandidateList();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyword, status, selectedSkill, step, selectedJobId]);

  useEffect(() => {
    if (step === "step1") setStatus("WAITING");
    else if (step === "step2") setStatus("BROWSING_INTERVIEW");
    else if (step === "step3") setStatus("PASSED");
  }, [step]);

  const handleClickActionBtn = async (candidate, actType) => {
    if (actType === "VIEWED" && candidate.status === "WAITING") {
      await employerApi.processApplying({ ...candidate, actType });
    }
    if (actType !== "VIEWED") {
      setShowDialog(true);
      setCurCandidate({ ...candidate, actType, step });
    }
  };

  useEffect(() => {
    if (isAuth && step !== "step4") getCandidateList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuth]);

  const canProcess =
    status !== "PASSED" &&
    status !== "RESUME_FAILED" &&
    status !== "INTERVIEW_FAILED" &&
    step !== "step4";

  return (
    <div className="cl-page">
      <style>{css}</style>

      {/* ===== Thanh tiêu đề ===== */}
      <div className="cl-title d-flex justify-content-between align-items-center">
        <div>
          <h4>Quản lý và Tìm kiếm ứng viên</h4>
          <small className="text-muted">
            Tìm ứng viên theo kỹ năng chuyên môn và tự động so khớp hồ sơ
          </small>
        </div>
      </div>

      {/* ===== Dải thông tin banner ===== */}
      <div className="cl-banner">
        <div className="cl-banner-ico">
          {step === "step4" ? <BsStars /> : <BsLightbulbFill />}
        </div>
        <span>
          {step === "step4" ? (
            <>
              Hệ thống AI tự động phân tích <b>kỹ năng và kinh nghiệm</b> của ứng viên để tìm ra những người phù hợp nhất với tin tuyển dụng của bạn.
            </>
          ) : (
            <>
              Theo dõi và xét duyệt hồ sơ ứng viên kết hợp <b>lọc kỹ năng đa dạng</b> để tuyển dụng ứng viên xuất sắc nhất.
            </>
          )}
        </span>
      </div>

      {/* ===== Tab + tìm kiếm + lọc ===== */}
      <div className="cl-tools">
        <Tab.Container onSelect={(k) => setStep(k)} activeKey={step}>
          <Nav className="cl-tabs">
            {Object.keys(stepLabel).map((key) => (
              <Nav.Item key={key}>
                <Nav.Link eventKey={key} className="p-0 border-0">
                  <span className={clsx("cl-tab", step === key && "on")}>
                    {key === "step4" && <BsStars className="text-warning" />}
                    {stepLabel[key]}
                  </span>
                </Nav.Link>
              </Nav.Item>
            ))}
          </Nav>
        </Tab.Container>

        {step === "step4" ? (
          /* Khối lọc riêng cho Tab Gợi ý ứng viên */
          <div className="d-flex flex-wrap align-items-center gap-3 bg-light p-3 rounded">
            <strong>Chọn tin tuyển dụng để so khớp:</strong>
            <Form.Select
              style={{ maxWidth: "380px" }}
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
            >
              {employerJobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.jname} ({j.amount || 1} người - {j.yoe ? `${j.yoe} năm KN` : "Không yêu cầu KN"})
                </option>
              ))}
            </Form.Select>
            <span className="text-muted small">
              Đang tìm kiếm trong toàn bộ ứng viên của hệ thống
            </span>
          </div>
        ) : (
          /* Khối tìm kiếm thông thường + Lọc theo Kỹ năng */
          <Form onSubmit={handleSubmit((data) => setKeyword(data.keyword))}>
            <div className="cl-filters">
              <input
                type="text"
                className="cl-search-input"
                placeholder="Nhập tên, email ứng viên, việc làm..."
                {...register("keyword")}
              />
              <button type="submit" className="cl-search-btn">Tìm kiếm</button>

              {/* Bộ lọc Kỹ năng (Bổ sung theo yêu cầu) */}
              <div className="cl-status">
                <span>Kỹ năng:</span>
                <Form.Select
                  size="sm"
                  className="shadow-none"
                  style={{ width: "170px" }}
                  value={selectedSkill}
                  onChange={(e) => setSelectedSkill(e.target.value)}
                >
                  <option value="">Tất cả kỹ năng</option>
                  {allSkills.map((sk) => (
                    <option key={"f_sk_" + sk.id} value={sk.name}>
                      {sk.name}
                    </option>
                  ))}
                </Form.Select>
              </div>

              {step !== "step3" && (
                <div className="cl-status">
                  <span>Trạng thái:</span>
                  <Form.Select
                    size="sm"
                    className="shadow-none"
                    style={{ width: "170px" }}
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    {step === "step1" && (
                      <>
                        <option value="WAITING">Chưa duyệt hồ sơ</option>
                        <option value="RESUME_FAILED">Hồ sơ bị loại</option>
                      </>
                    )}
                    {step === "step2" && (
                      <>
                        <option value="BROWSING_INTERVIEW">Chưa duyệt phỏng vấn</option>
                        <option value="INTERVIEW_FAILED">Phỏng vấn bị loại</option>
                      </>
                    )}
                  </Form.Select>
                </div>
              )}
            </div>
          </Form>
        )}
      </div>

      {/* ===== HIỂN THỊ DANH SÁCH GỢI Ý ỨNG VIÊN (TAB 4) ===== */}
      {step === "step4" && (
        <>
          {isRecomLoading ? (
            <div className="cl-empty">Đang phân tích và so khớp dữ liệu ứng viên...</div>
          ) : recommendedCandidates.length > 0 ? (
            <div className="cl-grid">
              {recommendedCandidates.map((cand) => (
                <div className="cl-card border-success" key={"recom_" + cand.id}>
                  <div className="cl-thumb recom">
                    <small>Gợi ý AI</small>
                    <div>
                      <span className="cl-match-pill">
                        <BsStars /> {cand.match_score}% Phù hợp
                      </span>
                    </div>
                    <div className="ava"><BsPersonFill /></div>
                  </div>

                  <div className="cl-body">
                    <div className="d-flex justify-content-between align-items-start">
                      <h5>{cand.lastname + " " + cand.firstname}</h5>
                      <span className="badge bg-light text-dark border">
                        {cand.total_yoe > 0 ? `${cand.total_yoe} năm kinh nghiệm` : "Mới tốt nghiệp / Chưa có KN"}
                      </span>
                    </div>

                    <ul className="cl-list">
                      <li>
                        <BsEnvelope className="me-1 text-primary" /> {cand.email}
                      </li>
                      {cand.phone && (
                        <li>
                          <BsTelephone className="me-1 text-primary" /> {cand.phone}
                        </li>
                      )}
                      {cand.address && <li>Địa chỉ: {cand.address}</li>}
                    </ul>

                    {/* Kỹ năng trùng khớp */}
                    <div className="mt-1">
                      <small className="text-muted d-block mb-1">Kỹ năng trùng khớp yêu cầu:</small>
                      <div className="cl-skills-box">
                        {cand.matched_skills && cand.matched_skills.length > 0 ? (
                          cand.matched_skills.map((s, idx) => (
                            <span key={"ms_" + idx} className="cl-skill-badge matched">
                              <BsCheckLg className="me-1" />{s}
                            </span>
                          ))
                        ) : (
                          <span className="text-muted small">Chưa khớp kỹ năng yêu cầu cụ thể</span>
                        )}
                      </div>
                    </div>

                    <div className="cl-actions">
                      {cand.link && (
                        <a
                          href={cand.link}
                          target="_blank"
                          rel="noreferrer"
                          className="cl-btn"
                        >
                          <BsEye /> Portfolio / Link
                        </a>
                      )}
                      <a
                        href={`mailto:${cand.email}?subject=Thư mời phỏng vấn vị trí tuyển dụng`}
                        className="cl-btn fill"
                      >
                        <BsEnvelope /> Liên hệ ứng viên
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="cl-empty">Chưa có ứng viên nào đạt tiêu chuẩn so khớp cho vị trí này.</div>
          )}
        </>
      )}

      {/* ===== HIỂN THỊ DANH SÁCH ỨNG VIÊN ỨNG TUYỂN (TAB 1, 2, 3) ===== */}
      {step !== "step4" && candidates.length > 0 && (
        <div className="cl-grid">
          {candidates.map((item) => (
            <div className="cl-card" key={item.jname + item.phone + item.candidate_id}>
              <div className="cl-thumb">
                <small>{stepLabel[step]}</small>
                <strong>{item.jname}</strong>
                <div className="ava"><BsPersonFill /></div>
              </div>

              <div className="cl-body">
                <h5>{item.lastname + " " + item.firstname}</h5>
                <ul className="cl-list">
                  <li>Ứng tuyển vị trí: <strong>{item.jname}</strong></li>
                  <li>Thời gian: {item.appliedTime}</li>
                  <li>Số điện thoại: {item.phone || "Chưa cập nhật"}</li>
                  <li>Email: {item.email}</li>
                </ul>

                {/* Danh sách kỹ năng của ứng viên */}
                {item.skills && item.skills.length > 0 && (
                  <div className="mt-1">
                    <small className="text-muted d-block mb-1">Kỹ năng của ứng viên:</small>
                    <div className="cl-skills-box">
                      {item.skills.map((sk) => (
                        <span key={"c_sk_" + sk.id} className="cl-skill-badge">
                          {sk.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="cl-actions">
                  {canProcess && (
                    <>
                      <button
                        type="button"
                        className="cl-btn fill"
                        onClick={() => handleClickActionBtn(item, "ACCEPT")}
                        title="Chấp nhận"
                      >
                        <BsCheckCircle /> Chấp nhận
                      </button>
                      <button
                        type="button"
                        className="cl-btn danger"
                        onClick={() => handleClickActionBtn(item, "REJECT")}
                        title="Từ chối"
                      >
                        <BsXCircle /> Từ chối
                      </button>
                    </>
                  )}
                  {item.cv_link && (
                    <a
                      href={item.cv_link}
                      target="_blank"
                      rel="noreferrer"
                      className="cl-btn"
                      title="Xem CV"
                      onClick={() => handleClickActionBtn(item, "VIEWED")}
                    >
                      <BsEye /> Xem CV
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ===== Lỗi / không có bản ghi ===== */}
      {loadError && <div className="cl-error">{loadError}</div>}
      {!loadError && step !== "step4" && candidates.length === 0 && (
        <div className="cl-empty">Không tìm thấy bản ghi ứng viên nào</div>
      )}

      {/* ===== Popup hội thoại duyệt ứng viên ===== */}
      <MessagePopup
        candidate={curCandidate}
        showDialog={showDialog}
        setShowDialog={setShowDialog}
        getCandidateList={getCandidateList}
      />
    </div>
  );
}

export default CandidateList;
