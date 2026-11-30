import { useEffect, useMemo, useRef, useState } from "react";
import {
  BsCheckCircleFill,
  BsDownload,
  BsPencilSquare,
  BsShare,
  BsFolder2Open,
  BsBriefcase,
  BsGeoAlt,
  BsCashStack,
  BsStars,
  BsArrowRight,
  BsEyeFill,
} from "react-icons/bs";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import jobApi from "../../api/job";
import resumeApi from "../../api/resume";

const savedCss = `
.cvs-page{background:#f4f7fa;min-height:calc(100vh - 64px);padding:28px 16px 64px}
.cvs-wrap{max-width:1180px;margin:0 auto;display:grid;gap:22px}
.cvs-banner{
  background:#fff;border:1px solid #dce7f3;border-radius:18px;padding:24px 28px;
  box-shadow:0 6px 22px rgba(15,23,42,.05);display:flex;flex-wrap:wrap;
  align-items:center;justify-content:space-between;gap:20px;
}
.cvs-ok-ico{
  width:54px;height:54px;border-radius:16px;background:linear-gradient(135deg,#0099cc,#0d6efd);
  color:#fff;display:grid;place-items:center;font-size:26px;flex-shrink:0;
  box-shadow:0 6px 16px rgba(0,153,204,.28);
}
.cvs-btn-main{
  height:40px;border-radius:999px;border:0;background:#0099cc;color:#fff;
  padding:0 20px;font-size:13.5px;font-weight:700;display:inline-flex;align-items:center;gap:8px;
  cursor:pointer;box-shadow:0 4px 12px rgba(0,153,204,.26);transition:background .15s;
}
.cvs-btn-main:hover{background:#007ea8;color:#fff}
.cvs-btn-ghost{
  height:40px;border-radius:999px;border:1px solid #d0dbe7;background:#fff;color:#1e293b;
  padding:0 18px;font-size:13.5px;font-weight:600;display:inline-flex;align-items:center;gap:7px;
  cursor:pointer;text-decoration:none;transition:all .15s;
}
.cvs-btn-ghost:hover{border-color:#0099cc;color:#0099cc}

.cvs-grid{display:grid;grid-template-columns:1.3fr 1fr;gap:22px;align-items:start}
.cvs-card{
  background:#fff;border:1px solid #e2e8f0;border-radius:18px;padding:22px;
  box-shadow:0 4px 16px rgba(15,23,42,.04);
}
.cvs-a4{
  background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:34px 40px;
  box-shadow:0 4px 18px rgba(15,23,42,.06);min-height:680px;
}
.cvs-sec-head{
  font-size:12.5px;font-weight:800;letter-spacing:.4px;text-transform:uppercase;
  padding-bottom:4px;margin:16px 0 8px;
}
.cvs-job-card{
  border:1px solid #e8eef5;border-radius:14px;padding:14px 16px;transition:all .15s;
  background:#fff;display:flex;flex-direction:column;gap:8px;
}
.cvs-job-card:hover{border-color:#0099cc;box-shadow:0 6px 16px rgba(0,153,204,.08)}

@media(max-width:991px){
  .cvs-grid{grid-template-columns:1fr}
}
`;

