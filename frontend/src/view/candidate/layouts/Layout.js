import "bootstrap/dist/js/bootstrap.js";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import {
  BsBell,
  BsFillCircleFill,
  BsHeartFill,
  BsHeart,
  BsChatDots,
  BsHeadset,
  BsChevronDown,
  BsChevronUp,
  BsBriefcaseFill,
  BsSearch,
  BsGeoAlt,
  BsBookmark,
  BsFileEarmarkCheck,
  BsHandThumbsUp,
  BsFiles,
  BsBuilding,
  BsFileEarmarkText,
  BsBook,
} from "react-icons/bs";
import "./layout.css";
import { useDispatch, useSelector } from "react-redux";
import authApi from "../../../api/auth";
import candMsgApi from "../../../api/candidateMessage";
import { candAuthActions } from "../../../redux/slices/candAuthSlice";
import Login from "../auth/Login";
import Pusher from "pusher-js";
import BellDialog from "./BellDialog";
import Stack from "react-bootstrap/Stack";
import { AppContext } from "../../../App";
import clsx from "clsx";

const user_icon = process.env.PUBLIC_URL + "/image/user_icon.png";

function Layout(props) {
  const nav = useNavigate();
  const location = useLocation();
  const isCvEditor = location.pathname.includes("/chinh-sua");
  const [bellMsgs, setBellMsgs] = useState([]);
  const [msgStyles, setMsgStyles] = useState([]);
  const [hasNew, setHasNew] = useState(false);
  const [showBellDialog, setShowBellDialog] = useState(false);
  const [showListMsg, setShowListMsg] = useState(false);
  const [curNotification, setCurNotification] = useState({});
  const [openMenu, setOpenMenu] = useState(null);
  const { currentPage, setCurrentPage } = useContext(AppContext);

  const dispatch = useDispatch();
  const candidate = useSelector((state) => state.candAuth.current);
  const isAuth = useSelector((state) => state.candAuth.isAuth);

  const handleLogout = async () => {
    await authApi.logout(1);
    dispatch(candAuthActions.logout());
    localStorage.removeItem("candidate_jwt");
    nav("/");
  };

  const getAllMessages = async () => {
    const res = await candMsgApi.getMsgs(candidate.id);
    console.log("bell msgs:", res);
    setBellMsgs(res);
  };
  const handleReadMsg = async (inf) => {
    setShowBellDialog(true);
    setCurNotification(inf);
    // update read status
    if (inf.isRead === 0) {
      await candMsgApi.markAsRead(inf.id);
      let temp = [...bellMsgs];
      for (let i = 0; i < temp.length; i++) {
        if (temp[i].id === inf.id) {
          temp[i].isRead = 1;
        }
      }
      setBellMsgs(temp);
    }
    // nav(`/jobs/${inf.job_id}`);
  };
  useEffect(() => {
    let msg_styles = [];
    for (let i = 0; i < bellMsgs.length; i++) {
      if (bellMsgs[i].isRead === 0) {
        setHasNew(true);
        break;
      }
      if (i === bellMsgs.length - 1) setHasNew(false);
    }
    for (let i = 0; i < bellMsgs.length; i++) {
      if (bellMsgs[i].isRead === 0) {
        msg_styles[i] = " text-primary";
      } else msg_styles[i] = " text-secondary";
    }
    setMsgStyles(msg_styles);
  }, [bellMsgs]);

  const getMe = async () => {
    const res = await authApi.getMe(1);
    dispatch(candAuthActions.setCurrentCandidate(res));
  };
  useEffect(() => {
    if (localStorage.getItem("candidate_jwt")) {
      getMe();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isAuth) {
      getAllMessages();
      let pusher = new Pusher("5b0ac1136aca9c77eadb", {
        cluster: "ap1",
        encrypted: true,
      });
      let channelName = `candidate-channel_${candidate.id}`;
      let channel = pusher.subscribe(channelName);
      channel.bind("notification-event", (data) => {
        // alert("bell message::", JSON.stringify(data));
        getAllMessages();
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuth]);

  return (
    <>
      <BellDialog
        show={showBellDialog}
        setShow={setShowBellDialog}
        current={curNotification}
      />
      <header>
        <Stack
          direction="horizontal"
          gap={2}
          className="fixed-top bg-white text-secondary shadow-sm px-3 px-lg-4"
          style={{ height: "64px", fontSize: "15px", fontWeight: 500 }}
        >
          <Link
            className="nav-link pe-3 fs-4 fw-bold text-main d-flex align-items-center gap-2"
            to="/"
            onClick={() => setCurrentPage("home")}
          >
            <BsBriefcaseFill className="text-main" />
            <span>Recruitment</span>
          </Link>

          {/* Mega Menu: Việc làm */}
          <div
            className="position-relative"
            onMouseEnter={() => setOpenMenu("jobs")}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <span
              className={clsx(
                "nav-link py-3 px-2 d-flex align-items-center gap-1 pointer",
                (openMenu === "jobs" || currentPage === "jobs" || currentPage === "companies" || currentPage === "compare") && "text-main fw-bold"
              )}
              onClick={() => setOpenMenu(openMenu === "jobs" ? null : "jobs")}
            >
              Việc làm {openMenu === "jobs" ? <BsChevronUp style={{ fontSize: "11px" }} /> : <BsChevronDown style={{ fontSize: "11px" }} />}
            </span>

            {openMenu === "jobs" && (
              <div
                className="position-absolute bg-white rounded-4 shadow-lg border p-4"
                style={{ top: "100%", left: 0, width: "860px", maxWidth: "92vw", zIndex: 1050 }}
                onClick={() => setOpenMenu(null)}
              >
                <div className="row g-4">
                  {/* Cột 1: VIỆC LÀM & CÔNG TY */}
                  <div className="col-md-3 border-end">
                    <div className="text-uppercase text-muted fw-bold mb-2" style={{ fontSize: "11px", letterSpacing: "0.5px" }}>
                      VIỆC LÀM
                    </div>
                    <div className="d-grid gap-2 mb-4" style={{ fontSize: "13.5px" }}>
                      <Link to="/jobs" className="text-decoration-none text-dark hover-text-main d-flex align-items-center gap-2">
                        <BsSearch className="text-main" /> Tìm việc làm
                      </Link>
                      <Link to="/viec-lam-gan-ban" className="text-decoration-none text-dark hover-text-main d-flex align-items-center gap-2">
                        <BsGeoAlt className="text-main" /> Việc làm gần tôi
                      </Link>
                      <Link to="/viec-lam-da-luu" className="text-decoration-none text-dark hover-text-main d-flex align-items-center gap-2">
                        <BsBookmark className="text-main" /> Việc làm đã lưu
                      </Link>
                      <Link to="/tai-khoan/viec-lam-da-ung-tuyen" className="text-decoration-none text-dark hover-text-main d-flex align-items-center gap-2">
                        <BsFileEarmarkCheck className="text-main" /> Việc làm đã ứng tuyển
                      </Link>
                      <Link to="/tai-khoan/viec-lam-phu-hop" className="text-decoration-none text-dark hover-text-main d-flex align-items-center gap-2">
                        <BsHandThumbsUp className="text-main" /> Việc làm phù hợp
                      </Link>
                      <Link to="/so-sanh-viec-lam" className="text-decoration-none text-dark hover-text-main d-flex align-items-center gap-2">
                        <BsFiles className="text-main" /> So sánh việc làm
                      </Link>
                    </div>

                    <div className="text-uppercase text-muted fw-bold mb-2" style={{ fontSize: "11px", letterSpacing: "0.5px" }}>
                      CÔNG TY
                    </div>
                    <div className="d-grid gap-2" style={{ fontSize: "13.5px" }}>
                      <Link to="/cong-ty" className="text-decoration-none text-dark hover-text-main d-flex align-items-center gap-2">
                        <BsBuilding className="text-main" /> Danh sách công ty
                      </Link>
                      <Link to="/tai-khoan/cong-ty-dang-theo-doi" className="text-decoration-none text-dark hover-text-main d-flex align-items-center gap-2">
                        <BsHeart className="text-main" /> Công ty đang theo dõi
                      </Link>
                    </div>
                  </div>

                  {/* Cột 2: VIỆC LÀM THEO NHÓM NGHỀ (2 cột con) */}
                  <div className="col-md-5 border-end">
                    <div className="text-uppercase text-muted fw-bold mb-2" style={{ fontSize: "11px", letterSpacing: "0.5px" }}>
                      VIỆC LÀM THEO NHÓM NGHỀ
                    </div>
                    <div className="row g-2" style={{ fontSize: "13.5px" }}>
                      <div className="col-6 d-grid gap-2">
                        <Link to="/jobs?keyword=Chăm sóc khách hàng" className="text-decoration-none text-dark hover-text-main">Chăm sóc khách hàng</Link>
                        <Link to="/jobs?keyword=Kế toán" className="text-decoration-none text-dark hover-text-main">Kế toán/Kiểm toán/Thuế</Link>
                        <Link to="/jobs?keyword=Lao động phổ thông" className="text-decoration-none text-dark hover-text-main">Lao động phổ thông</Link>
                        <Link to="/jobs?keyword=Nhân sự" className="text-decoration-none text-dark hover-text-main">Nhân sự/Hành chính/Pháp chế</Link>
                      </div>
                      <div className="col-6 d-grid gap-2">
                        <Link to="/jobs?keyword=Công nghệ thông tin" className="text-decoration-none text-dark hover-text-main">Công nghệ thông tin</Link>
                        <Link to="/jobs?keyword=Kinh doanh" className="text-decoration-none text-dark hover-text-main">Kinh doanh/Bán hàng</Link>
                        <Link to="/jobs?keyword=Marketing" className="text-decoration-none text-dark hover-text-main">Marketing/PR/Quảng cáo</Link>
                        <Link to="/jobs?keyword=Thiết kế" className="text-decoration-none text-dark hover-text-main">Thiết kế/Sáng tạo</Link>
                      </div>
                    </div>
                  </div>

                  {/* Cột 3: VIỆC LÀM THEO LĨNH VỰC */}
                  <div className="col-md-4">
                    <div className="text-uppercase text-muted fw-bold mb-2" style={{ fontSize: "11px", letterSpacing: "0.5px" }}>
                      VIỆC LÀM THEO LĨNH VỰC
                    </div>
                    <div className="d-grid gap-2" style={{ fontSize: "13.5px" }}>
                      <Link to="/jobs?keyword=Agency" className="text-decoration-none text-dark hover-text-main">Agency (Design/Development)</Link>
                      <Link to="/jobs?keyword=Marketing" className="text-decoration-none text-dark hover-text-main">Agency (Marketing/Advertising)</Link>
                      <Link to="/jobs?keyword=Bán lẻ" className="text-decoration-none text-dark hover-text-main">Bán lẻ - Hàng tiêu dùng - FMCG</Link>
                      <Link to="/jobs?keyword=Công nghệ thông tin" className="text-decoration-none text-dark hover-text-main">Công nghệ thông tin</Link>
                      <Link to="/jobs?keyword=Viễn thông" className="text-decoration-none text-dark hover-text-main">Công nghệ - Viễn thông</Link>
                      <Link to="/companies" className="text-decoration-none text-dark hover-text-main">Đa ngành</Link>
                      <Link to="/jobs?keyword=Fintech" className="text-decoration-none text-dark hover-text-main">Fintech</Link>
                      <Link to="/jobs?keyword=Sản xuất" className="text-decoration-none text-dark hover-text-main">Sản xuất - Điện tử</Link>
                      <Link to="/jobs?keyword=Ngân hàng" className="text-decoration-none text-dark hover-text-main">Tài chính - Ngân hàng</Link>
                      <Link to="/jobs?keyword=Thương mại điện tử" className="text-decoration-none text-dark hover-text-main">Thương mại điện tử</Link>
                      <Link to="/jobs?keyword=Viễn thông" className="text-decoration-none text-dark hover-text-main">Viễn thông</Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Mega Menu: Tạo CV */}
          <div
            className="position-relative"
            onMouseEnter={() => setOpenMenu("cv")}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <span
              className={clsx(
                "nav-link py-3 px-2 d-flex align-items-center gap-1 pointer",
                (openMenu === "cv" || currentPage === "cv-templates" || currentPage === "resumes") && "text-main fw-bold"
              )}
              onClick={() => setOpenMenu(openMenu === "cv" ? null : "cv")}
            >
              Tạo CV {openMenu === "cv" ? <BsChevronUp style={{ fontSize: "11px" }} /> : <BsChevronDown style={{ fontSize: "11px" }} />}
            </span>

            {openMenu === "cv" && (
              <div
                className="position-absolute bg-white rounded-4 shadow-lg border p-4"
                style={{ top: "100%", left: 0, width: "520px", maxWidth: "90vw", zIndex: 1050 }}
                onClick={() => setOpenMenu(null)}
              >
                <div className="row g-4" style={{ fontSize: "13.5px" }}>
                  <div className="col-6 border-end">
                    <div className="text-uppercase text-muted fw-bold mb-2" style={{ fontSize: "11px" }}>QUẢN LÝ CV</div>
                    <div className="d-grid gap-2">
                      <Link to="/mau-cv" className="text-decoration-none text-dark hover-text-main d-flex align-items-center gap-2">
                        <BsFileEarmarkText className="text-main" /> Thư viện Mẫu CV
                      </Link>
                      <Link to="/candidate/resumes" className="text-decoration-none text-dark hover-text-main d-flex align-items-center gap-2">
                        <BsFiles className="text-main" /> Quản lý CV của tôi
                      </Link>
                      <Link to="/candidate/profile" className="text-decoration-none text-dark hover-text-main d-flex align-items-center gap-2">
                        <BsHandThumbsUp className="text-main" /> Hồ sơ kỹ năng &amp; KN
                      </Link>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="text-uppercase text-muted fw-bold mb-2" style={{ fontSize: "11px" }}>MẪU CV PHỔ BIẾN</div>
                    <div className="d-grid gap-2">
                      <Link to="/mau-cv" className="text-decoration-none text-dark hover-text-main">Mẫu CV Chuẩn ATS</Link>
                      <Link to="/mau-cv" className="text-decoration-none text-dark hover-text-main">Mẫu CV IT Developer</Link>
                      <Link to="/mau-cv" className="text-decoration-none text-dark hover-text-main">Mẫu CV Marketing / Kinh doanh</Link>
                      <Link to="/mau-cv" className="text-decoration-none text-dark hover-text-main">Mẫu CV Tiếng Anh</Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Mega Menu: Cẩm nang nghề nghiệp */}
          <div
            className="position-relative d-none d-md-block"
            onMouseEnter={() => setOpenMenu("blog")}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <span
              className={clsx(
                "nav-link py-3 px-2 d-flex align-items-center gap-1 pointer",
                (openMenu === "blog" || currentPage === "blog" || currentPage === "about" || currentPage === "help") && "text-main fw-bold"
              )}
              onClick={() => setOpenMenu(openMenu === "blog" ? null : "blog")}
            >
              Cẩm nang nghề nghiệp {openMenu === "blog" ? <BsChevronUp style={{ fontSize: "11px" }} /> : <BsChevronDown style={{ fontSize: "11px" }} />}
            </span>

            {openMenu === "blog" && (
              <div
                className="position-absolute bg-white rounded-4 shadow-lg border p-4"
                style={{ top: "100%", left: 0, width: "460px", maxWidth: "90vw", zIndex: 1050 }}
                onClick={() => setOpenMenu(null)}
              >
                <div className="row g-4" style={{ fontSize: "13.5px" }}>
                  <div className="col-6 border-end">
                    <div className="text-uppercase text-muted fw-bold mb-2" style={{ fontSize: "11px" }}>KIẾN THỨC</div>
                    <div className="d-grid gap-2">
                      <Link to="/blog" className="text-decoration-none text-dark hover-text-main d-flex align-items-center gap-2">
                        <BsBook className="text-main" /> Tất cả bài viết
                      </Link>
                      <Link to="/blog" className="text-decoration-none text-dark hover-text-main">Bí quyết viết CV</Link>
                      <Link to="/blog" className="text-decoration-none text-dark hover-text-main">Kỹ năng phỏng vấn</Link>
                      <Link to="/blog" className="text-decoration-none text-dark hover-text-main">Định hướng nghề nghiệp</Link>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="text-uppercase text-muted fw-bold mb-2" style={{ fontSize: "11px" }}>HỖ TRỢ</div>
                    <div className="d-grid gap-2">
                      <Link to="/gioi-thieu" className="text-decoration-none text-dark hover-text-main">Giới thiệu nền tảng</Link>
                      <Link to="/tro-giup" className="text-decoration-none text-dark hover-text-main">Trung tâm trợ giúp (FAQ)</Link>
                      <Link to="/lien-he" className="text-decoration-none text-dark hover-text-main">Liên hệ &amp; Báo lỗi</Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="me-auto"></div>
          {!isAuth ? (
            <div className="d-flex align-items-center gap-2">
              <Link
                to="/dang-ky"
                className="btn btn-sm btn-outline-secondary rounded-pill px-3 py-1 fw-500"
              >
                Đăng ký
              </Link>
              <Link
                to="/dang-nhap"
                className="btn btn-sm bg-main text-white rounded-pill px-3 py-1 fw-500 border-0"
              >
                Đăng nhập
              </Link>
              <a
                href="/employer/login"
                className="btn btn-sm btn-outline-dark rounded-pill px-3 py-1 fw-500 d-none d-sm-inline-block"
              >
                Đăng tuyển &amp; tìm hồ sơ
              </a>
            </div>
          ) : (
            <div className="d-flex align-items-center sidebar-right">
              <div
                className="position-relative"
                onMouseLeave={() => setShowListMsg(false)}
              >
                <BsBell
                  className="fs-3 me-4 pointer"
                  onClick={() => setShowListMsg(true)}
                />
                {hasNew && (
                  <div className="bell-new">
                    <BsFillCircleFill />
                  </div>
                )}
                <div
                  className={clsx(
                    "position-absolute bg-white rounded z-index-1 msg-list fw-normal shadow",
                    showListMsg ? "d-block" : "d-none"
                  )}
                >
                  {bellMsgs.length > 0 ? (
                    bellMsgs.map((item, index) => (
                      <div
                        key={"bell_msg" + index}
                        style={{ cursor: "pointer" }}
                        onClick={() => handleReadMsg(item)}
                        className={
                          "text-wrap px-2 py-1 hover-bg-1" + msgStyles[index]
                        }
                      >
                        {item.name}
                      </div>
                    ))
                  ) : (
                    <span className="ms-3">Không có thông báo nào</span>
                  )}
                </div>
              </div>
              {/* Nút tin nhắn kết nối */}
              <Link
                to="/tai-khoan/nha-tuyen-dung-muon-ket-noi"
                className="text-secondary hover-text-main me-3 fs-5"
                title="Nhà tuyển dụng muốn kết nối"
              >
                <BsChatDots />
              </Link>

              <div className="dropdown">
                <div
                  className="d-flex align-items-center gap-2 pointer dropdown-toggle"
                  data-bs-toggle="dropdown"
                >
                  <div
                    className="rounded-circle bg-main text-white fw-bold d-flex align-items-center justify-content-center"
                    style={{ width: "34px", height: "34px", fontSize: "15px" }}
                  >
                    {(candidate?.name?.firstname || "U").charAt(0).toUpperCase()}
                  </div>
                </div>
                <ul className="dropdown-menu dropdown-menu-end shadow border-0 rounded-3 mt-2">
                  <li className="px-3 py-2 border-bottom small text-muted">
                    Xin chào, <b className="text-dark">{candidate?.name?.firstname || "Ứng viên"}</b>
                  </li>
                  <li>
                    <Link className="dropdown-item py-2" to="/hoan-thien-ho-so">
                      Hoàn thiện hồ sơ (3 bước)
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item py-2" to="/tai-khoan/thong-tin-ca-nhan">
                      Tài khoản &amp; Hồ sơ cá nhân
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item py-2" to="/tai-khoan/cv-cua-toi">
                      CV của tôi
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item py-2" to="/viec-lam-da-luu">
                      Việc làm đã lưu
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item py-2" to="/tai-khoan/viec-lam-da-ung-tuyen">
                      Việc làm đã ứng tuyển
                    </Link>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button
                      type="button"
                      className="dropdown-item text-danger py-2"
                      onClick={handleLogout}
                    >
                      Đăng xuất
                    </button>
                  </li>
                </ul>
              </div>

              <div className="vr mx-3 d-none d-lg-block" style={{ height: "24px" }} />
              <a
                href="/employer/login"
                className="text-decoration-none d-none d-lg-block text-end"
                style={{ lineHeight: "1.2" }}
              >
                <div className="text-muted" style={{ fontSize: "11px" }}>Bạn là nhà tuyển dụng?</div>
                <div className="text-main fw-bold" style={{ fontSize: "13px" }}>Đăng tuyển ngay &raquo;</div>
              </a>
            </div>
          )}
        </Stack>
      </header>
      <main
        className="page-body"
        style={{ marginTop: "64px" }}
      >
        {!isAuth && <Login />}
        {props.children}
      </main>

      {/* Nút nổi góc dưới trái (giống ProCV) */}
      {!isCvEditor && (
        <div
          className="position-fixed d-none d-md-flex flex-column gap-2"
          style={{ left: "16px", bottom: "20px", zIndex: 1020 }}
        >
          <Link
            to="/candidate/saved-jobs"
            className="btn btn-light shadow-sm rounded-circle d-flex align-items-center justify-content-center border"
            style={{ width: "40px", height: "40px", color: "#dc3545" }}
            title="Việc làm đã lưu"
          >
            <BsHeartFill />
          </Link>
          <Link
            to="/lien-he"
            className="btn btn-light shadow-sm rounded-pill d-flex align-items-center gap-1 border px-3 py-1 small fw-500"
            style={{ fontSize: "12.5px" }}
          >
            <BsChatDots className="text-main" /> Góp ý
          </Link>
          <Link
            to="/tro-giup"
            className="btn bg-main text-white shadow-sm rounded-pill d-flex align-items-center gap-1 px-3 py-1 small fw-500 border-0"
            style={{ fontSize: "12.5px" }}
          >
            <BsHeadset /> Hỗ trợ
          </Link>
        </div>
      )}

      {/* Nút nổi góc dưới phải */}
      <Link
        to="/lien-he"
        className="btn bg-main text-white shadow rounded-pill position-fixed d-none d-md-flex align-items-center gap-2 px-3 py-2 fw-500 border-0"
        style={{ right: "20px", bottom: isCvEditor ? "68px" : "20px", zIndex: 1020, fontSize: "13px" }}
      >
        <BsChatDots /> Góp ý &amp; báo lỗi
      </Link>
      {!isCvEditor && (
      <footer className="border-top" style={{ paddingTop: "35px" }}>
        <div className="container">
          <div className="row">
            <div
              className="col-md-4"
              style={{ fontSize: "15.6px", paddingLeft: "27px" }}
            >
              <h5>Thông tin liên hệ</h5>
              <p>Email: LeDuyKhanh@tuyendung.com</p>
              <p>Điện thoại: 0964-896-782</p>
              <p>
                Địa chỉ: 41 Bàu Gia Thượng 1, Phường Cẩm Lệ, Thành phố Đà Nẵng, Việt Nam
              </p>
            </div>
            <div className="col-md-4" style={{ paddingLeft: "125px" }}>
              <h5>Chuyên mục</h5>
              <ul className="list-unstyled">
                <li>
                  <Link
                    to={"#"}
                    className="text-secondary text-decoration-none"
                  >
                    Việc làm IT
                  </Link>
                </li>
                <li>
                  <Link
                    to={"#"}
                    className="text-secondary text-decoration-none"
                  >
                    Việc làm Kế toán
                  </Link>
                </li>
                <li>
                  <Link
                    to={"#"}
                    className="text-secondary text-decoration-none"
                  >
                    Việc làm Kinh doanh
                  </Link>
                </li>
                <li>
                  <Link
                    to={"#"}
                    className="text-secondary text-decoration-none"
                  >
                    Việc làm Marketing
                  </Link>
                </li>
              </ul>
            </div>
            <div className="col-md-4" style={{ paddingLeft: "120px" }}>
              <h5>Liên kết</h5>
              <ul className="list-unstyled">
                <li>
                  <Link
                    to={"/"}
                    className="text-secondary text-decoration-none"
                  >
                    Trang chủ
                  </Link>
                </li>
                <li>
                  <Link
                    to={"/jobs"}
                    className="text-secondary text-decoration-none"
                  >
                    Danh sách việc làm
                  </Link>
                </li>
                <li>
                  <Link
                    to={"/mau-cv"}
                    className="text-secondary text-decoration-none"
                  >
                    Thư viện Mẫu CV
                  </Link>
                </li>
                <li>
                  <Link
                    to={"/so-sanh-viec-lam"}
                    className="text-secondary text-decoration-none"
                  >
                    So sánh việc làm
                  </Link>
                </li>
                <li>
                  <Link
                    to={"/blog"}
                    className="text-secondary text-decoration-none"
                  >
                    Cẩm nang nghề nghiệp
                  </Link>
                </li>
                <li>
                  <Link
                    to={"/gioi-thieu"}
                    className="text-secondary text-decoration-none"
                  >
                    Giới thiệu
                  </Link>
                </li>
                <li>
                  <Link
                    to={"/lien-he"}
                    className="text-secondary text-decoration-none"
                  >
                    Liên hệ &amp; Hỗ trợ
                  </Link>
                </li>
                <li>
                  <Link
                    to={"/tro-giup"}
                    className="text-secondary text-decoration-none"
                  >
                    Trung tâm trợ giúp (FAQ)
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <hr />
          <p className="text-center">© 2026 Tuyển dụng. All rights reserved.</p>
        </div>
      </footer>
      )}
    </>
  );
}

export default Layout;
