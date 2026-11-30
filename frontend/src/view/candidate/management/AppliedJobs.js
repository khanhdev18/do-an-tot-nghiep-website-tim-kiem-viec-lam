import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import candidateApi from "../../../api/candidate";
import { 
  BsCalendarCheck, 
  BsFileEarmarkText, 
  BsChatDots, 
  BsChevronDown, 
  BsChevronUp,
  BsCheckCircleFill,
  BsArrowUpCircleFill,
  BsQuestionCircle,
  BsFileEarmarkCode,
  BsQrCodeScan,
  BsCameraFill,
  BsShieldCheck
} from "react-icons/bs";
import Form from "react-bootstrap/Form";

// Avatar mặc định
const user_icon = process.env.PUBLIC_URL + "/image/user_icon.png";

function AppliedJobs() {
  const nav = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [expandedId, setExpandedId] = useState(null);

  // State quản lý công tắc bật/tắt trạng thái tìm việc
  const [isSearchingJob, setIsSearchingJob] = useState(true);

  const user = useSelector((state) => state.candAuth.current);
  const isAuth = useSelector((state) => state.candAuth.isAuth);

  const getAppliedJobs = async () => {
    try {
      if (user?.id) {
        const res = await candidateApi.getAppliedJobs(user.id);
        setJobs(res || []);
      }
    } catch (error) {
      console.error("Lỗi khi tải danh sách việc làm đã nộp:", error);
    }
  };

  useEffect(() => {
    if (isAuth && user?.id) {
      getAppliedJobs();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuth, user]);

  const filteredJobs = jobs.filter((item) => {
    if (filterStatus === "ALL") return true;
    if (filterStatus === "WAITING" && item.status === "WAITING") return true;
    if (filterStatus === "SEEN" && (item.status === "BROWSING_RESUME" || item.status === "BROWSING_INTERVIEW")) return true;
    if (filterStatus === "PASSED" && item.status === "PASSED") return true;
    return true;
  });

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="container-fluid py-4 px-3 bg-light min-vh-100">
      <div className="row g-4 justify-content-center">
        
        {/* ================= BÊN TRÁI: DANH SÁCH VIỆC LÀM ĐÃ ỨNG TUYỂN ================= */}
        <div className="col-12 col-lg-8">
          <h4 className="fw-bold text-dark mb-3">Việc làm đã ứng tuyển</h4>

          {/* CÁC NÚT LỌC TRẠNG THÁI */}
          <div className="d-flex flex-wrap gap-2 mb-4 bg-white p-3 rounded-3 shadow-sm border">
            <button 
              className={`btn btn-sm rounded-pill px-3 ${filterStatus === "ALL" ? "btn-success text-white" : "btn-light text-secondary border"}`}
              onClick={() => setFilterStatus("ALL")}
            >
              Tất cả ({jobs.length})
            </button>
            <button 
              className={`btn btn-sm rounded-pill px-3 ${filterStatus === "WAITING" ? "btn-success text-white" : "btn-light text-secondary border"}`}
              onClick={() => setFilterStatus("WAITING")}
            >
              Tiếp nhận
            </button>
            <button 
              className={`btn btn-sm rounded-pill px-3 ${filterStatus === "SEEN" ? "btn-success text-white" : "btn-light text-secondary border"}`}
              onClick={() => setFilterStatus("SEEN")}
            >
              Đã xem / Duyệt hồ sơ
            </button>
            <button 
              className={`btn btn-sm rounded-pill px-3 ${filterStatus === "PASSED" ? "btn-success text-white" : "btn-light text-secondary border"}`}
              onClick={() => setFilterStatus("PASSED")}
            >
              Phù hợp / Được nhận
            </button>
          </div>

          {/* DANH SÁCH CÁC CARD VIỆC LÀM */}
          <div className="d-flex flex-column gap-3">
            {filteredJobs.length > 0 ? (
              filteredJobs.map((item) => {
                const isExpanded = expandedId === item.id;
                return (
                  <div key={"job-card-" + item.id} className="bg-white rounded-3 shadow-sm border p-4">
                    <div className="d-flex align-items-start gap-3">
                      <div 
                        className="border rounded p-1 bg-light d-flex align-items-center justify-content-center flex-shrink-0"
                        style={{ width: "60px", height: "60px" }}
                      >
                        <img 
                          src={item.employer_logo || item.logo || user_icon} 
                          alt={item.name} 
                          style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} 
                        />
                      </div>

                      <div className="flex-grow-1">
                        <div className="d-flex justify-content-between align-items-start">
                          <h5 
                            className="fw-bold text-dark mb-1 pointer hover-text-main"
                            onClick={() => nav(`/jobs/${item.id}`)}
                            style={{ cursor: "pointer" }}
                          >
                            {item.jname}
                          </h5>
                          <button className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1 text-secondary">
                            <BsChatDots /> Nhắn tin
                          </button>
                        </div>

                        <div className="text-secondary fw-500 small mb-2">
                          {item.name || item.employer_name}
                        </div>

                        <div className="d-flex flex-wrap gap-3 text-muted small mb-3">
                          <span className="d-flex align-items-center gap-1">
                            <BsCalendarCheck className="text-success" /> Ứng tuyển: {item.postDate || item.created_at}
                          </span>
                          <span className="d-flex align-items-center gap-1">
                            <BsFileEarmarkText className="text-primary" /> 
                            <a 
                              href={item.cv_link || "#"} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="text-decoration-none text-primary fw-500"
                            >
                              {item.cv_title || "Untitled CV"}
                            </a>
                          </span>
                        </div>

                        <div className="alert alert-light border py-2 px-3 mb-2 small d-flex align-items-center gap-2">
                          <BsCheckCircleFill className="text-success fs-6" />
                          <span className="fw-bold text-dark">Trạng thái:</span>
                          <span className="text-success fw-500">
                            {item.status === "WAITING" && "Đang chờ nhà tuyển dụng tiếp nhận"}
                            {item.status === "BROWSING_RESUME" && "Nhà tuyển dụng đã xem và đang duyệt hồ sơ"}
                            {item.status === "RESUME_FAILED" && "Hồ sơ chưa phù hợp"}
                            {item.status === "BROWSING_INTERVIEW" && "Đang duyệt phỏng vấn"}
                            {item.status === "INTERVIEW_FAILED" && "Phỏng vấn không thành công"}
                            {item.status === "PASSED" && "Chúc mừng! Bạn đã được nhận"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <hr className="my-3 text-muted opacity-25" />

                    <div 
                      className="d-flex justify-content-between align-items-center text-primary small fw-bold pointer"
                      onClick={() => toggleExpand(item.id)}
                      style={{ cursor: "pointer" }}
                    >
                      <span>Chi tiết tiến trình ứng tuyển</span>
                      {isExpanded ? <BsChevronUp /> : <BsChevronDown />}
                    </div>

                    {isExpanded && (
                      <div className="mt-3 pt-3 border-top bg-light p-3 rounded">
                        <div className="d-flex flex-column gap-3">
                          <div className="d-flex align-items-start gap-3">
                            <div className="bg-success text-white rounded-circle p-1 d-flex align-items-center justify-content-center" style={{ width: "24px", height: "24px", fontSize: "12px" }}>✓</div>
                            <div>
                              <div className="fw-bold text-dark small">Ứng viên gửi hồ sơ thành công</div>
                              <div className="text-muted" style={{ fontSize: "12px" }}>{item.postDate || "Hệ thống đã ghi nhận"}</div>
                            </div>
                          </div>

                          <div className="d-flex align-items-start gap-3">
                            <div className={`rounded-circle p-1 d-flex align-items-center justify-content-center text-white ${item.status !== 'WAITING' ? 'bg-success' : 'bg-secondary'}`} style={{ width: "24px", height: "24px", fontSize: "12px" }}>✓</div>
                            <div>
                              <div className="fw-bold text-dark small">Nhà tuyển dụng đã tiếp nhận và xem hồ sơ</div>
                              <div className="text-muted" style={{ fontSize: "12px" }}>
                                {item.status !== 'WAITING' ? "Đã xử lý" : "Đang chờ kiểm tra"}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-center py-5 bg-white rounded shadow-sm border">
                <h5 className="text-muted">Không có bản ghi việc làm nào phù hợp.</h5>
              </div>
            )}
          </div>
        </div>

        {/* ================= BÊN PHẢI: WIDGET THÔNG TIN CÁ NHÂN & TRẠNG THÁI TÌM VIỆC (GIỐNG 100% ẢNH MẪU) ================= */}
        <div className="col-12 col-lg-4">
          <div className="bg-white rounded-3 p-4 shadow-sm border d-flex flex-column gap-4">
            
            {/* KHỐI 1: AVATAR & THÔNG TIN TÀI KHOẢN */}
            <div className="d-flex align-items-center gap-3">
              <div className="position-relative" style={{ width: "70px", height: "70px" }}>
                <img 
                  src={user?.avatar || user_icon} 
                  alt="Avatar" 
                  className="rounded-circle border" 
                  style={{ width: "100%", height: "100%", objectFit: "cover" }} 
                />
                <span className="position-absolute top-0 start-0 badge bg-secondary text-uppercase px-1" style={{ fontSize: "9px" }}>VERIFIED</span>
                <div className="position-absolute bottom-0 end-0 bg-success text-white rounded-circle d-flex align-items-center justify-content-center border border-white" style={{ width: "22px", height: "22px", fontSize: "10px" }}>
                  <BsCameraFill />
                </div>
              </div>

              <div>
                <span className="text-secondary small d-block">Chào bạn trở lại,</span>
                <h5 className="fw-bold text-dark mb-1">{user?.firstname ? `${user.lastname || ''} ${user.firstname}` : "Khánh Lê"}</h5>
                <span className="badge bg-secondary fw-normal mb-2" style={{ fontSize: "11px" }}>Tài khoản đã xác thực</span>
                <div>
                  <button className="btn btn-light btn-sm rounded-pill border fw-bold text-dark d-flex align-items-center gap-1 py-1 px-3" style={{ fontSize: "12px" }}>
                    <BsArrowUpCircleFill className="text-primary" /> Nâng cấp tài khoản
                  </button>
                </div>
              </div>
            </div>

            <hr className="my-0 text-muted opacity-25" />

            {/* KHỐI 2: GỢI Ý VIỆC LÀM & TRẠNG THÁI TÌM VIỆC */}
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="fw-bold text-dark d-flex align-items-center gap-1">
                  Gợi ý việc làm <BsQuestionCircle className="text-muted" />
                </span>
                <button className="btn btn-outline-success btn-sm rounded-pill px-3 fw-bold" style={{ fontSize: "12px" }}>
                  Bật gợi ý
                </button>
              </div>

              {/* Tùy chọn Bật/Tắt tìm việc */}
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="fw-bold text-success" style={{ fontSize: "14px" }}>
                  Trạng thái tìm việc đang {isSearchingJob ? "bật" : "tắt"}
                </span>
                <Form.Check 
                  type="switch"
                  id="job-search-switch"
                  checked={isSearchingJob}
                  onChange={() => setIsSearchingJob(!isSearchingJob)}
                  className="fs-5 pointer"
                />
              </div>

              <p className="text-muted small mb-3" style={{ fontSize: "12px", lineHeight: "1.5" }}>
                Trạng thái <span className="text-success fw-bold">Bật tìm việc</span> sẽ tự động tắt sau <span className="text-success fw-bold">14 ngày</span>. Nếu bạn vẫn còn nhu cầu tìm việc, hãy <span className="text-success fw-bold">Bật tìm việc trở lại</span>.
              </p>

              <div className="bg-light p-2 rounded border d-flex justify-content-between align-items-center">
                <span className="small text-dark d-flex align-items-center gap-2">
                  <BsFileEarmarkCode className="text-secondary" /> 2 CV đang được chọn
                </span>
                <button className="btn btn-sm btn-light border text-dark fw-500" style={{ fontSize: "12px" }}>
                  Thay đổi
                </button>
              </div>
            </div>

            {/* KHỐI 3: CHO PHÉP NTD TÌM KIẾM HỒ SƠ */}
            <div>
              <h6 className="fw-bold text-dark mb-1">Cho phép NTD tìm kiếm hồ sơ</h6>
              <p className="text-muted small mb-2" style={{ fontSize: "13px" }}>
                Có <strong>2 CV</strong> đang bật cho phép NTD tìm kiếm
              </p>
              <button className="btn btn-outline-success btn-sm rounded-pill px-3 fw-bold mb-3" style={{ fontSize: "12px" }}>
                Quản lý danh sách
              </button>

              <div className="bg-light p-3 rounded border text-muted small" style={{ fontSize: "12px", lineHeight: "1.6" }}>
                Khi bạn cho phép Nhà tuyển dụng (NTD) tìm kiếm hồ sơ, các NTD uy tín có thể tiếp cận thông tin kinh nghiệm làm việc, học vấn, kỹ năng... trên CV của bạn.
                <div className="text-primary pointer fw-bold mt-1">
                  Tìm hiểu thêm <BsChevronDown />
                </div>
              </div>
            </div>

            {/* KHỐI 4: BANNER BANNER TẢI APP */}
            <div className="p-3 rounded-3 text-white d-flex align-items-center justify-content-between" style={{ backgroundColor: "#0e3a2f" }}>
              <div>
                <div className="fw-bold text-success fs-5 mb-1" style={{ color: "#00b14f" }}>DK CV</div>
                <div className="fw-bold small">Tải App DK CV ngay!</div>
                <div className="text-light opacity-75" style={{ fontSize: "11px" }}>Để không bỏ lỡ bất cứ cơ hội nào từ Nhà tuyển dụng</div>
              </div>
              <div className="bg-white p-1 rounded">
                <BsQrCodeScan className="text-dark fs-1" />
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

export default AppliedJobs;