import { useEffect, useMemo, useState } from "react";
import {
  BsFolderFill,
  BsCloudArrowUp,
  BsPencilSquare,
  BsShieldExclamation,
  BsChevronDown,
  BsChevronUp,
  BsXLg,
  BsSearch,
} from "react-icons/bs";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import dayjs from "dayjs";
import jobApi from "../../../api/job";
import resumeApi from "../../../api/resume";

const CITY_OPTIONS = [
  "Thành phố Hồ Chí Minh",
  "Hà Nội",
  "Thành phố Đà Nẵng",
  "Cần Thơ",
  "Hải Phòng",
  "Bình Dương",
  "Đồng Nai",
  "Làm việc từ xa (Remote)",
];

const modalCss = `
.apm-backdrop{
  position:fixed;inset:0;background:rgba(15,23,42,.55);backdrop-filter:blur(2px);
  z-index:1060;display:flex;align-items:center;justify-content:center;padding:16px;
}
.apm-dialog{
  background:#fff;border-radius:18px;max-width:650px;width:100%;max-height:92vh;
  display:flex;flex-direction:column;box-shadow:0 20px 48px rgba(15,23,42,.22);overflow:hidden;
}
.apm-header{
  padding:18px 24px 14px;border-bottom:1px solid #eef2f6;
  display:flex;align-items:flex-start;justify-content:space-between;gap:14px;
}
.apm-header h4{margin:0;font-size:20px;font-weight:800;color:#0f172a}
.apm-header p{margin:3px 0 0;font-size:14px;color:#64748b;font-weight:500}
.apm-close{
  border:0;background:transparent;color:#94a3b8;font-size:18px;padding:4px;
  cursor:pointer;line-height:1;border-radius:8px;
}
.apm-close:hover{background:#f1f5f9;color:#0f172a}

.apm-body{padding:18px 24px;overflow-y:auto;display:flex;flex-direction:column;gap:18px}
.apm-sec-title{
  display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700;color:#0f172a;margin-bottom:10px;
}
.apm-cv-card{
  border:1.5px solid #e2e8f0;border-radius:12px;padding:12px 16px;cursor:pointer;
  display:flex;align-items:center;justify-content:space-between;gap:12px;transition:all .15s;background:#fff;
}
.apm-cv-card:hover{border-color:#7dd3fc}
.apm-cv-card.active{border-color:#0099cc;background:#f4fbff}
.apm-cv-upload{
  border:1.5px dashed #cbd5e1;border-radius:12px;padding:13px 16px;cursor:pointer;
  display:flex;align-items:center;justify-content:space-between;gap:12px;transition:all .15s;background:#fcfdff;
}
.apm-cv-upload.active{border-style:solid;border-color:#0099cc;background:#f4fbff}

.apm-radio{
  width:20px;height:20px;border-radius:50%;border:2px solid #cbd5e1;
  display:grid;place-items:center;flex-shrink:0;background:#fff;
}
.apm-radio.checked{border-color:#0099cc}
.apm-radio.checked::after{
  content:"";width:10px;height:10px;border-radius:50%;background:#0099cc;display:block;
}
.apm-recent-pill{
  border:1px solid #0099cc;color:#0077a8;background:#e7f4fb;border-radius:999px;
  padding:1px 9px;font-size:11.5px;font-weight:600;margin-left:8px;white-space:nowrap;
}

.apm-loc-box{
  border:1px solid #d8e1eb;border-radius:10px;padding:7px 12px;min-height:42px;
  display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;position:relative;
}
.apm-loc-chip{
  background:#f1f5f9;color:#1e293b;border-radius:6px;padding:3px 9px;font-size:13px;
  font-weight:500;display:inline-flex;align-items:center;gap:6px;
}
.apm-loc-chip button{border:0;background:none;padding:0;color:#64748b;cursor:pointer;line-height:1}
.apm-loc-menu{
  position:absolute;left:0;right:0;top:calc(100% + 4px);background:#fff;border:1px solid #e2e8f0;
  border-radius:10px;box-shadow:0 10px 26px rgba(15,23,42,.12);max-height:190px;overflow-y:auto;z-index:20;padding:6px;
}
.apm-loc-opt{
  width:100%;border:0;background:transparent;text-align:left;padding:7px 10px;border-radius:7px;
  font-size:13.5px;color:#334155;cursor:pointer;
}
.apm-loc-opt:hover{background:#f0f9ff;color:#0077a8}

.apm-textarea{
  width:100%;border:1px solid #d8e1eb;border-radius:12px;padding:12px 14px;font-size:13.5px;
  min-height:92px;outline:none;resize:vertical;color:#1e293b;
}
.apm-textarea:focus{border-color:#0099cc;box-shadow:0 0 0 3px rgba(0,153,204,.12)}

.apm-footer{
  padding:14px 24px 20px;border-top:1px solid #eef2f6;background:#fff;display:grid;gap:10px;
}
.apm-check-row{display:flex;align-items:flex-start;gap:10px;font-size:13px;color:#334155;line-height:1.45;cursor:pointer}
.apm-check-row input{width:17px;height:17px;margin-top:2px;accent-color:#0099cc;flex-shrink:0;cursor:pointer}
.apm-submit-btn{
  width:100%;height:46px;border-radius:10px;border:0;background:#0099cc;color:#fff;
  font-size:15px;font-weight:700;cursor:pointer;transition:background .15s;margin-top:4px;
  box-shadow:0 6px 16px rgba(0,153,204,.26);
}
.apm-submit-btn:hover:not(:disabled){background:#007ea8}
.apm-submit-btn:disabled{opacity:.6;cursor:not-allowed}
`;

