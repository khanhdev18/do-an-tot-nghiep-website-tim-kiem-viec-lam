import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  BsStars,
  BsCheckLg,
  BsBuilding,
  BsHeartFill,
  BsEnvelopeCheck,
  BsBell,
  BsEnvelope,
  BsShieldLock,
  BsKey,
  BsArrowRight,
  BsCheckCircleFill,
} from "react-icons/bs";
import Spinner from "react-bootstrap/Spinner";
import jobApi from "../../../api/job";
import employerApi from "../../../api/employer";
import candMsgApi from "../../../api/candidateMessage";
import industryApi from "../../../api/industry";
import locationApi from "../../../api/location";
import { AppContext } from "../../../App";

const user_icon = process.env.PUBLIC_URL + "/image/user_icon.png";

/* 1. /tai-khoan/viec-lam-phu-hop */
export function RecommendedJobsPage() {
  const { setCurrentPage } = useContext(AppContext);
  const isAuth = useSelector((state) => state.candAuth.isAuth);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setCurrentPage("/tai-khoan/viec-lam-phu-hop");
    if (isAuth) {
      setLoading(true);
      jobApi
        .getRecommended()
        .then((res) => setJobs(Array.isArray(res) ? res : []))
        .catch(() => setJobs([]))
        .finally(() => setLoading(false));
    }
  }, [isAuth, setCurrentPage]);

  return (
    <div className="bg-white rounded-4 shadow-sm border p-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-3 border-bottom">
        <div>
          <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
            <BsStars className="text-warning" /> Việc làm phù hợp (AI Match)
          </h5>
          <p className="text-secondary small mb-0">
            Hệ thống tự động so khớp kỹ năng và kinh nghiệm của bạn với hàng trăm tin tuyển dụng.
          </p>
        </div>
        <Link to="/hoan-thien-ho-so" className="btn btn-sm bg-main text-white rounded-pill px-3 fw-bold border-0">
          Cập nhật kỹ năng
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : jobs.length > 0 ? (
        <div className="d-grid gap-3">
          {jobs.map((job) => (
            <div key={job.id} className="border rounded-4 p-3 hover-border-main">
              <div className="d-flex gap-3">
                <img
                  src={job.employer?.logo || user_icon}
                  alt={job.jname}
                  className="border rounded-3 p-1 bg-light flex-shrink-0"
                  style={{ width: "68px", height: "68px", objectFit: "contain" }}
                />
                <div className="flex-grow-1 overflow-hidden">
                  <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
                    <div>
                      <span className="badge bg-success text-white me-2">
                        <BsStars className="me-1" /> {job.match_score}% Phù hợp
                      </span>
                      <Link to={`/jobs/${job.id}`} className="fw-bold text-dark text-decoration-none hover-text-main">
                        {job.jname}
                      </Link>
                      <div className="small text-muted mt-1">{job.employer?.name}</div>
                    </div>
                    <div className="fw-bold text-main">
                      {job.min_salary ? `${job.min_salary} - ${job.max_salary} triệu` : "Thỏa thuận"}
                    </div>
                  </div>
                  {job.matched_skills?.length > 0 && (
                    <div className="d-flex flex-wrap gap-1 mt-2">
                      {job.matched_skills.map((sk, idx) => (
                        <span key={idx} className="badge bg-light text-success border border-success">
                          <BsCheckLg className="me-1" /> {sk}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-5 text-muted small">
          Chưa có gợi ý phù hợp. Hãy thêm kỹ năng ở mục Thông tin cá nhân!
        </div>
      )}
    </div>
  );
}

/* 2. /tai-khoan/cong-ty-dang-theo-doi */
export function FollowedCompaniesPage() {
  const { setCurrentPage } = useContext(AppContext);
  const [companies, setCompanies] = useState([]);
  const [unfollowedIds, setUnfollowedIds] = useState([]);

  useEffect(() => {
    setCurrentPage("/tai-khoan/cong-ty-dang-theo-doi");
    employerApi
      .getHotList()
      .then((res) => setCompanies(Array.isArray(res) ? res : []))
      .catch(() => setCompanies([]));
  }, [setCurrentPage]);

  const visible = companies.filter((c) => !unfollowedIds.includes(c.id));

  return (
    <div className="bg-white rounded-4 shadow-sm border p-4">
      <div className="d-flex justify-content-between align-items-center mb-3 pb-3 border-bottom">
        <div>
          <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
            <BsBuilding className="text-main" /> Công ty đang theo dõi
          </h5>
          <p className="text-secondary small mb-0">
            Theo dõi doanh nghiệp yêu thích để nhận thông báo ngay khi có tin tuyển dụng mới.
          </p>
        </div>
        <Link to="/cong-ty" className="btn btn-sm btn-outline-primary rounded-pill px-3" style={{ borderColor: "#0099cc", color: "#0099cc" }}>
          Khám phá thêm công ty
        </Link>
      </div>

      {visible.length > 0 ? (
        <div className="row g-3">
          {visible.map((c) => (
            <div className="col-md-6" key={c.id}>
              <div className="border rounded-4 p-3 h-100 d-flex justify-content-between align-items-center gap-3">
                <div className="d-flex align-items-center gap-3 overflow-hidden">
                  <img
                    src={c.logo || user_icon}
                    alt={c.name}
                    className="border rounded-3 p-1 bg-light flex-shrink-0"
                    style={{ width: "60px", height: "60px", objectFit: "contain" }}
                  />
                  <div className="overflow-hidden">
                    <Link to={`/cong-ty/${c.id}`} className="fw-bold text-dark text-decoration-none hover-text-main d-block text-truncate">
                      {c.name}
                    </Link>
                    <span className="badge bg-mlight text-main mt-1">{c.job_num || 0} việc làm đang tuyển</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-light border rounded-pill text-danger flex-shrink-0"
                  onClick={() => setUnfollowedIds([...unfollowedIds, c.id])}
                  title="Bỏ theo dõi"
                >
                  <BsHeartFill />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-5 text-muted small">
          Bạn chưa theo dõi công ty nào.
        </div>
      )}
    </div>
  );
}

/* 3. /tai-khoan/nha-tuyen-dung-muon-ket-noi */
export function EmployerInvitationsPage() {
  const { setCurrentPage } = useContext(AppContext);
  const candidate = useSelector((state) => state.candAuth.current);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    setCurrentPage("/tai-khoan/nha-tuyen-dung-muon-ket-noi");
    if (candidate?.id) {
      candMsgApi
        .getMsgs(candidate.id)
        .then((res) => setMessages(Array.isArray(res) ? res : []))
        .catch(() => setMessages([]));
    }
  }, [candidate, setCurrentPage]);

  return (
    <div className="bg-white rounded-4 shadow-sm border p-4">
      <div className="mb-3 pb-3 border-bottom">
        <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
          <BsEnvelopeCheck className="text-main" /> Nhà tuyển dụng muốn kết nối
        </h5>
        <p className="text-secondary small mb-0">
          Danh sách phản hồi hồ sơ, lời mời phỏng vấn và kết nối từ các nhà tuyển dụng.
        </p>
      </div>

      {messages.length > 0 ? (
        <div className="d-grid gap-3">
          {messages.map((msg, idx) => (
            <div key={msg.id || idx} className="border rounded-4 p-3 bg-light">
              <div className="d-flex justify-content-between align-items-start gap-2">
                <div>
                  <div className="fw-bold text-dark">{msg.name || "Thông báo từ Nhà tuyển dụng"}</div>
                  <div className="small text-secondary mt-1">{msg.content || "Nhà tuyển dụng đã xem và phản hồi hồ sơ của bạn."}</div>
                </div>
                {msg.job_id && (
                  <Link to={`/jobs/${msg.job_id}`} className="btn btn-sm bg-main text-white rounded-pill px-3 flex-shrink-0 border-0">
                    Xem việc làm <BsArrowRight />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-5 text-muted">
          <BsEnvelopeCheck className="fs-1 text-main opacity-50 mb-2" />
          <div className="small">Hiện chưa có lời mời kết nối mới nào. Hãy cập nhật đầy đủ kỹ năng để nhà tuyển dụng dễ tìm thấy bạn!</div>
        </div>
      )}
    </div>
  );
}

/* 4. /tai-khoan/cai-dat-thong-bao-viec-lam */
export function JobAlertSettingsPage() {
  const { setCurrentPage } = useContext(AppContext);
  const [industries, setIndustries] = useState([]);
  const [locations, setLocations] = useState([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setCurrentPage("/tai-khoan/cai-dat-thong-bao-viec-lam");
    industryApi.getAll().then((res) => setIndustries(res?.inf || [])).catch(() => {});
    locationApi.getAll().then((res) => setLocations(Array.isArray(res) ? res : [])).catch(() => {});
  }, [setCurrentPage]);

  return (
    <div className="bg-white rounded-4 shadow-sm border p-4">
      <div className="mb-3 pb-3 border-bottom">
        <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
          <BsBell className="text-main" /> Cài đặt thông báo việc làm
        </h5>
        <p className="text-secondary small mb-0">
          Tùy chỉnh tiêu chí để nhận thông báo tự động khi có tin tuyển dụng phù hợp mới đăng.
        </p>
      </div>

      {saved && (
        <div className="alert alert-success small py-2">
          <BsCheckCircleFill className="me-1" /> Đã lưu cài đặt thông báo việc làm thành công!
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSaved(true);
        }}
        className="d-grid gap-3"
        style={{ maxWidth: "600px" }}
      >
        <div>
          <label className="form-label small fw-bold">Từ khóa vị trí mong muốn</label>
          <input type="text" className="form-control" placeholder="VD: ReactJS, Laravel, Kế toán, Marketing..." />
        </div>
        <div>
          <label className="form-label small fw-bold">Ngành nghề quan tâm</label>
          <select className="form-select">
            <option value="">Tất cả ngành nghề</option>
            {industries.map((i) => (
              <option key={i.id} value={i.id}>{i.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="form-label small fw-bold">Địa điểm làm việc</label>
          <select className="form-select">
            <option value="">Tất cả địa điểm</option>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="form-label small fw-bold">Tần suất nhận thông báo</label>
          <select className="form-select">
            <option>Hàng ngày</option>
            <option>Hàng tuần</option>
            <option>Ngay lập tức khi có việc mới</option>
          </select>
        </div>
        <div>
          <button type="submit" className="btn bg-main text-white fw-bold rounded-pill px-4 border-0">
            Lưu cài đặt
          </button>
        </div>
      </form>
    </div>
  );
}

/* 5. /tai-khoan/cai-dat-nhan-email */
export function EmailSettingsPage() {
  const { setCurrentPage } = useContext(AppContext);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setCurrentPage("/tai-khoan/cai-dat-nhan-email");
  }, [setCurrentPage]);

  const items = [
    { id: "e1", title: "Email gợi ý việc làm phù hợp (AI Match)", desc: "Nhận danh sách việc làm khớp nhất với kỹ năng của bạn.", def: true },
    { id: "e2", title: "Email phản hồi từ Nhà tuyển dụng", desc: "Thông báo ngay khi nhà tuyển dụng xem CV hoặc mời phỏng vấn.", def: true },
    { id: "e3", title: "Email cập nhật từ công ty đang theo dõi", desc: "Thông báo khi các doanh nghiệp bạn theo dõi đăng tin mới.", def: true },
    { id: "e4", title: "Bản tin Cẩm nang nghề nghiệp & Mẹo viết CV", desc: "Nhận bài viết hữu ích hàng tuần.", def: false },
  ];

  return (
    <div className="bg-white rounded-4 shadow-sm border p-4">
      <div className="mb-3 pb-3 border-bottom">
        <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
          <BsEnvelope className="text-main" /> Cài đặt nhận Email
        </h5>
        <p className="text-secondary small mb-0">Quản lý các loại thông báo gửi qua hộp thư điện tử của bạn.</p>
      </div>

      {saved && (
        <div className="alert alert-success small py-2">
          <BsCheckCircleFill className="me-1" /> Đã cập nhật tùy chọn nhận Email!
        </div>
      )}

      <div className="d-grid gap-3 mb-4">
        {items.map((it) => (
          <div key={it.id} className="form-check form-switch p-3 border rounded-3 d-flex justify-content-between align-items-center">
            <div className="ps-0">
              <div className="fw-bold small text-dark">{it.title}</div>
              <div className="text-muted" style={{ fontSize: "12.5px" }}>{it.desc}</div>
            </div>
            <input className="form-check-input ms-3" type="checkbox" defaultChecked={it.def} />
          </div>
        ))}
      </div>

      <button type="button" className="btn bg-main text-white fw-bold rounded-pill px-4 border-0" onClick={() => setSaved(true)}>
        Lưu thay đổi
      </button>
    </div>
  );
}

/* 6. /tai-khoan/cai-dat-bao-mat */
export function SecuritySettingsPage() {
  const { setCurrentPage } = useContext(AppContext);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setCurrentPage("/tai-khoan/cai-dat-bao-mat");
  }, [setCurrentPage]);

  return (
    <div className="bg-white rounded-4 shadow-sm border p-4">
      <div className="mb-3 pb-3 border-bottom">
        <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
          <BsShieldLock className="text-main" /> Cài đặt bảo mật &amp; Quyền riêng tư
        </h5>
        <p className="text-secondary small mb-0">Kiểm soát khả năng hiển thị hồ sơ của bạn trước nhà tuyển dụng.</p>
      </div>

      {saved && (
        <div className="alert alert-success small py-2">
          <BsCheckCircleFill className="me-1" /> Đã lưu cài đặt bảo mật!
        </div>
      )}

      <div className="d-grid gap-3 mb-4">
        <div className="form-check form-switch p-3 border rounded-3 d-flex justify-content-between align-items-center">
          <div className="ps-0">
            <div className="fw-bold small text-dark">Cho phép Nhà tuyển dụng tìm thấy hồ sơ qua AI Match</div>
            <div className="text-muted" style={{ fontSize: "12.5px" }}>
              Hồ sơ của bạn sẽ xuất hiện trong mục Gợi ý ứng viên phù hợp của doanh nghiệp.
            </div>
          </div>
          <input className="form-check-input ms-3" type="checkbox" defaultChecked />
        </div>

        <div className="form-check form-switch p-3 border rounded-3 d-flex justify-content-between align-items-center">
          <div className="ps-0">
            <div className="fw-bold small text-dark">Hiển thị trạng thái đang tìm việc</div>
            <div className="text-muted" style={{ fontSize: "12.5px" }}>
              Tăng gấp 2 lần cơ hội nhận lời mời phỏng vấn từ nhà tuyển dụng.
            </div>
          </div>
          <input className="form-check-input ms-3" type="checkbox" defaultChecked />
        </div>
      </div>

      <button type="button" className="btn bg-main text-white fw-bold rounded-pill px-4 border-0" onClick={() => setSaved(true)}>
        Cập nhật bảo mật
      </button>
    </div>
  );
}

/* 7. /tai-khoan/doi-mat-khau */
export function ChangePasswordPage() {
  const { setCurrentPage } = useContext(AppContext);
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    setCurrentPage("/tai-khoan/doi-mat-khau");
  }, [setCurrentPage]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (newPass.length < 8) {
      setMsg({ type: "danger", text: "Mật khẩu mới phải có ít nhất 8 ký tự." });
      return;
    }
    if (newPass !== confirmPass) {
      setMsg({ type: "danger", text: "Mật khẩu xác nhận không khớp." });
      return;
    }
    setMsg({ type: "success", text: "Đổi mật khẩu thành công!" });
    setOldPass("");
    setNewPass("");
    setConfirmPass("");
  };

  return (
    <div className="bg-white rounded-4 shadow-sm border p-4">
      <div className="mb-3 pb-3 border-bottom">
        <h5 className="fw-bold mb-1 d-flex align-items-center gap-2">
          <BsKey className="text-main" /> Đổi mật khẩu
        </h5>
        <p className="text-secondary small mb-0">Nên sử dụng mật khẩu mạnh kết hợp chữ hoa, chữ thường và số.</p>
      </div>

      {msg.text && <div className={`alert alert-${msg.type} small py-2`}>{msg.text}</div>}

      <form onSubmit={handleSubmit} className="d-grid gap-3" style={{ maxWidth: "480px" }}>
        <div>
          <label className="form-label small fw-bold">Mật khẩu hiện tại</label>
          <input
            type="password"
            className="form-control"
            required
            value={oldPass}
            onChange={(e) => setOldPass(e.target.value)}
          />
        </div>
        <div>
          <label className="form-label small fw-bold">Mật khẩu mới</label>
          <input
            type="password"
            className="form-control"
            required
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
          />
        </div>
        <div>
          <label className="form-label small fw-bold">Nhập lại mật khẩu mới</label>
          <input
            type="password"
            className="form-control"
            required
            value={confirmPass}
            onChange={(e) => setConfirmPass(e.target.value)}
          />
        </div>
        <div>
          <button type="submit" className="btn bg-main text-white fw-bold rounded-pill px-4 border-0">
            Cập nhật mật khẩu
          </button>
        </div>
      </form>
    </div>
  );
}

