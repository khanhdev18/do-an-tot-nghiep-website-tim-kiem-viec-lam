import { useContext, useEffect, useState } from "react";
import { BsFileEarmarkText, BsCheckCircleFill, BsEye, BsStars, BsTranslate } from "react-icons/bs";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { AppContext } from "../../App";

const CATEGORIES = [
  "Tất cả",
  "Hiện đại",
  "Đơn giản",
  "Chuyên nghiệp",
  "Chuẩn ATS",
  "Công nghệ thông tin",
  "Marketing",
  "Kinh doanh",
  "Kế toán",
];

const TEMPLATES = [
  {
    id: "hien-dai",
    name: "Hiện đại Pro",
    category: "Hiện đại",
    lang: "vi",
    layout: "2 cột",
    color: "#0099cc",
    badge: "Phổ biến nhất",
    desc: "Bố cục 2 cột cân đối, làm nổi bật kỹ năng chuyên môn và kinh nghiệm thực tế.",
  },
  {
    id: "than-thien-ats",
    name: "Chuẩn ATS Tối ưu",
    category: "Chuẩn ATS",
    lang: "vi",
    layout: "1 cột",
    color: "#0d6efd",
    badge: "Chuẩn ATS 100%",
    desc: "Thiết kế 1 cột sạch sẽ giúp hệ thống quét từ khóa tuyển dụng đọc chính xác tuyệt đối.",
  },
  {
    id: "cong-nghe-thong-tin",
    name: "IT Developer Tech",
    category: "Công nghệ thông tin",
    lang: "vi",
    layout: "2 cột",
    color: "#007399",
    badge: "Dành cho IT",
    desc: "Tối ưu cho lập trình viên với khu vực Tech Stack, GitHub, dự án nổi bật.",
  },
  {
    id: "toi-gian",
    name: "Tối giản Thanh lịch",
    category: "Đơn giản",
    lang: "vi",
    layout: "1 cột",
    color: "#334155",
    badge: "Tinh gọn",
    desc: "Ít chi tiết rườm rà, tập trung hoàn toàn vào thành tích và con số biết nói.",
  },
  {
    id: "chuyen-nghiep",
    name: "Chuyên nghiệp Senior",
    category: "Chuyên nghiệp",
    lang: "vi",
    layout: "2 cột",
    color: "#0a58ca",
    badge: "Quản lý / Senior",
    desc: "Phong cách doanh nghiệp chững chạc, phù hợp vị trí Trưởng nhóm, Quản lý.",
  },
  {
    id: "marketing",
    name: "Sáng tạo Marketing",
    category: "Marketing",
    lang: "vi",
    layout: "2 cột",
    color: "#0099cc",
    badge: "Header nổi bật",
    desc: "Tạo ấn tượng thị giác mạnh ngay từ phần đầu cho vị trí Content, Digital Marketing.",
  },
  {
    id: "kinh-doanh",
    name: "Kinh doanh / Sales B2B",
    category: "Kinh doanh",
    lang: "vi",
    layout: "2 cột",
    color: "#198754",
    badge: "Tăng tỷ lệ chốt",
    desc: "Nhấn mạnh chỉ số KPI, doanh số đạt được và kỹ năng giao tiếp, đàm phán.",
  },
  {
    id: "ke-toan",
    name: "Tài chính / Kế toán",
    category: "Kế toán",
    lang: "vi",
    layout: "1 cột",
    color: "#1e3a8a",
    badge: "Rõ ràng",
    desc: "Trình bày rành mạch bằng cấp, chứng chỉ hành nghề và kinh nghiệm kiểm toán.",
  },
  {
    id: "en-modern",
    name: "Modern English ATS",
    category: "Chuẩn ATS",
    lang: "en",
    layout: "1 cột",
    color: "#0099cc",
    badge: "English CV",
    desc: "Mẫu CV tiếng Anh chuẩn quốc tế, phù hợp ứng tuyển tập đoàn đa quốc gia.",
  },
];