export default function ApplyJobModal({
  show,
  onHide,
  job = null,
  initialCv = null,
  onApplied,
}) {
  const nav = useNavigate();

  const [apiResumes, setApiResumes] = useState([]);
  const [localResumes, setLocalResumes] = useState([]);
  const [selectedCvKey, setSelectedCvKey] = useState("");
  const [uploadFile, setUploadFile] = useState(null);

  // Hỗ trợ chọn công việc từ danh sách thực tế nếu mở từ trang Quản lý CV (/candidate/resumes)
  const [jobOptions, setJobOptions] = useState([]);
  const [jobSearchKw, setJobSearchKw] = useState("");
  const [pickedJobId, setPickedJobId] = useState(job?.id || "");

  const [locations, setLocations] = useState(["Thành phố Hồ Chí Minh"]);
  const [locMenuOpen, setLocMenuOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [showSafetyNote, setShowSafetyNote] = useState(false);
  const [allowAi, setAllowAi] = useState(true);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const lastAppliedKey = localStorage.getItem("last_applied_cv_key") || "";

  // Tải danh sách CV trực tuyến + bản đã lưu
  useEffect(() => {
    if (!show) return;

    try {
      const loc = JSON.parse(localStorage.getItem("cv_saved_library") || "[]");
      setLocalResumes(Array.isArray(loc) ? loc : []);
    } catch {
      setLocalResumes([]);
    }

    resumeApi
      .getByCurrentCandidate()
      .then((res) => setApiResumes(Array.isArray(res) ? res : []))
      .catch(() => setApiResumes([]));

    // Nếu chưa có job truyền vào (mở từ /candidate/resumes), lấy danh sách việc làm đang mở
    if (!job?.id) {
      jobApi
        .getList({ page: 1 })
        .then((res) => {
          const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
          setJobOptions(list);
          if (list.length > 0 && !pickedJobId) {
            setPickedJobId(list[0].id);
          }
        })
        .catch(() => setJobOptions([]));
    } else {
      setPickedJobId(job.id);
      if (job.location) {
        const firstLoc = String(job.location).split(",")[0].trim();
        if (firstLoc) setLocations([firstLoc]);
      } else if (job.locations?.[0]?.name) {
        setLocations([job.locations[0].name]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, job?.id]);

  // Hợp nhất danh sách CV
  const cvList = useMemo(() => {
    const seenIds = new Set();
    const merged = [];

    localResumes.forEach((loc) => {
      if (loc.resumeId) seenIds.add(Number(loc.resumeId));
      merged.push({
        key: loc.slug,
        resumeId: loc.resumeId || null,
        slug: loc.slug,
        title: loc.title || "CV trực tuyến",
        updatedAt: loc.updated_at || loc.created_at || new Date().toISOString(),
        viewUrl: `/cv/${loc.slug}/da-luu?type=edit`,
      });
    });

    apiResumes.forEach((r) => {
      if (seenIds.has(Number(r.id))) return;
      merged.push({
        key: `resume_${r.id}`,
        resumeId: r.id,
        slug: `resume_${r.id}`,
        title: r.title || `CV #${r.id}`,
        updatedAt: r.updated_at || r.created_at || new Date().toISOString(),
        viewUrl: r.cv_link || `/cv/resume_${r.id}/da-luu?type=edit`,
      });
    });

    return merged;
  }, [localResumes, apiResumes]);

  // Đặt CV mặc định khi mở modal
  useEffect(() => {
    if (!show) return;
    if (initialCv) {
      const match = cvList.find(
        (c) =>
          (initialCv.id && Number(c.resumeId) === Number(initialCv.id)) ||
          (initialCv.id && c.key === String(initialCv.id)) ||
          c.title === initialCv.title
      );
      if (match) {
        setSelectedCvKey(match.key);
        return;
      }
    }
    if (lastAppliedKey && cvList.some((c) => c.key === lastAppliedKey)) {
      setSelectedCvKey(lastAppliedKey);
    } else if (cvList.length > 0) {
      setSelectedCvKey(cvList[0].key);
    } else {
      setSelectedCvKey("__upload__");
    }
  }, [show, cvList, initialCv, lastAppliedKey]);

  // Tìm kiếm công việc khi người dùng gõ từ khóa trong modal mở từ Quản lý CV
  const handleSearchJobs = async (kw) => {
    setJobSearchKw(kw);
    try {
      const res = await jobApi.getList({ page: 1, keyword: kw });
      const list = Array.isArray(res?.data) ? res.data : [];
      setJobOptions(list);
      if (list.length > 0) setPickedJobId(list[0].id);
    } catch {}
  };

  if (!show) return null;

  const activeJob =
    job?.id
      ? job
      : jobOptions.find((j) => Number(j.id) === Number(pickedJobId)) || null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const finalJobId = job?.id || pickedJobId;
    if (!finalJobId) {
      toast.warning("Vui lòng chọn vị trí công việc muốn ứng tuyển!");
      return;
    }

    if (!agreeTerms) {
      toast.warning("Vui lòng đồng ý với thỏa thuận sử dụng dữ liệu cá nhân!");
      return;
    }

    if (selectedCvKey === "__upload__" && !uploadFile) {
      toast.warning("Vui lòng chọn tệp CV (.pdf, .docx) từ máy tính hoặc chọn một CV trực tuyến!");
      return;
    }

    const chosenCv = cvList.find((c) => c.key === selectedCvKey);

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("id", finalJobId);
      formData.append("job_id", finalJobId);

      let savedCvTitle = "CV tải lên";
      let savedCvUrl = "/tai-khoan/cv-cua-toi";

      if (selectedCvKey === "__upload__" && uploadFile) {
        formData.append("cv", uploadFile);
        formData.append("fname", uploadFile.name);
        savedCvTitle = uploadFile.name;
      } else if (chosenCv) {
        savedCvTitle = chosenCv.title;
        savedCvUrl = `${window.location.origin}${chosenCv.viewUrl}`;
        formData.append("cv_link", savedCvUrl);
        formData.append("cv_title", chosenCv.title);
        if (chosenCv.resumeId) {
          formData.append("resume_id", chosenCv.resumeId);
        }
        localStorage.setItem("last_applied_cv_key", chosenCv.key);
      }

      formData.append("preferred_location", locations.join(", "));
      formData.append("cover_letter", coverLetter);
      formData.append("allow_ai", allowAi ? "1" : "0");

      const apiRes = await jobApi.apply(finalJobId, formData);
      const finalLink = apiRes?.cv_link || (typeof apiRes === "string" ? apiRes : savedCvUrl);

      // Lưu metadata chi tiết để trang /tai-khoan/viec-lam-da-ung-tuyen hiển thị đầy đủ tên CV, thư giới thiệu, địa điểm
      try {
        const metaMap = JSON.parse(localStorage.getItem("applied_jobs_meta") || "{}");
        metaMap[String(finalJobId)] = {
          cv_title: savedCvTitle,
          cv_link: finalLink,
          preferred_location: locations.join(", "),
          cover_letter: coverLetter,
          allow_ai: allowAi,
          applied_at: new Date().toISOString(),
        };
        localStorage.setItem("applied_jobs_meta", JSON.stringify(metaMap));
      } catch {}

      toast.success("Nộp hồ sơ ứng tuyển thành công!");
      if (onApplied) onApplied(finalLink);
      onHide();
      nav("/tai-khoan/viec-lam-da-ung-tuyen");
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        "Không thể kết nối máy chủ hoặc phiên đăng nhập đã hết hạn. Vui lòng thử lại!";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="apm-backdrop" onClick={onHide}>
      <style>{modalCss}</style>

      <form
        className="apm-dialog"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        {/* ===== HEADER ===== */}
        <div className="apm-header">
          <div>
            <h4>Ứng tuyển</h4>
            <p>{activeJob?.jname || "Chọn vị trí công việc muốn ứng tuyển"}</p>
          </div>
          <button type="button" className="apm-close" onClick={onHide}>
            <BsXLg />
          </button>
        </div>

        {/* ===== BODY ===== */}
        <div className="apm-body">
          {/* Nếu mở từ Quản lý CV (chưa có job cố định): hiển thị ô chọn tin tuyển dụng thực tế */}
          {!job?.id && (
            <div>
              <div className="apm-sec-title">Chọn tin tuyển dụng *</div>
              <div className="position-relative mb-2">
                <BsSearch
                  className="position-absolute text-muted"
                  style={{ left: 12, top: "50%", transform: "translateY(-50%)" }}
                />
                <input
                  type="text"
                  className="form-control ps-5 rounded-3"
                  placeholder="Tìm nhanh theo tên công việc hoặc công ty..."
                  value={jobSearchKw}
                  onChange={(e) => handleSearchJobs(e.target.value)}
                />
              </div>
              <select
                className="form-select rounded-3"
                value={pickedJobId}
                onChange={(e) => setPickedJobId(e.target.value)}
              >
                {jobOptions.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.jname} — {j.employer?.name || "Doanh nghiệp"}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* 1. Chọn CV để ứng tuyển */}
          <div>
            <div className="apm-sec-title">
              <BsFolderFill style={{ color: "#0099cc" }} />
              <span>Chọn CV để ứng tuyển</span>
            </div>

            <div className="d-grid gap-2">
              {cvList.map((cv, idx) => {
                const checked = selectedCvKey === cv.key;
                const isRecent = lastAppliedKey ? lastAppliedKey === cv.key : idx === 0;
                return (
                  <div
                    key={cv.key}
                    className={`apm-cv-card ${checked ? "active" : ""}`}
                    onClick={() => setSelectedCvKey(cv.key)}
                  >
                    <div className="d-flex align-items-center gap-3 overflow-hidden">
                      <span className={`apm-radio ${checked ? "checked" : ""}`} />
                      <div className="overflow-hidden">
                        <div className="fw-semibold text-dark text-truncate" style={{ fontSize: 14.5 }}>
                          {cv.title}
                        </div>
                        <div className="text-muted fst-italic d-flex flex-wrap align-items-center" style={{ fontSize: 12.5 }}>
                          <span>
                            CV online - {dayjs(cv.updatedAt).format("MM/DD/YYYY, hh:mm A")}
                          </span>
                          {isRecent && (
                            <span className="apm-recent-pill fst-normal">
                              CV ứng tuyển gần nhất
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <a
                      href={cv.viewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="fw-bold text-decoration-none flex-shrink-0"
                      style={{ color: "#0099cc", fontSize: 13.5 }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      Xem
                    </a>
                  </div>
                );
              })}

              {/* Tải CV từ máy tính */}
              <div
                className={`apm-cv-upload ${selectedCvKey === "__upload__" ? "active" : ""}`}
                onClick={() => setSelectedCvKey("__upload__")}
              >
                <div className="d-flex align-items-center gap-3 overflow-hidden">
                  <span
                    className={`apm-radio ${selectedCvKey === "__upload__" ? "checked" : ""}`}
                  />
                  <div className="overflow-hidden">
                    <div className="fw-semibold text-dark d-flex align-items-center gap-2" style={{ fontSize: 14 }}>
                      <BsCloudArrowUp className="text-secondary fs-5" />
                      <span className="text-truncate">
                        {uploadFile ? uploadFile.name : "Tải CV từ máy tính hoặc kéo thả"}
                      </span>
                    </div>
                    <div className="text-muted" style={{ fontSize: 12.5 }}>
                      PDF, DOCX dưới 5MB
                    </div>
                  </div>
                </div>

                <label
                  className="btn btn-sm btn-light border rounded-3 px-3 fw-semibold flex-shrink-0 mb-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  Chọn CV
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    hidden
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setUploadFile(f);
                        setSelectedCvKey("__upload__");
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* 2. Địa điểm làm việc mong muốn */}
          <div className="position-relative">
            <div className="fw-bold text-dark mb-2" style={{ fontSize: 14 }}>
              Địa điểm làm việc mong muốn <span className="text-danger">*</span>
            </div>

            <div
              className="apm-loc-box"
              onClick={() => setLocMenuOpen((v) => !v)}
            >
              <div className="d-flex flex-wrap gap-2">
                {locations.length === 0 ? (
                  <span className="text-muted small">Chọn tỉnh/thành phố làm việc...</span>
                ) : (
                  locations.map((loc) => (
                    <span key={loc} className="apm-loc-chip" onClick={(e) => e.stopPropagation()}>
                      {loc}
                      <button
                        type="button"
                        onClick={() =>
                          setLocations((prev) => prev.filter((item) => item !== loc))
                        }
                      >
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
              <BsChevronDown className="text-secondary flex-shrink-0" />
            </div>

            {locMenuOpen && (
              <div className="apm-loc-menu">
                {CITY_OPTIONS.map((city) => (
                  <button
                    key={city}
                    type="button"
                    className="apm-loc-opt"
                    onClick={() => {
                      if (!locations.includes(city)) {
                        setLocations((prev) => [...prev, city]);
                      }
                      setLocMenuOpen(false);
                    }}
                  >
                    {city}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 3. Thư giới thiệu */}
          <div>
            <div className="apm-sec-title">
              <BsPencilSquare style={{ color: "#0099cc" }} />
              <span>Thư giới thiệu</span>
            </div>
            <textarea
              className="apm-textarea"
              placeholder="Giới thiệu ngắn gọn về bản thân (điểm mạnh, điểm yếu) và lý do bạn muốn ứng tuyển vị trí này. Không bắt buộc."
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
            />
          </div>

          {/* 4. Lưu ý an toàn khi tìm việc */}
          <div>
            <button
              type="button"
              className="border-0 bg-transparent p-0 d-inline-flex align-items-center gap-2 fw-bold"
              style={{ fontSize: 13.5, color: "#334155" }}
              onClick={() => setShowSafetyNote((v) => !v)}
            >
              <BsShieldExclamation className="text-danger" />
              <span>Lưu ý an toàn khi tìm việc</span>
              {showSafetyNote ? <BsChevronUp /> : <BsChevronDown />}
            </button>

            {showSafetyNote && (
              <div
                className="mt-2 p-3 rounded-3 small text-secondary"
                style={{ background: "#fff8f6", border: "1px solid #fed7d7", lineHeight: 1.55 }}
              >
                Tuyệt đối không chuyển khoản bất kỳ khoản phí đặt cọc, phí đồng phục hay phí xét duyệt hồ sơ nào cho cá nhân/tổ chức tự xưng là nhà tuyển dụng. Hãy báo cáo ngay nếu phát hiện dấu hiệu bất thường.
              </div>
            )}
          </div>
        </div>

        {/* ===== FOOTER ===== */}
        <div className="apm-footer">
          <label className="apm-check-row">
            <input
              type="checkbox"
              checked={allowAi}
              onChange={(e) => setAllowAi(e.target.checked)}
            />
            <span>
              Cho phép hệ thống sử dụng <u>công nghệ AI</u> để phân tích độ phù hợp CV của bạn với tin này và hiển thị kết quả cho nhà tuyển dụng
            </span>
          </label>

          <label className="apm-check-row">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
            />
            <span>
              Tôi đã đọc và đồng ý với <u>&ldquo;Thỏa thuận sử dụng dữ liệu cá nhân&rdquo;</u> của Nhà tuyển dụng <span className="text-danger">*</span>
            </span>
          </label>

          <button
            type="submit"
            className="apm-submit-btn"
            disabled={submitting}
          >
            {submitting ? "Đang nộp hồ sơ..." : "Nộp hồ sơ ứng tuyển"}
          </button>
        </div>
      </form>
    </div>
  );
}
