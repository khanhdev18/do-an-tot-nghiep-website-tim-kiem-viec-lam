import { AiTwotoneAppstore } from "react-icons/ai";
import {
  BsFillBriefcaseFill,
  BsFillPeopleFill,
  BsFillPersonFill,
  BsBriefcase,
  BsHeadset,
  BsArrowRight,
  BsBuilding,
  BsSpeedometer2,
  BsLightningCharge,
  BsFileEarmarkText,
  BsWindow,
  BsPeople,
  BsClockHistory,
  BsGear,
  BsMegaphone,
  BsChevronUp,
  BsChevronDown,
  BsList,
  BsBarChart,
  BsSearch,
  BsGlobe,
  BsBell,
  BsChatDots,
  BsCalendar3,
  BsFolder2Open,
  BsPersonBadge,
  BsArrowBarLeft,
  BsArrowBarRight,
} from "react-icons/bs";
import { useNavigate } from "react-router-dom";
import "./layout_style.css";
import { useContext, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import authApi from "../../../api/auth";
import employerApi from "../../../api/employer";
import { employerAuthActions } from "../../../redux/slices/employerAuthSlice";
import { AppContext } from "../../../App";
import clsx from "clsx";

const HOME = "/employer/home"; // trang giới thiệu hiện ra khi bấm DKCV

/* ===================== CSS (đặt thẳng trong file) ===================== */
/* Màu chủ đạo: #0d6efd (xanh btn-primary) - đậm hơn: #0a58ca - nền nhạt: #e7f1ff */
const css = `
:root{--tc-blue:#0d6efd;--tc-blue-dark:#0a58ca;--tc-blue-hover:#0b5ed7;--tc-soft:#e7f1ff;--tc-navy:#212529;--tc-text:#495057;--tc-bg:#f5f8ff}
.tc-header{position:fixed;top:0;left:0;right:0;z-index:1030;padding:14px 16px 0;pointer-events:none}
.tc-nav{pointer-events:auto;max-width:1230px;margin:0 auto;height:62px;background:#fff;border-radius:32px;padding:0 30px;display:flex;align-items:center;gap:20px;box-shadow:0 4px 20px rgba(33,37,41,.08)}
.tc-logo{cursor:pointer;font-size:30px;font-weight:800;letter-spacing:-1px;color:var(--tc-navy);line-height:1;border:0;background:none;padding:0}
.tc-logo span{color:var(--tc-blue)}
.tc-lang{display:flex;align-items:center;gap:6px;background:#f1f3f5;border-radius:20px;padding:7px 12px;font-size:13px}
.tc-flag{width:20px;height:20px;border-radius:50%;background:#da251d;color:#ffde00;font-size:11px;display:grid;place-items:center}
.tc-btn-gray{background:#f1f3f5;color:var(--tc-text);border:0;border-radius:8px;padding:9px 18px;font-size:14px;font-weight:600;display:flex;align-items:center;gap:8px;transition:background .15s}
.tc-btn-gray:hover{background:#e9ecef}
.tc-btn-blue{background:var(--tc-blue);color:#fff;border:0;border-radius:8px;padding:9px 22px;font-size:14px;font-weight:600;transition:background .15s;display:inline-flex;align-items:center;gap:8px}
.tc-btn-blue:hover{background:var(--tc-blue-hover)}
.tc-btn-outline{background:#fff;color:var(--tc-blue);border:1px solid var(--tc-blue);border-radius:8px;padding:12px 28px;font-weight:600;display:inline-flex;align-items:center;gap:8px;transition:all .15s}
.tc-btn-outline:hover{background:var(--tc-blue);color:#fff}
.tc-account{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #dee2e6;border-radius:22px;padding:5px 14px 5px 5px;cursor:pointer;font-size:14px;font-weight:600}
.tc-avatar{width:30px;height:30px;border-radius:50%;background:var(--tc-blue);color:#fff;display:grid;place-items:center}
.tc-side-item{display:flex;align-items:center;gap:12px;padding:10px 16px;border-radius:10px;font-weight:600;color:var(--tc-text);cursor:pointer;transition:background .15s}
.tc-side-item:hover{background:var(--tc-soft);color:var(--tc-blue)}
.tc-side-item.active{background:var(--tc-blue);color:#fff;box-shadow:0 3px 10px rgba(13,110,253,.3)}

.tc-landing{background:var(--tc-bg);color:var(--tc-navy)}
.tc-hero{text-align:center;padding:120px 16px 0;overflow:hidden}
.tc-hero h1{font-size:clamp(26px,3.2vw,38px);font-weight:700;margin:0;line-height:1.45}
.tc-hero h1 em{font-style:normal;color:var(--tc-blue)}
.tc-hero-cta{display:flex;gap:14px;justify-content:center;margin-top:22px}
.tc-stage{position:relative;height:300px;max-width:760px;margin:10px auto 0}
.tc-desk{position:absolute;left:0;right:0;bottom:38px;height:10px;background:#ced4da;border-radius:3px}
.tc-bot{position:absolute;left:24%;bottom:48px;width:130px;height:150px;background:radial-gradient(circle at 50% 35%,#2c4a7a 0 38%,#e9eef5 39%);border-radius:50% 50% 38% 38%}
.tc-float{position:absolute;background:linear-gradient(135deg,#6ea8fe,#0d6efd);color:#fff;border-radius:18px;padding:16px 20px;text-align:left;box-shadow:0 10px 24px rgba(13,110,253,.3);transform:perspective(600px) rotateY(-8deg)}
.tc-float.a{right:16%;top:10px;width:270px}
.tc-float.b{right:0;bottom:50px;width:250px;font-size:12px}
.tc-float strong{font-size:34px;font-style:italic;display:block;line-height:1}
.tc-floor{height:54px;background:#6ea8fe;border-top:12px solid #3d8bfd}
.tc-stats{max-width:1100px;margin:0 auto;padding:36px 16px;display:grid;grid-template-columns:repeat(4,1fr)}
.tc-stat{text-align:center;border-right:1px solid #dee2e6}
.tc-stat:last-child{border-right:0}
.tc-stat b{display:block;font-size:34px;color:var(--tc-blue);font-weight:700}
.tc-stat span{font-size:13px;font-weight:600}
.tc-section{background:#fff;padding:56px 16px}
.tc-h2{text-align:center;font-size:32px;font-weight:700;margin:0 0 8px}
.tc-sub{text-align:center;color:#6c757d;max-width:940px;margin:0 auto 40px}
.tc-attract{max-width:1100px;margin:0 auto;display:grid;grid-template-columns:1fr 1.2fr;gap:24px;align-items:center}
.tc-bigstat{text-align:center}
.tc-bigstat b{font-size:88px;color:var(--tc-blue);font-weight:800;letter-spacing:-3px}
.tc-bigstat div{color:var(--tc-blue);font-weight:700;font-size:22px}
.tc-points{border-left:2px solid var(--tc-blue);border-radius:0 0 0 80px;padding-left:28px;display:grid;gap:34px}
.tc-point h4{color:var(--tc-blue);font-size:17px;font-weight:700;margin:0 0 6px}
.tc-point p{margin:0;font-size:14px;color:var(--tc-text);line-height:1.7}
.tc-uni{padding:56px 16px 72px}
.tc-uni-list{display:flex;flex-wrap:wrap;gap:18px;justify-content:center;margin-bottom:44px}
.tc-uni-item{width:138px;height:116px;background:#fff;border-radius:58px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-size:12px;font-weight:700;box-shadow:0 4px 16px rgba(33,37,41,.06)}
.tc-uni-dot{width:40px;height:40px;border-radius:50%;background:var(--tc-soft);color:var(--tc-blue);display:grid;place-items:center;font-weight:800}
.tc-uni-panel{max-width:1200px;margin:0 auto;border-radius:40px 40px 0 0;padding:32px;background:linear-gradient(180deg,#9ec5fe,#eaf2ff);display:grid;grid-template-columns:1fr 1fr;gap:24px}
.tc-uni-cards{background:#fff;border-radius:20px;display:grid;grid-template-columns:1fr 1fr;overflow:hidden}
.tc-uni-cards>div{padding:24px;border-bottom:1px solid #eef1f5}
.tc-uni-cards>div:nth-child(odd){border-right:1px solid #eef1f5}
.tc-uni-cards h5{font-size:15px;font-weight:700;margin:0 0 10px}
.tc-uni-cards p{font-size:13px;color:var(--tc-text);margin:0;line-height:1.6}
.tc-uni-photo{border-radius:20px;min-height:300px;background:linear-gradient(160deg,#0a2a6b,#0d6efd 60%,#b6d4fe);display:grid;place-items:center;color:#fff;font-weight:700;text-align:center;padding:20px}
@media(max-width:991px){
  .tc-lang,.tc-btn-gray{display:none}
  .tc-nav{padding:0 16px}
  .tc-stats{grid-template-columns:repeat(2,1fr);row-gap:20px}
  .tc-attract,.tc-uni-panel{grid-template-columns:1fr}
  .tc-float.a{right:4%;width:220px}
  .tc-float.b{display:none}
}
`;

/* ===================== Dữ liệu trang giới thiệu ===================== */
const stats = [
  ["11M+", "Ứng viên tiềm năng"],
  ["9M+", "Lượt truy cập ứng viên hàng tháng"],
  ["700K+", "Doanh nghiệp tin dùng"],
  ["60K+", "Tin đăng hiển thị hàng tháng"],
];
const points = [
  ["Gợi ý việc làm bằng công nghệ AI", "Phân tích hồ sơ và hành vi tìm việc để tự động đề xuất việc làm phù hợp với từng ứng viên, giúp rút ngắn thời gian tìm việc và tăng khả năng kết nối với nhà tuyển dụng."],
  ["Tiếp cận ứng viên đa kênh", "Kết nối với ứng viên qua các kênh truyền thông trên LinkedIn, Facebook, TikTok, Threads, đồng thời tổ chức hàng nghìn sự kiện, hội thảo tại hơn 100 trường Đại học, Cao đẳng trên toàn quốc."],
  ["Bộ công cụ phát triển nghề nghiệp", "Tạo CV trực tuyến với đa dạng mẫu CV; test tính cách MBTI, MI; tính lương Gross - Net, thuế, bảo hiểm và nhiều công cụ hữu ích khác."],
];
const unis = ["FTU", "NEU", "TMU", "HUST", "VNU", "VNUHCM", "UEH"];
const programs = [
  ["CỔNG VIỆC LÀM MANG THƯƠNG HIỆU NHÀ TRƯỜNG", "Xây dựng cổng việc làm dành riêng cho sinh viên trường. Cung cấp công cụ nghề nghiệp, được tùy chỉnh theo đặc thù ngành học."],
  ["CÁC HOẠT ĐỘNG KẾT NỐI NGHỀ NGHIỆP", "Đồng tổ chức Ngày hội việc làm (Job Fair / Internship Fair). Tổ chức các chương trình thăm quan, trải nghiệm thực tế tại doanh nghiệp."],
  ["CÁC HOẠT ĐỘNG ĐÀO TẠO VÀ HỖ TRỢ SINH VIÊN", "Workshop kỹ năng, tư vấn hướng nghiệp và hỗ trợ viết CV cho sinh viên."],
];

/* ===================== Trang giới thiệu (hiện khi bấm DKCV) ===================== */
function Landing({ onPostJob, onConsult }) {
  return (
    <div className="tc-landing">
      <section className="tc-hero">
        <h1>
          Tuyển dụng Ứng viên phù hợp cùng <em>AI</em>
          <br />
          <em>Tiếp cận hàng triệu ứng viên đang tìm việc</em>
        </h1>
        <div className="tc-hero-cta">
          <button className="tc-btn-outline" onClick={onConsult}>
            <BsHeadset /> Tư vấn tuyển dụng
          </button>
          <button className="tc-btn-blue" style={{ padding: "12px 28px" }} onClick={onPostJob}>
            Đăng tin ngay <BsArrowRight />
          </button>
        </div>
        <div className="tc-stage">
          <div className="tc-float a">
            <small>Độ phù hợp CV</small>
            <strong>80%</strong>
          </div>
          <div className="tc-float b">
            <div>Đăng tin tuyển dụng với Toppy AI</div>
            <div style={{ background: "rgba(255,255,255,.3)", borderRadius: 6, padding: 8, margin: "8px 0" }}>Nhập mô tả công việc</div>
            <span style={{ background: "#fff", color: "#0d6efd", borderRadius: 12, padding: "3px 10px" }}>+ Tạo tin bằng AI</span>
          </div>
          <div className="tc-bot" />
          <div className="tc-desk" />
        </div>
        <div className="tc-floor" />
      </section>

      <section className="tc-stats">
        {stats.map(([n, l]) => (
          <div className="tc-stat" key={n}>
            <b>{n}</b>
            <span>{l}</span>
          </div>
        ))}
      </section>

      <section className="tc-section">
        <h2 className="tc-h2">DKCV thu hút ứng viên như thế nào?</h2>
        <p className="tc-sub">Hơn 11 triệu ứng viên lựa chọn DKCV để tìm việc, phát triển nghề nghiệp và khám phá cơ hội mới mỗi ngày.</p>
        <div className="tc-attract">
          <div className="tc-bigstat">
            <b>11M+</b>
            <div>Ứng viên đang tìm việc</div>
          </div>
          <div className="tc-points">
            {points.map(([t, d]) => (
              <div className="tc-point" key={t}>
                <h4>{t}</h4>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="tc-uni">
        <h2 className="tc-h2">DKCV University - Mạng lưới trường đại học đối tác</h2>
        <p className="tc-sub" style={{ marginBottom: 36 }}>
          DKCV là đơn vị tiên phong tổ chức hàng nghìn sự kiện, hội thảo lớn tại hơn 100+ trường Đại học, Cao đẳng toàn quốc trong suốt hơn 10 năm qua.
        </p>
        <div className="tc-uni-list">
          {unis.map((u) => (
            <div className="tc-uni-item" key={u}>
              <div className="tc-uni-dot">{u[0]}</div>
              {u}
            </div>
          ))}
        </div>
        <div className="tc-uni-panel">
          <div className="tc-uni-cards">
            {programs.map(([t, d], i) => (
              <div key={t} style={i === 2 ? { gridColumn: "1 / -1", borderRight: 0 } : undefined}>
                <h5>{t}</h5>
                <p>{d}</p>
              </div>
            ))}
          </div>
          <div className="tc-uni-photo">
            LỄ KÝ KẾT THỎA THUẬN HỢP TÁC
            <br />
            với các trường đại học đối tác
          </div>
        </div>
      </section>
    </div>
  );
}

/* ===================== Layout ===================== */
function Layout(props) {
  const nav = useNavigate();
  const { currentPage, setCurrentPage } = useContext(AppContext);

  const company = useSelector((state) => state.employerAuth.current.employer);
  const isAuth = useSelector((state) => state.employerAuth.isAuth);
  const dispatch = useDispatch();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [cvMenuOpen, setCvMenuOpen] = useState(true);
  const [talentMenuOpen, setTalentMenuOpen] = useState(true);
  const [accountMenuOpen, setAccountMenuOpen] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [unreadCvCount, setUnreadCvCount] = useState(0);

  const isLanding = currentPage === HOME;

  const handleLogout = async () => {
    try {
      await authApi.logout(2);
    } finally {
      dispatch(employerAuthActions.logout());
      localStorage.removeItem("employer_jwt");
      nav("/employer/login");
    }
  };

  const handleChangePage = (url) => {
    nav(url);
    setCurrentPage(url);
  };

  useEffect(() => {
    let isMounted = true;
    const token = localStorage.getItem("employer_jwt");
    if (!token) {
      sessionStorage.removeItem("emp_me_cache");
      dispatch(employerAuthActions.logout());
      nav("/employer/login", { replace: true });
      setIsCheckingAuth(false);
      return () => {
        isMounted = false;
      };
    }

    try {
      const cached = JSON.parse(sessionStorage.getItem("emp_me_cache") || "null");
      if (cached && cached.token === token && cached.user?.employer) {
        dispatch(employerAuthActions.setUser(cached.user));
        setIsCheckingAuth(false);
      }
    } catch {}

    authApi
      .getMe(2)
      .then((user) => {
        if (!isMounted) return;
        if (Number(user.role) !== 2 || !user.employer) {
          throw new Error("Phiên đăng nhập không thuộc tài khoản nhà tuyển dụng.");
        }
        sessionStorage.setItem("emp_me_cache", JSON.stringify({ token, user }));
        dispatch(employerAuthActions.setUser(user));
      })
      .catch(() => {
        if (!isMounted) return;
        sessionStorage.removeItem("emp_me_cache");
        localStorage.removeItem("employer_jwt");
        dispatch(employerAuthActions.logout());
        nav("/employer/login", { replace: true });
      })
      .finally(() => {
        if (isMounted) setIsCheckingAuth(false);
      });

    return () => {
      isMounted = false;
    };
  }, [dispatch, nav]);

  useEffect(() => {
    if (!isAuth || !company?.id) {
      setUnreadCvCount(0);
      return;
    }
    let active = true;
    const loadUnread = () => {
      employerApi
        .getCandidateCount("WAITING")
        .then((res) => {
          if (!active) return;
          setUnreadCvCount(Number(res?.count ?? 0));
        })
        .catch(() => {
          if (active) setUnreadCvCount(0);
        });
    };
    loadUnread();
    window.addEventListener("employer:cv-badge-refresh", loadUnread);
    return () => {
      active = false;
      window.removeEventListener("employer:cv-badge-refresh", loadUnread);
    };
  }, [isAuth, company?.id]);

  if (isCheckingAuth || !isAuth) return null;

  const isActivePath = (url) => {
    const path = window.location.pathname;
    return currentPage === url || path === url || path.startsWith(`${url}/`);
  };

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ background: "#f4f7fa" }}>
      <style>{css}</style>

      {isLanding ? (
        <>
          <header className="tc-header">
            <nav className="tc-nav">
              <button className="tc-logo" onClick={() => handleChangePage("/employer/app/tong-quan")}>
                DK<span>CV</span>
              </button>
              <div style={{ flex: 1 }} />
              <button className="tc-btn-gray" onClick={() => nav("/")}>
                <BsBriefcase /> Dành cho người tìm việc
              </button>
              <button className="tc-btn-blue" onClick={() => handleChangePage("/employer/jobs")}>
                Đăng tuyển &amp; Tìm CV
              </button>
            </nav>
          </header>
          <Landing
            onPostJob={() => handleChangePage("/employer/jobs")}
            onConsult={() => handleChangePage("/employer/candidates")}
          />
        </>
      ) : (
        <div className="d-flex flex-column flex-grow-1 min-vh-100">
          {/* FULL-WIDTH DARK TOPBAR GIỐNG TUYENDUNG.PROCV.SITE */}
          <header
            className="px-3 d-flex align-items-center justify-content-between text-white"
            style={{
              height: "54px",
              backgroundColor: "#0b1a24",
              borderBottom: "1px solid rgba(255,255,255,.08)",
              position: "sticky",
              top: 0,
              zIndex: 1030,
            }}
          >
            <div className="d-flex align-items-center gap-3">
              <button
                type="button"
                className="btn btn-sm text-white p-1 border-0"
                onClick={() => setSidebarOpen((v) => !v)}
                title="Đóng/Mở thanh điều hướng"
              >
                <BsList className="fs-4" />
              </button>
              <div
                className="fw-bold fs-4 pointer d-flex align-items-center gap-1"
                style={{ color: "#00b4e6", letterSpacing: "-0.5px" }}
                onClick={() => handleChangePage("/employer/app/tong-quan")}
              >
                Recruitment
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn btn-sm rounded-pill px-3 d-none d-lg-inline-flex align-items-center gap-2"
                style={{
                  backgroundColor: "rgba(0,180,230,.14)",
                  color: "#38bdf8",
                  border: "1px solid rgba(56,189,248,.3)",
                  fontSize: "12.5px",
                  fontWeight: 600,
                }}
                onClick={() => handleChangePage("/employer/app/tong-quan")}
              >
                <BsBarChart /> Khảo sát thị trường
              </button>

              <button
                type="button"
                className="btn btn-sm rounded-pill px-3 d-none d-md-inline-flex align-items-center gap-2"
                style={{
                  backgroundColor: "rgba(255,255,255,.08)",
                  color: "#e2e8f0",
                  border: "1px solid rgba(255,255,255,.14)",
                  fontSize: "12.5px",
                  fontWeight: 600,
                }}
                onClick={() => handleChangePage("/employer/app/tin-tuyen-dung/tao-moi?mode=manual")}
              >
                <BsFileEarmarkText /> Đăng tin
              </button>

              <button
                type="button"
                className="btn btn-sm rounded-pill px-3 d-none d-md-inline-flex align-items-center gap-2"
                style={{
                  backgroundColor: "rgba(255,255,255,.08)",
                  color: "#e2e8f0",
                  border: "1px solid rgba(255,255,255,.14)",
                  fontSize: "12.5px",
                  fontWeight: 600,
                }}
                onClick={() => handleChangePage("/employer/app/tim-ung-vien")}
              >
                <BsSearch /> Tìm CV
              </button>

              <button
                type="button"
                className="btn btn-sm rounded-pill px-3 d-none d-xl-inline-flex align-items-center gap-2"
                style={{
                  backgroundColor: "rgba(255,255,255,.08)",
                  color: "#e2e8f0",
                  border: "1px solid rgba(255,255,255,.14)",
                  fontSize: "12.5px",
                  fontWeight: 600,
                }}
                onClick={() => handleChangePage("/employer/app/kho-ung-vien")}
              >
                <BsChatDots /> Connect
              </button>

              <span
                className="rounded-pill px-2 py-1 d-none d-sm-inline-flex align-items-center gap-1"
                style={{
                  backgroundColor: "rgba(255,255,255,.08)",
                  border: "1px solid rgba(255,255,255,.14)",
                  fontSize: "12px",
                  color: "#e2e8f0",
                }}
              >
                <BsGlobe /> VI
              </span>

              <button
                type="button"
                className="btn btn-sm text-white-50 border-0 px-2"
                onClick={() => handleChangePage("/employer/app/thong-bao")}
                title="Thông báo hệ thống"
              >
                <BsBell className="fs-6 text-white" />
              </button>

              <div className="dropdown">
                <div
                  className="d-flex align-items-center gap-2 rounded-pill px-2 py-1 pointer dropdown-toggle"
                  style={{
                    backgroundColor: "rgba(255,255,255,.1)",
                    border: "1px solid rgba(255,255,255,.16)",
                  }}
                  data-bs-toggle="dropdown"
                >
                  <div
                    className="rounded-circle fw-bold d-grid place-items-center"
                    style={{
                      width: "26px",
                      height: "26px",
                      background: "#fff",
                      color: "#0b1a24",
                      fontSize: "12.5px",
                    }}
                  >
                    {(company?.name || "N").charAt(0).toUpperCase()}
                  </div>
                  <span
                    className="d-none d-lg-inline text-truncate text-white fw-semibold"
                    style={{ maxWidth: "145px", fontSize: "13px" }}
                  >
                    {company ? company.name : "Tài khoản"}
                  </span>
                </div>
                <ul className="dropdown-menu dropdown-menu-end shadow border-0 mt-2 rounded-3">
                  <li>
                    <button className="dropdown-item py-2" onClick={() => nav("/")}>
                      Trang dành cho Ứng viên
                    </button>
                  </li>
                  <li>
                    <button
                      className="dropdown-item py-2"
                      onClick={() => handleChangePage("/employer/app/cai-dat/thong-tin-tai-khoan")}
                    >
                      Cài đặt tài khoản
                    </button>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button className="dropdown-item text-danger fw-semibold py-2" onClick={handleLogout}>
                      Đăng xuất
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </header>

          <div className="d-flex flex-column flex-lg-row flex-grow-1">
            {/* DARK SIDEBAR GIỐNG TUYENDUNG.PROCV.SITE */}
            {sidebarOpen && (
              <aside
                className="text-white d-flex flex-column flex-shrink-0 py-3"
                style={{
                  width: sidebarCollapsed ? "72px" : "255px",
                  minWidth: sidebarCollapsed ? "72px" : "255px",
                  paddingLeft: sidebarCollapsed ? "10px" : "14px",
                  paddingRight: sidebarCollapsed ? "10px" : "14px",
                  backgroundColor: "#0f212d",
                  transition: "width .18s ease, min-width .18s ease",
                }}
              >
                {/* Thẻ thông tin Doanh nghiệp */}
                <div
                  className={`rounded-3 mb-3 ${sidebarCollapsed ? "p-2 d-flex justify-content-center" : "p-3"}`}
                  style={{ backgroundColor: "#172f3f", border: "1px solid rgba(255,255,255,.08)" }}
                  title={company?.name || "Doanh nghiệp"}
                >
                  <div className={`d-flex align-items-center gap-2 ${sidebarCollapsed ? "" : "mb-2"}`}>
                    <div
                      className="rounded-circle fw-bold d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: "38px",
                        height: "38px",
                        backgroundColor: "#0099cc",
                        color: "#fff",
                        fontSize: "16px",
                      }}
                    >
                      {(company?.name || "C").charAt(0).toUpperCase()}
                    </div>
                    {!sidebarCollapsed && (
                      <div className="overflow-hidden">
                        <div className="fw-bold small text-truncate text-white">
                          {company?.name || "Doanh nghiệp"}
                        </div>
                        <div className="text-white-50" style={{ fontSize: "11.5px" }}>
                          Mã NTD: #{company?.id || "0001"}
                        </div>
                      </div>
                    )}
                  </div>
                  {!sidebarCollapsed && (
                    <div style={{ fontSize: "12px" }} className="text-white-50">
                      Tài khoản xác thực:{" "}
                      <span style={{ color: "#38d9a9", fontWeight: 700 }}>Cấp 3/3</span>
                    </div>
                  )}
                </div>

                {/* Danh sách Menu */}
                <div className="d-flex flex-column gap-1 flex-grow-1" style={{ fontSize: "14px" }}>
                  {[
                    { url: "/employer/app/tong-quan", label: "Bảng tin", icon: <BsSpeedometer2 /> },
                    { url: "/employer/app/chien-dich", label: "Chiến dịch tuyển dụng", icon: <BsLightningCharge /> },
                    { url: "/employer/app/tin-tuyen-dung", label: "Tin tuyển dụng", icon: <BsFileEarmarkText /> },
                  ].map((m) => {
                    const active = isActivePath(m.url);
                    return (
                      <div
                        key={m.url}
                        className={`d-flex align-items-center ${sidebarCollapsed ? "justify-content-center px-2" : "gap-3 px-3"} py-2 rounded-3 pointer`}
                        style={{
                          backgroundColor: active ? "#123c4f" : "transparent",
                          color: active ? "#fff" : "#cbd5e1",
                          borderLeft: active ? "3px solid #00b4e6" : "3px solid transparent",
                          fontWeight: active ? 600 : 400,
                        }}
                        title={m.label}
                        onClick={() => handleChangePage(m.url)}
                      >
                        <span className="fs-6" style={{ color: active ? "#00b4e6" : "#94a3b8" }}>
                          {m.icon}
                        </span>
                        {!sidebarCollapsed && <span>{m.label}</span>}
                      </div>
                    );
                  })}

                  {/* Nhóm menu Quản lý CV */}
                  <div>
                    <div
                      className={`d-flex align-items-center ${sidebarCollapsed ? "justify-content-center px-2" : "justify-content-between px-3"} py-2 rounded-3 pointer`}
                      style={{
                        backgroundColor:
                          isActivePath("/employer/app/ho-so-ung-tuyen") || isActivePath("/employer/app/yeu-cau-ket-noi")
                            ? "#123c4f"
                            : "transparent",
                        color:
                          isActivePath("/employer/app/ho-so-ung-tuyen") || isActivePath("/employer/app/yeu-cau-ket-noi")
                            ? "#fff"
                            : "#cbd5e1",
                        borderLeft:
                          isActivePath("/employer/app/ho-so-ung-tuyen") || isActivePath("/employer/app/yeu-cau-ket-noi")
                            ? "3px solid #00b4e6"
                            : "3px solid transparent",
                      }}
                      title="Quản lý CV"
                      onClick={() =>
                        sidebarCollapsed
                          ? handleChangePage("/employer/app/ho-so-ung-tuyen")
                          : setCvMenuOpen(!cvMenuOpen)
                      }
                    >
                      <span className="d-flex align-items-center gap-3">
                        <BsPeople className="fs-6" style={{ color: "#94a3b8" }} />
                        {!sidebarCollapsed && <span>Quản lý CV</span>}
                      </span>
                      {!sidebarCollapsed && (
                        <span className="d-flex align-items-center gap-2">
                          {unreadCvCount > 0 && (
                            <span
                              className="badge rounded-pill"
                              style={{
                                backgroundColor: "#ef4444",
                                color: "#fff",
                                fontSize: "11px",
                                fontWeight: 700,
                                padding: "3px 7px",
                              }}
                            >
                              {unreadCvCount > 99 ? "99+" : unreadCvCount}
                            </span>
                          )}
                          {cvMenuOpen ? <BsChevronUp style={{ fontSize: "11px" }} /> : <BsChevronDown style={{ fontSize: "11px" }} />}
                        </span>
                      )}
                    </div>

                    {!sidebarCollapsed && cvMenuOpen && (
                      <div
                        className="ms-4 ps-3 d-flex flex-column gap-1 my-1"
                        style={{ borderLeft: "1px solid rgba(255,255,255,.15)" }}
                      >
                        {[
                          { url: "/employer/app/ho-so-ung-tuyen", label: "CV ứng tuyển" },
                          { url: "/employer/app/yeu-cau-ket-noi", label: "Quản lý yêu cầu kết nối CV" },
                        ].map((sub) => {
                          const active = isActivePath(sub.url);
                          return (
                            <div
                              key={sub.url}
                              className="px-2 py-2 rounded-2 pointer"
                              style={{
                                fontSize: "13px",
                                color: active ? "#00b4e6" : "#cbd5e1",
                                fontWeight: active ? 600 : 400,
                                backgroundColor: active ? "rgba(0,180,230,.1)" : "transparent",
                              }}
                              onClick={() => handleChangePage(sub.url)}
                            >
                              {sub.label}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Lịch phỏng vấn */}
                  {(() => {
                    const active = isActivePath("/employer/app/lich-phong-van");
                    return (
                      <div
                        className={`d-flex align-items-center ${sidebarCollapsed ? "justify-content-center px-2" : "gap-3 px-3"} py-2 rounded-3 pointer`}
                        style={{
                          backgroundColor: active ? "#123c4f" : "transparent",
                          color: active ? "#fff" : "#cbd5e1",
                          borderLeft: active ? "3px solid #00b4e6" : "3px solid transparent",
                          fontWeight: active ? 600 : 400,
                        }}
                        title="Lịch phỏng vấn"
                        onClick={() => handleChangePage("/employer/app/lich-phong-van")}
                      >
                        <span className="fs-6" style={{ color: active ? "#00b4e6" : "#94a3b8" }}>
                          <BsCalendar3 />
                        </span>
                        {!sidebarCollapsed && <span>Lịch phỏng vấn</span>}
                      </div>
                    );
                  })()}

                  {/* Nhóm menu Nguồn ứng viên */}
                  <div>
                    <div
                      className={`d-flex align-items-center ${sidebarCollapsed ? "justify-content-center px-2" : "justify-content-between px-3"} py-2 rounded-3 pointer`}
                      style={{ color: "#cbd5e1" }}
                      title="Nguồn ứng viên"
                      onClick={() =>
                        sidebarCollapsed
                          ? handleChangePage("/employer/app/tim-ung-vien")
                          : setTalentMenuOpen(!talentMenuOpen)
                      }
                    >
                      <span className="d-flex align-items-center gap-3">
                        <BsFolder2Open className="fs-6" style={{ color: "#94a3b8" }} />
                        {!sidebarCollapsed && <span>Nguồn ứng viên</span>}
                      </span>
                      {!sidebarCollapsed &&
                        (talentMenuOpen ? <BsChevronUp style={{ fontSize: "11px" }} /> : <BsChevronDown style={{ fontSize: "11px" }} />)}
                    </div>

                    {!sidebarCollapsed && talentMenuOpen && (
                      <div
                        className="ms-4 ps-3 d-flex flex-column gap-1 my-1"
                        style={{ borderLeft: "1px solid rgba(255,255,255,.15)" }}
                      >
                        {[
                          { url: "/employer/app/tim-ung-vien", label: "Tìm CV" },
                          { url: "/employer/app/kho-ung-vien", label: "Kho ứng viên tiềm năng" },
                          { url: "/employer/app/ung-vien-bi-chan", label: "Danh sách đen" },
                        ].map((sub) => {
                          const active = isActivePath(sub.url);
                          return (
                            <div
                              key={sub.url}
                              className="px-2 py-2 rounded-2 pointer"
                              style={{
                                fontSize: "13px",
                                color: active ? "#00b4e6" : "#cbd5e1",
                                fontWeight: active ? 600 : 400,
                                backgroundColor: active ? "rgba(0,180,230,.1)" : "transparent",
                              }}
                              onClick={() => handleChangePage(sub.url)}
                            >
                              {sub.label}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Trang công ty */}
                  {(() => {
                    const active = isActivePath("/employer/app/trang-cong-ty");
                    return (
                      <div
                        className={`d-flex align-items-center ${sidebarCollapsed ? "justify-content-center px-2" : "gap-3 px-3"} py-2 rounded-3 pointer`}
                        style={{
                          backgroundColor: active ? "#123c4f" : "transparent",
                          color: active ? "#fff" : "#cbd5e1",
                          borderLeft: active ? "3px solid #00b4e6" : "3px solid transparent",
                          fontWeight: active ? 600 : 400,
                        }}
                        title="Trang công ty"
                        onClick={() => handleChangePage("/employer/app/trang-cong-ty")}
                      >
                        <span className="fs-6" style={{ color: active ? "#00b4e6" : "#94a3b8" }}>
                          <BsWindow />
                        </span>
                        {!sidebarCollapsed && <span>Trang công ty</span>}
                      </div>
                    );
                  })()}

                  {/* Nhóm menu Tài khoản */}
                  <div>
                    <div
                      className={`d-flex align-items-center ${sidebarCollapsed ? "justify-content-center px-2" : "justify-content-between px-3"} py-2 rounded-3 pointer`}
                      style={{ color: "#cbd5e1" }}
                      title="Tài khoản"
                      onClick={() =>
                        sidebarCollapsed
                          ? handleChangePage("/employer/app/cai-dat/thong-tin-tai-khoan")
                          : setAccountMenuOpen(!accountMenuOpen)
                      }
                    >
                      <span className="d-flex align-items-center gap-3">
                        <BsPersonBadge className="fs-6" style={{ color: "#94a3b8" }} />
                        {!sidebarCollapsed && <span>Tài khoản</span>}
                      </span>
                      {!sidebarCollapsed &&
                        (accountMenuOpen ? <BsChevronUp style={{ fontSize: "11px" }} /> : <BsChevronDown style={{ fontSize: "11px" }} />)}
                    </div>

                    {!sidebarCollapsed && accountMenuOpen && (
                      <div
                        className="ms-4 ps-3 d-flex flex-column gap-1 my-1"
                        style={{ borderLeft: "1px solid rgba(255,255,255,.15)" }}
                      >
                        {[
                          { url: "/employer/app/thong-bao", label: "Thông báo hệ thống" },
                          { url: "/employer/app/lich-su-hoat-dong", label: "Lịch sử hoạt động" },
                          { url: "/employer/app/cai-dat/thong-tin-tai-khoan", label: "Cài đặt tài khoản" },
                        ].map((sub) => {
                          const active = isActivePath(sub.url);
                          return (
                            <div
                              key={sub.url}
                              className="px-2 py-2 rounded-2 pointer"
                              style={{
                                fontSize: "13px",
                                color: active ? "#00b4e6" : "#cbd5e1",
                                fontWeight: active ? 600 : 400,
                                backgroundColor: active ? "rgba(0,180,230,.1)" : "transparent",
                              }}
                              onClick={() => handleChangePage(sub.url)}
                            >
                              {sub.label}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Thu gọn menu */}
                <div
                  className="pt-2 mt-3"
                  style={{ borderTop: "1px solid rgba(255,255,255,.1)" }}
                >
                  <button
                    type="button"
                    className={`btn btn-sm w-100 d-flex align-items-center ${sidebarCollapsed ? "justify-content-center" : "gap-2 px-3"} py-2 text-start border-0`}
                    style={{ backgroundColor: "transparent", color: "#cbd5e1", fontSize: "13.5px" }}
                    onClick={() => setSidebarCollapsed((v) => !v)}
                  >
                    {sidebarCollapsed ? <BsArrowBarRight className="fs-6" /> : <BsArrowBarLeft className="fs-6" />}
                    {!sidebarCollapsed && <span>Thu gọn menu</span>}
                  </button>
                </div>
              </aside>
            )}

            {/* VÙNG BÊN PHẢI: NỘI DUNG CHÍNH */}
            <div className="flex-grow-1 d-flex flex-column min-w-0">
              <main className="flex-grow-1 p-3 p-md-4 w-100" style={{ backgroundColor: "#f3f6f9" }}>
                {props.children}
              </main>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Layout;