function CvTemplates() {
  const nav = useNavigate();
  const { setCurrentPage } = useContext(AppContext);
  const isAuth = useSelector((state) => state.candAuth.isAuth);

  const [selectedCat, setSelectedCat] = useState("Tất cả");
  const [selectedLang, setSelectedLang] = useState("all");
  const [previewTpl, setPreviewTpl] = useState(null);

  useEffect(() => {
    setCurrentPage("cv-templates");
    window.scrollTo(0, 0);
  }, [setCurrentPage]);

  const filtered = TEMPLATES.filter((t) => {
    const matchCat = selectedCat === "Tất cả" || t.category === selectedCat;
    const matchLang = selectedLang === "all" || t.lang === selectedLang;
    return matchCat && matchLang;
  });

  const handleUseTemplate = () => {
    if (!isAuth) {
      alert("Vui lòng đăng nhập tài khoản ứng viên để tạo và lưu CV!");
      return;
    }
    nav("/candidate/resumes/create");
  };

  return (
    <div className="pb-5">
      {/* Header Banner */}
      <div
        className="text-white py-5 px-3"
        style={{
          background: "linear-gradient(135deg, #007399 0%, #0099cc 55%, #0d6efd 100%)",
        }}
      >
        <div className="container text-center">
          <span className="badge bg-white text-main px-3 py-2 rounded-pill fw-bold mb-2">
            <BsStars className="me-1 text-warning" /> Thư viện Mẫu CV chuẩn ATS
          </span>
          <h2 className="fw-bold mb-2">Chọn mẫu CV chuyên nghiệp &amp; Tạo CV miễn phí</h2>
          <p className="opacity-75 mx-auto mb-0" style={{ maxWidth: "660px" }}>
            Các mẫu CV được thiết kế chuẩn mực theo từng ngành nghề, giúp đồng bộ tự động kỹ năng và kinh nghiệm từ hồ sơ của bạn.
          </p>
        </div>
      </div>

      <div className="container mt-4">
        {/* Bộ lọc ngôn ngữ + danh mục */}
        <div className="bg-white p-3 rounded-4 shadow-sm border mb-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
            <div className="d-flex align-items-center gap-2">
              <BsTranslate className="text-main fs-5" />
              <span className="fw-bold small">Ngôn ngữ:</span>
              <button
                type="button"
                className={`btn btn-sm rounded-pill px-3 ${selectedLang === "all" ? "bg-main text-white" : "btn-light border"
                  }`}
                onClick={() => setSelectedLang("all")}
              >
                Tất cả
              </button>
              <button
                type="button"
                className={`btn btn-sm rounded-pill px-3 ${selectedLang === "vi" ? "bg-main text-white" : "btn-light border"
                  }`}
                onClick={() => setSelectedLang("vi")}
              >
                Tiếng Việt
              </button>
              <button
                type="button"
                className={`btn btn-sm rounded-pill px-3 ${selectedLang === "en" ? "bg-main text-white" : "btn-light border"
                  }`}
                onClick={() => setSelectedLang("en")}
              >
                Tiếng Anh
              </button>
            </div>
            <Link to="/candidate/resumes" className="btn btn-sm btn-outline-primary rounded-pill px-3" style={{ borderColor: "#0099cc", color: "#0099cc" }}>
              <BsFileEarmarkText className="me-1" /> Quản lý CV của tôi
            </Link>
          </div>

          <div className="d-flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`btn btn-sm rounded-pill px-3 ${selectedCat === cat ? "bg-main text-white" : "btn-outline-secondary"
                  }`}
                onClick={() => setSelectedCat(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Lưới Mẫu CV */}
        <div className="row g-4">
          {filtered.map((tpl) => (
            <div className="col-md-6 col-lg-4" key={tpl.id}>
              <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden">
                {/* Preview trực quan thu nhỏ */}
                <div className="p-3 bg-light border-bottom position-relative">
                  <span
                    className="badge position-absolute top-0 end-0 m-3 text-white"
                    style={{ backgroundColor: tpl.color }}
                  >
                    {tpl.badge}
                  </span>
                  <div
                    className="bg-white rounded-3 shadow-sm p-3 mx-auto"
                    style={{ height: "210px", borderTop: `6px solid ${tpl.color}` }}
                  >
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <div
                        className="rounded-circle"
                        style={{ width: "34px", height: "34px", backgroundColor: tpl.color, opacity: 0.2 }}
                      />
                      <div className="flex-grow-1">
                        <div className="rounded" style={{ height: "10px", width: "60%", backgroundColor: tpl.color }} />
                        <div className="rounded bg-secondary opacity-25 mt-1" style={{ height: "7px", width: "40%" }} />
                      </div>
                    </div>
                    {tpl.layout === "2 cột" ? (
                      <div className="row g-2 mt-2">
                        <div className="col-4">
                          <div className="rounded p-2 bg-light" style={{ height: "120px" }}>
                            <div className="rounded mb-2" style={{ height: "6px", width: "80%", backgroundColor: tpl.color }} />
                            <div className="rounded bg-secondary opacity-25 mb-1" style={{ height: "5px", width: "90%" }} />
                            <div className="rounded bg-secondary opacity-25 mb-1" style={{ height: "5px", width: "70%" }} />
                            <div className="rounded bg-secondary opacity-25" style={{ height: "5px", width: "85%" }} />
                          </div>
                        </div>
                        <div className="col-8">
                          <div className="rounded mb-2" style={{ height: "7px", width: "50%", backgroundColor: tpl.color }} />
                          <div className="rounded bg-secondary opacity-25 mb-1" style={{ height: "6px", width: "100%" }} />
                          <div className="rounded bg-secondary opacity-25 mb-3" style={{ height: "6px", width: "85%" }} />
                          <div className="rounded mb-2" style={{ height: "7px", width: "45%", backgroundColor: tpl.color }} />
                          <div className="rounded bg-secondary opacity-25 mb-1" style={{ height: "6px", width: "95%" }} />
                          <div className="rounded bg-secondary opacity-25" style={{ height: "6px", width: "75%" }} />
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3">
                        <div className="rounded mb-2" style={{ height: "7px", width: "35%", backgroundColor: tpl.color }} />
                        <div className="rounded bg-secondary opacity-25 mb-1" style={{ height: "6px", width: "100%" }} />
                        <div className="rounded bg-secondary opacity-25 mb-3" style={{ height: "6px", width: "90%" }} />
                        <div className="rounded mb-2" style={{ height: "7px", width: "40%", backgroundColor: tpl.color }} />
                        <div className="rounded bg-secondary opacity-25 mb-1" style={{ height: "6px", width: "100%" }} />
                        <div className="rounded bg-secondary opacity-25" style={{ height: "6px", width: "80%" }} />
                      </div>
                    )}
                  </div>
                </div>

                <div className="card-body d-flex flex-column p-3">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <h5 className="fw-bold mb-0">{tpl.name}</h5>
                    <span className="badge bg-mlight text-main">{tpl.layout}</span>
                  </div>
                  <p className="small text-secondary flex-grow-1 mb-3">{tpl.desc}</p>
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary flex-grow-1 rounded-pill"
                      onClick={() => setPreviewTpl(tpl)}
                    >
                      <BsEye className="me-1" /> Xem trước
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm bg-main text-white flex-grow-1 fw-bold rounded-pill"
                      onClick={handleUseTemplate}
                    >
                      <BsCheckCircleFill className="me-1" /> Dùng mẫu này
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal xem trước mẫu CV */}
      {previewTpl && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onClick={() => setPreviewTpl(null)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header bg-main text-white">
                <h5 className="modal-title fw-bold">Mẫu CV: {previewTpl.name}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setPreviewTpl(null)} />
              </div>
              <div className="modal-body p-4">
                <div className="d-flex gap-2 mb-3">
                  <span className="badge bg-mlight text-main">{previewTpl.category}</span>
                  <span className="badge bg-light text-dark border">Bố cục {previewTpl.layout}</span>
                  <span className="badge bg-light text-dark border">
                    {previewTpl.lang === "vi" ? "Tiếng Việt" : "English"}
                  </span>
                </div>
                <p className="text-secondary">{previewTpl.desc}</p>
                <ul className="small text-secondary ps-3">
                  <li>Tự động lấy thông tin từ Hồ sơ cá nhân (Kỹ năng, Kinh nghiệm, Học vấn, Dự án).</li>
                  <li>Cho phép kéo thả sắp xếp thứ tự các mục và xuất file PDF chất lượng cao.</li>
                </ul>
              </div>
              <div className="modal-footer border-0">
                <button type="button" className="btn btn-light rounded-pill" onClick={() => setPreviewTpl(null)}>
                  Đóng
                </button>
                <button type="button" className="btn bg-main text-white fw-bold px-4 rounded-pill" onClick={handleUseTemplate}>
                  Tạo CV với mẫu này
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CvTemplates;

