import { useContext, useEffect, useState } from "react";
import { BsBook, BsClock, BsSearch, BsArrowRight, BsTag } from "react-icons/bs";
import { AppContext } from "../../App";
import { Link } from "react-router-dom";

const ARTICLES = [
  {
    id: 1,
    category: "Bí quyết viết CV",
    title: "Cách viết CV chuẩn ATS giúp vượt qua vòng lọc hồ sơ tự động",
    readTime: "5 phút đọc",
    date: "20/11/2026",
    summary:
      "Tìm hiểu cách chọn từ khóa kỹ năng, cấu trúc bố cục rõ ràng và tránh các lỗi trình bày khiến CV của bạn bị hệ thống tuyển dụng loại bỏ.",
    content: [
      "Hệ thống quản lý tuyển dụng (ATS) thường quét từ khóa kỹ năng chuyên môn và số năm kinh nghiệm trước khi nhà tuyển dụng đọc trực tiếp.",
      "1. Sử dụng đúng từ khóa kỹ năng từ mô tả công việc (VD: ReactJS, Laravel, SQL, Digital Marketing).",
      "2. Trình bày các mục rõ ràng: Thông tin cá nhân, Mục tiêu nghề nghiệp, Kinh nghiệm làm việc (nêu rõ số liệu đạt được), Kỹ năng, Học vấn.",
      "3. Tận dụng trình tạo CV trực tuyến trên hệ thống để xuất bản CV gọn gàng, sạch sẽ và dễ đọc."
    ],
  },
  {
    id: 2,
    category: "Kỹ năng phỏng vấn",
    title: "10 câu hỏi phỏng vấn phổ biến nhất và công thức trả lời STAR",
    readTime: "7 phút đọc",
    date: "18/11/2026",
    summary:
      "Áp dụng mô hình Situation - Task - Action - Result để kể câu chuyện kinh nghiệm thuyết phục nhà tuyển dụng trong mọi buổi phỏng vấn.",
    content: [
      "Công thức STAR là phương pháp chuẩn mực giúp bạn trả lời các câu hỏi tình huống một cách logic và có chiều sâu:",
      "- Situation (Tình huống): Mô tả ngắn gọn bối cảnh dự án hoặc vấn đề bạn gặp phải.",
      "- Task (Nhiệm vụ): Vai trò và trách nhiệm cụ thể của bạn trong tình huống đó.",
      "- Action (Hành động): Bạn đã sử dụng kỹ năng gì để giải quyết vấn đề?",
      "- Result (Kết quả): Con số hoặc thành quả cụ thể bạn mang lại cho đội nhóm/công ty."
    ],
  },
  {
    id: 3,
    category: "Định hướng nghề nghiệp",
    title: "Lộ trình phát triển từ Fresher lên Senior trong ngành Công nghệ & Kinh doanh",
    readTime: "6 phút đọc",
    date: "15/11/2026",
    summary:
      "Khám phá những kỹ năng cốt lõi và tư duy giải quyết vấn đề cần tích lũy ở từng cấp bậc để thăng tiến nhanh và tăng thu nhập bền vững.",
    content: [
      "Mỗi cấp bậc nghề nghiệp đều đòi hỏi một bộ kỹ năng chuyên môn và kỹ năng mềm khác nhau:",
      "- Giai đoạn Intern / Fresher: Tập trung nắm vững nền tảng, khả năng tự học và tiếp thu phản hồi nhanh.",
      "- Giai đoạn Junior / Middle: Làm chủ công cụ, hoàn thành trọn vẹn đầu việc độc lập và tối ưu hiệu suất.",
      "- Giai đoạn Senior / Lead: Tư duy hệ thống, hướng dẫn thành viên mới, giao tiếp liên phòng ban và giải quyết các bài toán phức tạp."
    ],
  },
  {
    id: 4,
    category: "Bí quyết viết CV",
    title: "Cách định lượng thành tích trong CV để gây ấn tượng gấp 3 lần",
    readTime: "4 phút đọc",
    date: "10/11/2026",
    summary:
      "Thay vì liệt kê nhiệm vụ chung chung, hãy biến kinh nghiệm làm việc thành các con số biết nói về doanh số, hiệu suất và tiết kiệm thời gian.",
    content: [
      "Nhà tuyển dụng chỉ dành trung bình 6-10 giây để lướt qua một CV. Những con số cụ thể sẽ giữ ánh nhìn của họ lại lâu hơn:",
      "- Thay vì viết: 'Phụ trách chạy quảng cáo Facebook', hãy viết: 'Quản lý ngân sách quảng cáo 50 triệu/tháng, tăng tỷ lệ chuyển đổi lên 25%'.",
      "- Thay vì viết: 'Phát triển giao diện web', hãy viết: 'Xây dựng giao diện ReactJS tối ưu tốc độ tải trang giảm 40% thời gian phản hồi'."
    ],
  },
  {
    id: 5,
    category: "Kỹ năng phỏng vấn",
    title: "Bí quyết đàm phán mức lương mong muốn khéo léo và chuyên nghiệp",
    readTime: "5 phút đọc",
    date: "05/11/2026",
    summary:
      "Làm thế nào để nghiên cứu mặt bằng lương thị trường và đưa ra con số phù hợp với năng lực của bản thân mà không làm mất thiện cảm.",
    content: [
      "Trước khi bước vào vòng thương lượng lương, hãy chuẩn bị 3 điều sau:",
      "1. Tham khảo dải lương trên các tin tuyển dụng cùng cấp bậc và kỹ năng trên trang Việc làm.",
      "2. Xác định khoảng lương mong muốn (Min - Target) thay vì một con số cứng nhắc.",
      "3. Nhấn mạnh giá trị và những kỹ năng phù hợp mà bạn có thể đóng góp ngay cho doanh nghiệp."
    ],
  },
  {
    id: 6,
    category: "Định hướng nghề nghiệp",
    title: "Làm việc Remote & Hybrid: Xu hướng tuyển dụng mới và cách thích nghi",
    readTime: "5 phút đọc",
    date: "01/11/2026",
    summary:
      "Những kỹ năng tự quản lý thời gian, giao tiếp trực tuyến và công cụ cộng tác giúp bạn làm việc từ xa hiệu quả như tại văn phòng.",
    content: [
      "Hình thức làm việc từ xa (Remote) và linh hoạt (Hybrid) ngày càng phổ biến nhờ tiết kiệm thời gian di chuyển và mở rộng cơ hội việc làm không giới hạn địa lý.",
      "Để thành công với môi trường này, ứng viên cần rèn luyện tính kỷ luật, chủ động cập nhật tiến độ công việc và thành thạo các công cụ quản lý dự án trực tuyến."
    ],
  },
];

