import { useContext, useEffect, useState } from "react";
import { BsStars, BsEnvelope, BsTelephone, BsGeoAlt, BsQuestionCircle, BsShieldCheck } from "react-icons/bs";
import { Link } from "react-router-dom";
import { AppContext } from "../../App";

export function AboutPage() {
  const { setCurrentPage } = useContext(AppContext);
  useEffect(() => {
    setCurrentPage("about");
    window.scrollTo(0, 0);
  }, [setCurrentPage]);

  return (
    <div className="pb-5">
      <div
        className="text-white py-5 px-3 text-center"
        style={{ background: "linear-gradient(135deg, #007399 0%, #0099cc 55%, #0d6efd 100%)" }}
      >
        <div className="container">
          <h2 className="fw-bold mb-2">Về nền tảng Tuyển dụng &amp; Tạo CV Thông minh</h2>
          <p className="opacity-75 mx-auto mb-0" style={{ maxWidth: "680px" }}>
            Kết nối đúng người – đúng việc bằng công nghệ so khớp kỹ năng và kinh nghiệm 2 chiều.
          </p>
        </div>
      </div>

      <div className="container mt-4">
        <div className="bg-white rounded-4 shadow-sm border p-4 p-md-5">
          <div className="row g-4 align-items-center">
            <div className="col-md-7">
              <h4 className="fw-bold text-main mb-3">Sứ mệnh của chúng tôi</h4>
              <p className="text-secondary" style={{ lineHeight: "1.8" }}>
                Hệ thống được xây dựng nhằm giúp ứng viên tiếp cận cơ hội nghề nghiệp phù hợp nhất với năng lực thực tế,
                đồng thời hỗ trợ doanh nghiệp rút ngắn 70% thời gian sàng lọc hồ sơ nhờ thuật toán chấm điểm mức độ phù hợp tự động.
              </p>
              <div className="row g-3 mt-2">
                <div className="col-sm-6">
                  <div className="p-3 rounded-3 bg-mlight">
                    <div className="fw-bold text-main mb-1"><BsStars /> So khớp AI 2 chiều</div>
                    <div className="small text-secondary">Đề xuất việc làm cho ứng viên và ứng viên tiềm năng cho nhà tuyển dụng.</div>
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="p-3 rounded-3 bg-mlight">
                    <div className="fw-bold text-main mb-1"><BsShieldCheck /> Hồ sơ chuẩn ATS</div>
                    <div className="small text-secondary">Trình tạo CV trực tuyến miễn phí, chuyên nghiệp và dễ dàng xuất PDF.</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-5 text-center">
              <div className="p-4 rounded-4 border bg-light">
                <h5 className="fw-bold mb-3">Bắt đầu trải nghiệm ngay</h5>
                <div className="d-grid gap-2">
                  <Link to="/jobs" className="btn bg-main text-white fw-bold rounded-pill">Tìm việc làm ngay</Link>
                  <Link to="/mau-cv" className="btn btn-outline-primary rounded-pill" style={{ borderColor: "#0099cc", color: "#0099cc" }}>Xem thư viện Mẫu CV</Link>
                  <a href="/employer/login" className="btn btn-light border rounded-pill">Cổng Nhà tuyển dụng</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { setCurrentPage } = useContext(AppContext);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    setCurrentPage("contact");
    window.scrollTo(0, 0);
  }, [setCurrentPage]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="pb-5">
      <div
        className="text-white py-5 px-3 text-center"
        style={{ background: "linear-gradient(135deg, #007399 0%, #0099cc 55%, #0d6efd 100%)" }}
      >
        <div className="container">
          <h2 className="fw-bold mb-2">Liên hệ &amp; Hỗ trợ</h2>
          <p className="opacity-75 mb-0">Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ ứng viên cùng quý doanh nghiệp.</p>
        </div>
      </div>

      <div className="container mt-4">
        <div className="row g-4">
          <div className="col-md-5">
            <div className="bg-white rounded-4 shadow-sm border p-4 h-100">
              <h5 className="fw-bold text-main mb-3">Thông tin liên hệ</h5>
              <div className="d-flex gap-3 mb-3">
                <BsEnvelope className="text-main fs-4 flex-shrink-0" />
                <div>
                  <div className="fw-bold small">Email hỗ trợ</div>
                  <div className="text-secondary small">LeDuyKhanh@tuyendung.com</div>
                </div>
              </div>
              <div className="d-flex gap-3 mb-3">
                <BsTelephone className="text-main fs-4 flex-shrink-0" />
                <div>
                  <div className="fw-bold small">Hotline</div>
                  <div className="text-secondary small">0964-896-782</div>
                </div>
              </div>
              <div className="d-flex gap-3">
                <BsGeoAlt className="text-main fs-4 flex-shrink-0" />
                <div>
                  <div className="fw-bold small">Địa chỉ văn phòng</div>
                  <div className="text-secondary small">41 Bàu Gia Thượng 1, Phường Cẩm Lệ, Thành phố Đà Nẵng, Việt Nam</div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-7">
            <div className="bg-white rounded-4 shadow-sm border p-4">
              <h5 className="fw-bold text-main mb-3">Gửi yêu cầu hỗ trợ</h5>
              {sent ? (
                <div className="alert alert-success">
                  Cảm ơn bạn đã liên hệ! Đội ngũ hỗ trợ sẽ phản hồi qua email trong thời gian sớm nhất.
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label small fw-bold">Họ và tên</label>
                    <input type="text" className="form-control" required placeholder="Nhập họ tên của bạn" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-bold">Email</label>
                    <input type="email" className="form-control" required placeholder="email@example.com" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-bold">Nội dung cần hỗ trợ</label>
                    <textarea rows="4" className="form-control" required placeholder="Mô tả vấn đề hoặc câu hỏi của bạn..." />
                  </div>
                  <button type="submit" className="btn bg-main text-white fw-bold px-4 rounded-pill">
                    Gửi tin nhắn
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HelpPage() {
  const { setCurrentPage } = useContext(AppContext);
  useEffect(() => {
    setCurrentPage("help");
    window.scrollTo(0, 0);
  }, [setCurrentPage]);

  const faqs = [
    {
      q: "Làm thế nào để nhận gợi ý việc làm phù hợp nhất từ hệ thống AI?",
      a: "Bạn chỉ cần đăng nhập tài khoản ứng viên, vào mục Hồ sơ cá nhân (/candidate/profile) để thêm đầy đủ các Kỹ năng chuyên môn và Kinh nghiệm làm việc. Hệ thống sẽ tự động tính điểm % phù hợp cho từng công việc.",
    },
    {
      q: "Tôi có thể tạo và tải CV miễn phí không?",
      a: "Có. Bạn có thể chọn mẫu từ Thư viện Mẫu CV (/mau-cv) hoặc vào Quản lý CV (/candidate/resumes) để tạo, chỉnh sửa và xuất file PDF hoàn toàn miễn phí.",
    },
    {
      q: "Nhà tuyển dụng tìm ứng viên theo kỹ năng như thế nào?",
      a: "Tại cổng Nhà tuyển dụng (/employer/candidates), doanh nghiệp có thể lọc ứng viên theo từng kỹ năng cụ thể hoặc chuyển sang tab 'Gợi ý ứng viên phù hợp (AI Match)' để hệ thống tự xếp hạng ứng viên theo tin tuyển dụng.",
    },
    {
      q: "Chính sách bảo mật thông tin cá nhân ra sao?",
      a: "Mọi thông tin hồ sơ, số điện thoại và CV của ứng viên được mã hóa và chỉ chia sẻ với nhà tuyển dụng khi bạn ứng tuyển hoặc cho phép hiển thị.",
    },
  ];

  return (
    <div className="pb-5">
      <div
        className="text-white py-5 px-3 text-center"
        style={{ background: "linear-gradient(135deg, #007399 0%, #0099cc 55%, #0d6efd 100%)" }}
      >
        <div className="container">
          <h2 className="fw-bold mb-2"><BsQuestionCircle className="me-2" />Trung tâm Trợ giúp &amp; Câu hỏi thường gặp</h2>
          <p className="opacity-75 mb-0">Hướng dẫn sử dụng nền tảng dành cho Ứng viên và Nhà tuyển dụng.</p>
        </div>
      </div>

      <div className="container mt-4">
        <div className="bg-white rounded-4 shadow-sm border p-4">
          <div className="row g-3">
            {faqs.map((item, idx) => (
              <div className="col-md-6" key={idx}>
                <div className="p-3 rounded-3 border bg-light h-100">
                  <h6 className="fw-bold text-main mb-2">{item.q}</h6>
                  <p className="small text-secondary mb-0" style={{ lineHeight: "1.6" }}>{item.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