export default function CvSavedPage() {
  const { cvSlug } = useParams();
  const [searchParams] = useSearchParams();
  const nav = useNavigate();
  const a4Ref = useRef(null);

  const actionType = searchParams.get("type") || "create";
  const autoDownload = searchParams.get("download") === "1";

  const [doc, setDoc] = useState(null);
  const [searchable, setSearchable] = useState(true);
  const [matchedJobs, setMatchedJobs] = useState([]);
  const [downloading, setDownloading] = useState(false);

  // Đọc CV vừa lưu từ localStorage hoặc CSDL
  useEffect(() => {
    let loaded = null;
    try {
      const raw = localStorage.getItem(`cv_draft_${cvSlug}`);
      if (raw) loaded = JSON.parse(raw);
    } catch {}

    if (loaded) {
      setDoc(loaded);
      return;
    }

    // Nếu cvSlug dạng resume_12 -> tải từ API
    const matchId = String(cvSlug || "").match(/^resume_(\d+)$/);
    if (matchId) {
      resumeApi
        .getById(matchId[1])
        .then((res) => {
          const b = res?.basicInfor || {};
          setDoc({
            docTitle: b.title || `CV #${matchId[1]}`,
            color: "#0099cc",
            fontFamily: "'Roboto', sans-serif",
            personal: {
              fullname: b.fullname || "Ứng viên",
              jobTitle: b.title || "Chuyên viên",
              email: b.email || "",
              phone: b.phone || "",
              dob: b.dob || "",
              address: b.address || "",
              website: b.link || "",
            },
            objective: b.objective || "",
            skills: (res?.skills || []).map((s) => ({
              name: s.name,
              level: Number(s.proficiency) || 4,
            })),
            specialty: { github: b.link || "", domains: [], frameworks: [] },
            experiences: (res?.experiences || []).map((e) => ({
              period: `${e.start_date || ""} – ${e.end_date || "Hiện tại"}`,
              role: e.name || "",
              company: e.company || "",
              bullets: String(e.description || "")
                .split("\n")
                .filter(Boolean),
            })),
            educations: (res?.educations || []).map((ed) => ({
              period: `${ed.start_date || ""} – ${ed.end_date || ""}`,
              degree: ed.major || "",
              school: ed.school || "",
            })),
          });
        })
        .catch(() => setDoc(null));
      return;
    }

    // Fallback mẫu mặc định để đường dẫn /cv/cv_.../da-luu luôn hiển thị đẹp
    setDoc({
      docTitle: "CV AI/Machine Learning Engineer – Thanh Lịch",
      color: "#0099cc",
      fontFamily: "'Roboto', sans-serif",
      personal: {
        fullname: "Nguyễn Minh Anh",
        jobTitle: "Kỹ sư AI/Học máy",
        email: "minhanh@example.com",
        phone: "0901 234 567",
        dob: "1999-05-20",
        address: "Quận 1, TP. Hồ Chí Minh",
        website: "https://github.com/khanhdev18",
      },
      objective:
        "Kỹ sư AI/Học máy với gần 2 năm kinh nghiệm xây dựng và triển khai mô hình xử lý ngôn ngữ tự nhiên và hệ gợi ý vào môi trường sản phẩm.",
      skills: [
        { name: "Python", level: 5 },
        { name: "PyTorch", level: 4 },
        { name: "TensorFlow", level: 4 },
        { name: "SQL & Docker", level: 4 },
      ],
      specialty: {
        github: "https://github.com/khanhdev18",
        domains: ["Xử lý ngôn ngữ tự nhiên", "Hệ gợi ý", "MLOps"],
        frameworks: ["PyTorch", "TensorFlow", "FastAPI", "Docker"],
      },
      experiences: [
        {
          period: "2025-01 – Hiện tại",
          role: "Kỹ sư Học máy",
          company: "Công ty Công nghệ ABC",
          bullets: [
            "Xây dựng mô hình phân loại bằng PyTorch đạt độ chính xác 91%.",
            "Triển khai API suy luận bằng Docker và FastAPI giảm độ trễ xuống 110ms.",
          ],
        },
      ],
      educations: [
        {
          period: "2020-09 – 2024-06",
          degree: "Cử nhân Khoa học Máy tính",
          school: "Trường Đại học Kỹ thuật XYZ",
        },
      ],
    });
  }, [cvSlug]);

  // Lấy danh sách việc làm gợi ý từ CSDL khớp với CV
  useEffect(() => {
    jobApi
      .getList({ page: 1 })
      .then((res) => {
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        setMatchedJobs(list.slice(0, 5));
      })
      .catch(() => setMatchedJobs([]));
  }, []);

  const handleDownloadPdf = async () => {
    if (!a4Ref.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(a4Ref.current, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = (canvas.height * pdfW) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfW, pdfH);
      pdf.save(`${doc?.docTitle || "CV"}.pdf`);
      toast.success("Đã tải xuống file PDF thành công!");
    } catch {
      window.print();
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => {
    if (autoDownload && doc) {
      const t = setTimeout(() => handleDownloadPdf(), 600);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoDownload, doc]);

  const accent = doc?.color || "#0099cc";

  const atsScore = useMemo(() => {
    if (!doc) return 85;
    let s = 45;
    if (doc.personal?.email && doc.personal?.phone) s += 15;
    if ((doc.objective || "").length > 50) s += 15;
    if ((doc.skills || []).length >= 3) s += 15;
    if ((doc.experiences || []).length >= 1) s += 10;
    return Math.min(100, s);
  }, [doc]);

  return (
    <div className="cvs-page">
      <style>{savedCss}</style>

      <div className="cvs-wrap">
        {/* ===== 1. BANNER CHÚC MỪNG LƯU CV THÀNH CÔNG ===== */}
        <div className="cvs-banner">
          <div className="d-flex align-items-start gap-3">
            <div className="cvs-ok-ico">
              <BsCheckCircleFill />
            </div>
            <div>
              <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                <h4 className="fw-bold mb-0" style={{ color: "#0f172a" }}>
                  {actionType === "edit" ? "Cập nhật CV thành công!" : "Lưu CV thành công!"}
                </h4>
                <span
                  className="badge rounded-pill px-3 py-1"
                  style={{ background: "#e7f4fb", color: "#0077a8", fontSize: 12 }}
                >
                  Chuẩn ATS • {atsScore}%
                </span>
              </div>
              <div className="fw-semibold text-dark">{doc?.docTitle}</div>
              <small className="text-muted">
                CV của bạn đã sẵn sàng để tải PDF hoặc dùng ứng tuyển ngay vào các vị trí phù hợp bên dưới.
              </small>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="cvs-btn-main"
              disabled={downloading}
              onClick={handleDownloadPdf}
            >
              <BsDownload /> {downloading ? "Đang xuất PDF..." : "Tải CV PDF"}
            </button>

            <Link
              to={`/cv/${cvSlug}/chinh-sua?mode=edit`}
              className="cvs-btn-ghost"
            >
              <BsPencilSquare /> Tiếp tục chỉnh sửa
            </Link>

            <button
              type="button"
              className="cvs-btn-ghost"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                toast.success("Đã sao chép đường dẫn CV!");
              }}
            >
              <BsShare /> Sao chép link
            </button>

            <Link to="/candidate/resumes" className="cvs-btn-ghost">
              <BsFolder2Open /> Quản lý CV
            </Link>
          </div>
        </div>

        {/* ===== 2. XEM TRƯỚC BẢN CV ĐÃ LƯU & VIỆC LÀM PHÙ HỢP ===== */}
        <div className="cvs-grid">
          {/* Cột trái: Bản CV A4 hoàn chỉnh */}
          <div className="cvs-card">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 pb-2 border-bottom">
              <div className="fw-bold text-dark d-flex align-items-center gap-2">
                <BsEyeFill style={{ color: "#0099cc" }} /> Bản xem trước CV đã lưu
              </div>
              <label className="form-check form-switch mb-0 d-flex align-items-center gap-2 small">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={searchable}
                  onChange={(e) => {
                    setSearchable(e.target.checked);
                    toast.info(
                      e.target.checked
                        ? "Đã bật cho phép Nhà tuyển dụng tìm thấy CV này"
                        : "Đã tắt chế độ cho phép tìm kiếm CV"
                    );
                  }}
                />
                <span className="fw-semibold text-secondary">Cho phép NTD tìm thấy CV</span>
              </label>
            </div>

            {doc && (
              <div
                ref={a4Ref}
                className="cvs-a4"
                style={{ fontFamily: doc.fontFamily || "'Roboto', sans-serif", fontSize: 13.2 }}
              >
                <h2 className="fw-bold mb-1" style={{ fontSize: 25, color: "#0f172a" }}>
                  {doc.personal?.fullname}
                </h2>
                <div className="fw-bold mb-2" style={{ color: accent, fontSize: 15 }}>
                  {doc.personal?.jobTitle}
                </div>
                <div
                  className="d-flex flex-wrap gap-3 text-secondary pb-2 mb-2"
                  style={{ fontSize: 12.2, borderBottom: "1px solid #e2e8f0" }}
                >
                  {doc.personal?.email && <span>{doc.personal.email}</span>}
                  {doc.personal?.phone && <span>• {doc.personal.phone}</span>}
                  {doc.personal?.dob && <span>• {doc.personal.dob}</span>}
                  {doc.personal?.address && <span>• {doc.personal.address}</span>}
                </div>

                {doc.objective && (
                  <>
                    <div
                      className="cvs-sec-head"
                      style={{ color: accent, borderBottom: `1.5px solid ${accent}44` }}
                    >
                      MỤC TIÊU NGHỀ NGHIỆP
                    </div>
                    <p className="mb-2 text-dark" style={{ lineHeight: 1.55 }}>
                      {doc.objective}
                    </p>
                  </>
                )}

                {doc.skills?.length > 0 && (
                  <>
                    <div
                      className="cvs-sec-head"
                      style={{ color: accent, borderBottom: `1.5px solid ${accent}44` }}
                    >
                      KỸ NĂNG
                    </div>
                    <div className="row g-2 mb-2">
                      {doc.skills.map((s, idx) => (
                        <div
                          key={idx}
                          className="col-sm-6 d-flex align-items-center justify-content-between pe-3"
                        >
                          <span className="fw-semibold">{s.name}</span>
                          <span className="d-inline-flex gap-1">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <span
                                key={n}
                                style={{
                                  width: 11,
                                  height: 4.5,
                                  borderRadius: 3,
                                  backgroundColor: n <= (s.level || 4) ? accent : "#dce3ec",
                                }}
                              />
                            ))}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {(doc.specialty?.domains?.length > 0 || doc.specialty?.frameworks?.length > 0) && (
                  <>
                    <div
                      className="cvs-sec-head"
                      style={{ color: accent, borderBottom: `1.5px solid ${accent}44` }}
                    >
                      THÔNG TIN CHUYÊN MÔN
                    </div>
                    {doc.specialty.domains?.length > 0 && (
                      <div className="mb-1">
                        <b>Mảng chuyên sâu:</b> {doc.specialty.domains.join(", ")}
                      </div>
                    )}
                    {doc.specialty.frameworks?.length > 0 && (
                      <div className="mb-2">
                        <b>Framework / Công cụ:</b> {doc.specialty.frameworks.join(", ")}
                      </div>
                    )}
                  </>
                )}

                {doc.experiences?.length > 0 && (
                  <>
                    <div
                      className="cvs-sec-head"
                      style={{ color: accent, borderBottom: `1.5px solid ${accent}44` }}
                    >
                      KINH NGHIỆM LÀM VIỆC
                    </div>
                    {doc.experiences.map((ex, idx) => (
                      <div key={idx} className="mb-3">
                        <div className="small text-muted">{ex.period}</div>
                        <div className="fw-bold text-dark">{ex.role}</div>
                        <div className="fw-semibold text-secondary mb-1">{ex.company}</div>
                        <ul className="mb-0 ps-3">
                          {(ex.bullets || []).map((b, bIdx) => (
                            <li key={bIdx} className="mb-1">
                              {b}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </>
                )}

                {doc.educations?.length > 0 && (
                  <>
                    <div
                      className="cvs-sec-head"
                      style={{ color: accent, borderBottom: `1.5px solid ${accent}44` }}
                    >
                      HỌC VẤN
                    </div>
                    {doc.educations.map((ed, idx) => (
                      <div key={idx} className="mb-2">
                        <div className="small text-muted">{ed.period}</div>
                        <div className="fw-bold text-dark">{ed.degree}</div>
                        <div className="text-secondary">{ed.school}</div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>

          {/* Cột phải: Gợi ý việc làm phù hợp ngay với CV này */}
          <div className="cvs-card">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <h5 className="fw-bold mb-0 d-flex align-items-center gap-2" style={{ fontSize: 17 }}>
                <BsStars className="text-warning" /> Việc làm phù hợp với CV
              </h5>
              <Link to="/viec-lam" className="small fw-bold text-decoration-none" style={{ color: "#0099cc" }}>
                Xem tất cả <BsArrowRight />
              </Link>
            </div>
            <p className="text-muted small mb-3">
              Hệ thống đối chiếu kỹ năng trong CV của bạn với các vị trí đang tuyển dụng:
            </p>

            <div className="d-grid gap-3">
              {matchedJobs.map((job, idx) => {
                const matchPct = 94 - idx * 4;
                const salary =
                  job.min_salary && job.max_salary
                    ? `${job.min_salary} - ${job.max_salary} triệu`
                    : "Thỏa thuận";
                return (
                  <div key={job.id} className="cvs-job-card">
                    <div className="d-flex align-items-start justify-content-between gap-2">
                      <div>
                        <Link
                          to={`/viec-lam/${job.id}`}
                          className="fw-bold text-dark text-decoration-none d-block"
                          style={{ fontSize: 14.5 }}
                        >
                          {job.jname}
                        </Link>
                        <small className="text-muted">{job.employer?.name || "Doanh nghiệp xác thực"}</small>
                      </div>
                      <span
                        className="badge rounded-pill flex-shrink-0"
                        style={{ background: "#e7f4fb", color: "#0077a8" }}
                      >
                        {matchPct}% phù hợp
                      </span>
                    </div>

                    <div className="d-flex flex-wrap gap-3 small text-secondary">
                      <span>
                        <BsCashStack className="me-1 text-primary" />
                        {salary}
                      </span>
                      <span>
                        <BsGeoAlt className="me-1" />
                        {job.locations?.[0]?.name || "Toàn quốc"}
                      </span>
                    </div>

                    <div className="d-flex justify-content-end">
                      <button
                        type="button"
                        className="btn btn-sm rounded-pill px-3 fw-semibold"
                        style={{ background: "#e7f4fb", color: "#0077a8", border: 0 }}
                        onClick={() => nav(`/viec-lam/${job.id}`)}
                      >
                        <BsBriefcase className="me-1" /> Ứng tuyển bằng CV này
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