const CATEGORIES = ["Tất cả", "Bí quyết viết CV", "Kỹ năng phỏng vấn", "Định hướng nghề nghiệp"];

function Blog() {
  const { setCurrentPage } = useContext(AppContext);
  const [selectedCat, setSelectedCat] = useState("Tất cả");
  const [keyword, setKeyword] = useState("");
  const [activeArticle, setActiveArticle] = useState(null);

  useEffect(() => {
    setCurrentPage("blog");
    window.scrollTo(0, 0);
  }, [setCurrentPage]);

  const filtered = ARTICLES.filter((a) => {
    const matchCat = selectedCat === "Tất cả" || a.category === selectedCat;
    const matchKey =
      !keyword.trim() ||
      a.title.toLowerCase().includes(keyword.toLowerCase()) ||
      a.summary.toLowerCase().includes(keyword.toLowerCase());
    return matchCat && matchKey;
  });

  return (
    <div className="pb-5">
      {/* Hero header đồng bộ màu #0099cc */}
      <div
        className="text-white py-5 px-3"
        style={{
          background: "linear-gradient(135deg, #0077a3 0%, #0099cc 55%, #0d6efd 100%)",
        }}
      >
        <div className="container text-center">
          <span className="badge bg-white text-main px-3 py-2 rounded-pill mb-2 fw-bold">
            <BsBook className="me-1" /> Cẩm nang nghề nghiệp
          </span>
          <h2 className="fw-bold mb-2">Kiến thức tìm việc & Phát triển sự nghiệp</h2>
          <p className="mb-4 opacity-75 mx-auto" style={{ maxWidth: "650px" }}>
            Tổng hợp bí quyết viết CV chuẩn ATS, kinh nghiệm phỏng vấn thực tế và lộ trình nâng cao kỹ năng chuyên môn.
          </p>
          <div className="mx-auto input-group shadow-sm" style={{ maxWidth: "520px" }}>
            <span className="input-group-text bg-white border-0 text-main">
              <BsSearch />
            </span>
            <input
              type="text"
              className="form-control border-0 py-2"
              placeholder="Tìm bài viết theo chủ đề (VD: CV, phỏng vấn, lương...)"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Bộ lọc danh mục */}
      <div className="container mt-4">
        <div className="d-flex flex-wrap gap-2 justify-content-center mb-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`btn rounded-pill px-4 fw-500 ${
                selectedCat === cat
                  ? "bg-main text-white border-main"
                  : "btn-outline-secondary bg-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Lưới bài viết */}
        <div className="row g-4">
          {filtered.map((art) => (
            <div className="col-md-6 col-lg-4" key={art.id}>
              <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden">
                <div
                  className="p-3 text-white d-flex justify-content-between align-items-center"
                  style={{
                    background: "linear-gradient(120deg, #0099cc, #0d6efd)",
                  }}
                >
                  <span className="badge bg-white text-main">
                    <BsTag className="me-1" />
                    {art.category}
                  </span>
                  <small className="d-flex align-items-center gap-1 opacity-75">
                    <BsClock /> {art.readTime}
                  </small>
                </div>
                <div className="card-body d-flex flex-column p-4">
                  <small className="text-muted mb-1">{art.date}</small>
                  <h5 className="card-title fw-bold text-dark mb-2">{art.title}</h5>
                  <p className="card-text text-secondary small flex-grow-1">
                    {art.summary}
                  </p>
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm align-self-start rounded-pill px-3 mt-2 fw-500"
                    style={{ borderColor: "#0099cc", color: "#0099cc" }}
                    onClick={() => setActiveArticle(art)}
                  >
                    Đọc chi tiết <BsArrowRight className="ms-1" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-5 text-muted">
              Không tìm thấy bài viết nào phù hợp với từ khóa của bạn.
            </div>
          )}
        </div>

        {/* CTA Tạo CV & Tìm việc */}
        <div className="mt-5 p-4 rounded-4 bg-white shadow-sm border d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
          <div>
            <h5 className="fw-bold text-main mb-1">Sẵn sàng ứng tuyển công việc mơ ước?</h5>
            <p className="text-secondary mb-0 small">
              Cập nhật kỹ năng của bạn ngay để hệ thống AI gợi ý những công việc phù hợp nhất.
            </p>
          </div>
          <div className="d-flex gap-2">
            <Link to="/candidate/resumes" className="btn bg-main text-white fw-bold px-4 rounded-pill">
              Tạo CV ngay
            </Link>
            <Link to="/jobs" className="btn btn-outline-secondary fw-bold px-4 rounded-pill">
              Tìm việc làm
            </Link>
          </div>
        </div>
      </div>

      {/* Modal đọc chi tiết bài viết */}
      {activeArticle && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header bg-main text-white">
                <div>
                  <span className="badge bg-white text-main mb-1">{activeArticle.category}</span>
                  <h5 className="modal-title fw-bold">{activeArticle.title}</h5>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setActiveArticle(null)}
                />
              </div>
              <div className="modal-body p-4">
                <div className="text-muted small mb-3">
                  Đăng ngày: {activeArticle.date} • {activeArticle.readTime}
                </div>
                <p className="fw-500 text-dark">{activeArticle.summary}</p>
                <hr />
                {activeArticle.content.map((para, idx) => (
                  <p key={idx} className="text-secondary" style={{ lineHeight: "1.8" }}>
                    {para}
                  </p>
                ))}
              </div>
              <div className="modal-footer border-0">
                <button
                  type="button"
                  className="btn bg-main text-white px-4 rounded-pill"
                  onClick={() => setActiveArticle(null)}
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Blog;

