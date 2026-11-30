import { useContext, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import {
  BsPlusLg,
  BsUpload,
  BsEye,
  BsPencilSquare,
  BsDownload,
  BsSendFill,
  BsTrash,
  BsStarFill,
  BsStar,
  BsFileEarmarkPdf,
  BsCloudArrowUp,
  BsGeoAlt,
  BsCashStack,
} from "react-icons/bs";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import resumeApi from "../../../../api/resume";
import jobApi from "../../../../api/job";
import { CandidateContext } from "../layouts/CandidateLayout";

const cvMgrCss = `
.cvm-wrap{display:grid;gap:22px}
.cvm-box{
  background:#fff;border:1px solid #e6edf5;border-radius:18px;padding:24px;
  box-shadow:0 2px 12px rgba(15,23,42,.04);
}
.cvm-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;margin-bottom:18px}
.cvm-head h4{margin:0;font-size:21px;font-weight:800;color:#0f172a}
.cvm-head p{margin:3px 0 0;font-size:13.5px;color:#64748b}
.cvm-btn-primary{
  height:38px;border-radius:999px;border:0;background:#0099cc;color:#fff;
  padding:0 18px;font-size:13.5px;font-weight:700;display:inline-flex;align-items:center;gap:7px;
  cursor:pointer;text-decoration:none;box-shadow:0 4px 12px rgba(0,153,204,.24);
}
.cvm-btn-primary:hover{background:#007ea8;color:#fff}
.cvm-btn-outline{
  height:38px;border-radius:999px;border:1.5px solid #0099cc;background:#fff;color:#0077a8;
  padding:0 16px;font-size:13.5px;font-weight:700;display:inline-flex;align-items:center;gap:7px;cursor:pointer;
}
.cvm-btn-outline:hover{background:#eef9ff}

.cvm-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:18px}
.cvm-card{
  border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;background:#fff;
  display:flex;flex-direction:column;transition:all .18s;
}
.cvm-card:hover{border-color:#0099cc;box-shadow:0 10px 24px rgba(0,153,204,.1)}
.cvm-thumb{
  background:linear-gradient(180deg,#f8fbff 0%,#eef4fa 100%);padding:16px 18px 0;
  border-bottom:1px solid #eef2f7;position:relative;height:180px;overflow:hidden;
}
.cvm-mini-sheet{
  background:#fff;border-radius:10px 10px 0 0;padding:14px 16px;height:100%;
  box-shadow:0 4px 14px rgba(15,23,42,.06);border-top:5px solid var(--cv-col,#0099cc);
}
.cvm-main-badge{
  position:absolute;top:12px;right:12px;background:#fffbeb;color:#b45309;border:1px solid #fde68a;
  border-radius:999px;padding:3px 10px;font-size:11.5px;font-weight:700;display:inline-flex;align-items:center;gap:4px;
}
.cvm-body{padding:15px 18px;display:flex;flex-direction:column;gap:10px;flex:1}
.cvm-actions{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding-top:8px;border-top:1px solid #f1f5f9}
.cvm-act{
  border:1px solid #e2e8f0;background:#f8fafc;color:#334155;border-radius:8px;
  padding:5px 10px;font-size:12.5px;font-weight:600;display:inline-flex;align-items:center;gap:5px;
  cursor:pointer;text-decoration:none;transition:all .14s;
}
.cvm-act:hover{border-color:#0099cc;color:#0077a8;background:#f0f9ff}
.cvm-act.danger:hover{border-color:#fecaca;color:#dc2626;background:#fef2f2}

.cvm-dropzone{
  border:2px dashed #bae6fd;background:#f8fdff;border-radius:14px;padding:24px;
  text-align:center;transition:all .15s;cursor:pointer;display:block;
}
.cvm-dropzone:hover{border-color:#0099cc;background:#eef9ff}

@media(max-width:860px){
  .cvm-grid{grid-template-columns:1fr}
}
`;

export default function Resume() {
  const ctx = useContext(CandidateContext) || {};
  const { openApplyModal } = ctx;
  const nav = useNavigate();

  const [apiResumes, setApiResumes] = useState([]);
  const [localResumes, setLocalResumes] = useState([]);
  const [primaryKey, setPrimaryKey] = useState(
    () => localStorage.getItem("candidate_primary_cv") || ""
  );
  const [uploadedFiles, setUploadedFiles] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("candidate_uploaded_cvs") || "[]");
    } catch {
      return [];
    }
  });
  const [suggestedJobs, setSuggestedJobs] = useState([]);

  const loadAllResumes = async () => {
    try {
      const localList = JSON.parse(localStorage.getItem("cv_saved_library") || "[]");
      setLocalResumes(Array.isArray(localList) ? localList : []);
    } catch {
      setLocalResumes([]);
    }

    try {
      const res = await resumeApi.getByCurrentCandidate();
      setApiResumes(Array.isArray(res) ? res : []);
    } catch {
      setApiResumes([]);
    }
  };

  useEffect(() => {
    loadAllResumes();
    jobApi
      .getList({ page: 1 })
      .then((res) => {
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        setSuggestedJobs(list.slice(0, 4));
      })
      .catch(() => setSuggestedJobs([]));
  }, []);

  // Gộp CV từ MySQL và CV đã lưu từ trình tạo CV trực quan (không trùng lặp)
  const mergedResumes = useMemo(() => {
    const usedBackendIds = new Set();
    const out = [];

    localResumes.forEach((loc) => {
      if (loc.resumeId) usedBackendIds.add(Number(loc.resumeId));
      out.push({
        key: loc.slug,
        id: loc.resumeId || null,
        slug: loc.slug,
        title: loc.title || "CV chưa đặt tên",
        fullname: loc.fullname || "Ứng viên",
        jobTitle: loc.jobTitle || "Hồ sơ ứng tuyển",
        color: loc.color || "#0099cc",
        created_at: loc.created_at,
        updated_at: loc.updated_at,
        rawItem: { id: loc.resumeId || loc.slug, title: loc.title },
      });
    });

    apiResumes.forEach((r) => {
      if (usedBackendIds.has(Number(r.id))) return;
      out.push({
        key: `resume_${r.id}`,
        id: r.id,
        slug: `resume_${r.id}`,
        title: r.title || `CV #${r.id}`,
        fullname: r.fullname || "Ứng viên",
        jobTitle: r.title || "CV trực tuyến",
        color: "#0099cc",
        created_at: r.created_at,
        updated_at: r.updated_at,
        rawItem: r,
      });
    });

    return out;
  }, [localResumes, apiResumes]);

  const handleSetPrimary = (key) => {
    setPrimaryKey(key);
    localStorage.setItem("candidate_primary_cv", key);
    toast.success("Đã đặt làm CV chính để nhận gợi ý việc làm!");
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Bạn có chắc muốn xóa "${item.title}"?`)) return;
    try {
      if (item.id && !isNaN(Number(item.id))) {
        await resumeApi.destroy(item.id);
      }
    } catch {}

    try {
      const nextLocal = localResumes.filter(
        (x) => x.slug !== item.slug && Number(x.resumeId) !== Number(item.id)
      );
      localStorage.setItem("cv_saved_library", JSON.stringify(nextLocal));
      localStorage.removeItem(`cv_draft_${item.slug}`);
    } catch {}

    toast.success("Đã xóa CV thành công!");
    loadAllResumes();
  };

  const handleUploadFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const entry = {
      id: `up_${Date.now()}`,
      name: file.name,
      size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      uploadedAt: dayjs().format("HH:mm DD/MM/YYYY"),
    };
    const next = [entry, ...uploadedFiles];
    setUploadedFiles(next);
    localStorage.setItem("candidate_uploaded_cvs", JSON.stringify(next));
    toast.success(`Đã tải lên CV: ${file.name}`);
    e.target.value = "";
  };

  const handleDeleteUploaded = (id) => {
    const next = uploadedFiles.filter((f) => f.id !== id);
    setUploadedFiles(next);
    localStorage.setItem("candidate_uploaded_cvs", JSON.stringify(next));
    toast.info("Đã xóa file CV tải lên");
  };

  return (
    <div className="cvm-wrap">
      <style>{cvMgrCss}</style>

      {/* ===== KHỐI 1: CV ĐÃ TẠO TRÊN HỆ THỐNG ===== */}
      <div className="cvm-box">
        <div className="cvm-head">
          <div>
            <h4>CV đã tạo trên hệ thống ({mergedResumes.length})</h4>
            <p>
              Chỉnh sửa trực tuyến, tải xuống PDF chuẩn ATS và sử dụng để ứng tuyển nhanh chỉ với 1 cú nhấp.
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/mau-cv" className="cvm-btn-primary">
              <BsPlusLg /> Tạo CV mới
            </Link>
          </div>
        </div>

        {mergedResumes.length === 0 ? (
          <div
            className="text-center py-5 px-3 rounded-4"
            style={{ border: "1px dashed #cbd5e1", background: "#fbfdff" }}
          >
            <div
              className="mx-auto mb-3 rounded-circle d-grid place-items-center"
              style={{ width: 64, height: 64, background: "#e7f4fb", color: "#0099cc", fontSize: 26 }}
            >
              <BsFileEarmarkPdf />
            </div>
            <h5 className="fw-bold mb-1">Bạn chưa tạo CV nào</h5>
            <p className="text-muted small mb-3">
              Chọn ngay một trong 10 mẫu CV chuẩn 2026 để gây ấn tượng với nhà tuyển dụng.
            </p>
            <Link to="/mau-cv" className="cvm-btn-primary">
              <BsPlusLg /> Khám phá mẫu CV &amp; Tạo ngay
            </Link>
          </div>
        ) : (
          <div className="cvm-grid">
            {mergedResumes.map((item, index) => {
              const isMain = primaryKey ? primaryKey === item.key : index === 0;
              return (
                <div key={item.key} className="cvm-card">
                  <div className="cvm-thumb">
                    {isMain && (
                      <span className="cvm-main-badge">
                        <BsStarFill /> CV chính
                      </span>
                    )}
                    <div
                      className="cvm-mini-sheet"
                      style={{ "--cv-col": item.color }}
                      onClick={() => nav(`/cv/${item.slug}/da-luu?type=edit`)}
                    >
                      <div className="fw-bold text-dark" style={{ fontSize: 15 }}>
                        {item.fullname}
                      </div>
                      <div className="fw-semibold mb-2" style={{ fontSize: 12, color: item.color }}>
                        {item.jobTitle}
                      </div>
                      <div className="rounded mb-2" style={{ height: 5, width: "85%", background: "#e2e8f0" }} />
                      <div className="rounded mb-2" style={{ height: 5, width: "70%", background: "#e2e8f0" }} />
                      <div className="rounded mb-3" style={{ height: 5, width: "92%", background: "#f1f5f9" }} />
                      <div className="d-flex gap-2">
                        <span className="badge bg-light text-secondary border">Kinh nghiệm</span>
                        <span className="badge bg-light text-secondary border">Kỹ năng</span>
                        <span className="badge bg-light text-secondary border">Học vấn</span>
                      </div>
                    </div>
                  </div>

                  <div className="cvm-body">
                    <div className="d-flex align-items-start justify-content-between gap-2">
                      <div>
                        <Link
                          to={`/cv/${item.slug}/da-luu?type=edit`}
                          className="fw-bold text-dark text-decoration-none d-block"
                          style={{ fontSize: 15.5 }}
                        >
                          {item.title}
                        </Link>
                        <small className="text-muted">
                          Cập nhật: {dayjs(item.updated_at || item.created_at).format("HH:mm DD/MM/YYYY")}
                        </small>
                      </div>

                      {!isMain && (
                        <button
                          type="button"
                          className="btn btn-sm btn-link text-decoration-none p-0 small"
                          style={{ color: "#0099cc" }}
                          onClick={() => handleSetPrimary(item.key)}
                          title="Đặt làm CV chính"
                        >
                          <BsStar className="me-1" /> Đặt CV chính
                        </button>
                      )}
                    </div>

                    <div className="cvm-actions">
                      <Link
                        to={`/cv/${item.slug}/chinh-sua?mode=edit`}
                        className="cvm-act"
                      >
                        <BsPencilSquare /> Chỉnh sửa
                      </Link>
                      <Link
                        to={`/cv/${item.slug}/da-luu?type=edit`}
                        className="cvm-act"
                      >
                        <BsEye /> Xem CV
                      </Link>
                      <Link
                        to={`/cv/${item.slug}/da-luu?download=1`}
                        className="cvm-act"
                      >
                        <BsDownload /> Tải PDF
                      </Link>
                      {openApplyModal && (
                        <button
                          type="button"
                          className="cvm-act"
                          onClick={() => openApplyModal(item.rawItem)}
                        >
                          <BsSendFill className="text-success" /> Ứng tuyển
                        </button>
                      )}
                      <button
                        type="button"
                        className="cvm-act danger ms-auto"
                        onClick={() => handleDelete(item)}
                        title="Xóa CV"
                      >
                        <BsTrash />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ===== KHỐI 2: CV ĐÃ TẢI LÊN TỪ MÁY TÍNH ===== */}
      <div className="cvm-box">
        <div className="cvm-head">
          <div>
            <h4>CV đã tải lên ({uploadedFiles.length})</h4>
            <p>Lưu trữ sẵn các bản CV PDF / Word có sẵn trên máy tính của bạn</p>
          </div>
          <label className="cvm-btn-outline">
            <BsUpload /> Tải CV lên
            <input type="file" accept=".pdf,.doc,.docx" hidden onChange={handleUploadFile} />
          </label>
        </div>

        <label className="cvm-dropzone mb-3">
          <BsCloudArrowUp style={{ fontSize: 32, color: "#0099cc" }} />
          <div className="fw-bold text-dark mt-1">
            Nhấp để chọn tệp CV từ máy tính (.pdf, .doc, .docx)
          </div>
          <small className="text-muted">Dung lượng tối đa 5MB • Hỗ trợ đọc từ khóa chuẩn ATS</small>
          <input type="file" accept=".pdf,.doc,.docx" hidden onChange={handleUploadFile} />
        </label>

        {uploadedFiles.length > 0 && (
          <div className="d-grid gap-2">
            {uploadedFiles.map((f) => (
              <div
                key={f.id}
                className="d-flex align-items-center justify-content-between p-3 rounded-3 border bg-light bg-opacity-50"
              >
                <div className="d-flex align-items-center gap-3">
                  <BsFileEarmarkPdf className="fs-4 text-danger flex-shrink-0" />
                  <div>
                    <div className="fw-semibold text-dark">{f.name}</div>
                    <small className="text-muted">
                      {f.size} • Tải lên lúc {f.uploadedAt}
                    </small>
                  </div>
                </div>
                <button
                  type="button"
                  className="cvm-act danger"
                  onClick={() => handleDeleteUploaded(f.id)}
                >
                  <BsTrash /> Xóa
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ===== KHỐI 3: VIỆC LÀM PHÙ HỢP VỚI HỒ SƠ ===== */}
      {suggestedJobs.length > 0 && (
        <div className="cvm-box">
          <div className="cvm-head mb-3">
            <div>
              <h4>Việc làm bạn có thể quan tâm</h4>
              <p>Gợi ý tự động dựa trên CV chính của bạn</p>
            </div>
            <Link to="/viec-lam" className="cvm-btn-outline">
              Khám phá thêm
            </Link>
          </div>

          <div className="row g-3">
            {suggestedJobs.map((job) => (
              <div key={job.id} className="col-md-6">
                <div className="p-3 rounded-4 border h-100 d-flex flex-column justify-content-between">
                  <div>
                    <Link
                      to={`/viec-lam/${job.id}`}
                      className="fw-bold text-dark text-decoration-none d-block mb-1"
                    >
                      {job.jname}
                    </Link>
                    <div className="small text-muted mb-2">{job.employer?.name}</div>
                  </div>
                  <div className="d-flex align-items-center justify-content-between small text-secondary pt-2 border-top">
                    <span>
                      <BsCashStack className="me-1 text-primary" />
                      {job.min_salary && job.max_salary
                        ? `${job.min_salary} - ${job.max_salary} triệu`
                        : "Thỏa thuận"}
                    </span>
                    <span>
                      <BsGeoAlt className="me-1" />
                      {job.locations?.[0]?.name || "Toàn quốc"}
                    </span>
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
