import axios from "axios";
import { useContext, useEffect, useState } from "react";
import {
  BsChevronLeft,
  BsChevronRight,
  BsSearch,
  BsHeart,
  BsLightbulbFill,
  BsLightningChargeFill,
  BsStars,
  BsArrowRight,
  BsFileEarmarkText,
  BsPencilSquare,
  BsCpu,
  BsFileEarmarkPdf,
  BsLaptop,
  BsGraphUp,
  BsPeople,
  BsTools,
  BsMegaphone,
  BsCalculator,
  BsHeadset,
  BsPalette,
  BsBuilding,
  BsBriefcase,
  BsGeoAltFill,
  BsRobot,
  BsTelephoneFill,
  BsEnvelopeFill,
  BsSendFill,
  BsBarChartFill,
} from "react-icons/bs";
import dayjs from "dayjs";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import jobApi from "../../api/job";
import industryApi from "../../api/industry";
import locationApi from "../../api/location";
import { AppContext } from "../../App";

const user_icon = process.env.PUBLIC_URL + "/image/user_icon.png";
const poster = process.env.PUBLIC_URL + "/image/poster4.jpg";

const procvCss = `
.pc-top-band{
  background: linear-gradient(135deg, #00465e 0%, #007399 55%, #0099cc 100%);
  padding: 18px 0 34px;
  color: #fff;
}
.pc-suggest-pill{
  background: rgba(255,255,255,.15);
  color: #fff;
  border: 1px solid rgba(255,255,255,.25);
  border-radius: 20px;
  padding: 4px 13px;
  font-size: 12.5px;
  text-decoration: none;
  white-space: nowrap;
  transition: background .15s;
}
.pc-suggest-pill:hover{background: rgba(255,255,255,.28); color: #fff;}
.pc-suggest-pill.hot{
  background: #ffd43b;
  color: #212529;
  border-color: #ffd43b;
  font-weight: 700;
}
.pc-hero-card{
  background: #fff;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 60, 82, .16);
}
.pc-cat-item{
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  font-size: 13.5px;
  font-weight: 500;
  color: #334155;
  text-decoration: none;
  border-radius: 8px;
  transition: background .15s, color .15s;
}
.pc-cat-item:hover{background: #e7f5fa; color: #0099cc;}
.pc-loc-pill{
  border: 1px solid #dee2e6;
  background: #fff;
  color: #495057;
  border-radius: 20px;
  padding: 5px 14px;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: all .15s;
}
.pc-loc-pill:hover{border-color: #0099cc; color: #0099cc;}
.pc-loc-pill.active{
  background: #0099cc;
  color: #fff;
  border-color: #0099cc;
  font-weight: 600;
}
.pc-job-mini{
  background: #fff;
  border: 1px solid #e9eef5;
  border-radius: 12px;
  padding: 14px;
  transition: border-color .15s, box-shadow .15s;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.pc-job-mini:hover{
  border-color: #0099cc;
  box-shadow: 0 6px 18px rgba(0, 153, 204, .1);
}
.pc-tag-gray{
  background: #f1f5f9;
  color: #475569;
  border-radius: 6px;
  padding: 3px 8px;
  font-size: 12px;
  font-weight: 500;
}
.pc-flash-band{
  background: linear-gradient(125deg, #003e54 0%, #006c91 55%, #0099cc 100%);
  color: #fff;
  padding: 44px 0;
}
.pc-flash-item{
  background: #fff;
  color: #212529;
  border-radius: 12px;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  transition: transform .15s;
}
.pc-flash-item:hover{transform: translateX(4px); color: #0099cc;}
.pc-cv-band{
  background: linear-gradient(180deg, #f7fbfe 0%, #dceff7 100%);
  padding: 52px 0;
}
.pc-cv-feature{
  background: rgba(255,255,255,.92);
  border: 1px solid #e2edf5;
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.pc-cv-book{
  width: 240px;
  height: 310px;
  margin: 0 auto;
  border-radius: 6px 16px 16px 6px;
  background: linear-gradient(155deg, #00465e 0%, #0077a3 55%, #0099cc 100%);
  color: #fff;
  padding: 30px 24px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-shadow: -8px 12px 28px rgba(0, 56, 82, .28);
  border-left: 8px solid #003344;
  text-decoration: none;
  transition: transform .2s;
}
.pc-cv-book:hover{transform: translateY(-4px) rotate(-1deg); color: #fff;}
.pc-ind-card{
  background: #fff;
  border: 1px solid #e8eef5;
  border-radius: 14px;
  padding: 20px 14px;
  text-align: center;
  text-decoration: none;
  color: #212529;
  display: block;
  transition: border-color .15s, box-shadow .15s;
  height: 100%;
}
.pc-ind-card:hover{
  border-color: #0099cc;
  box-shadow: 0 6px 18px rgba(0, 153, 204, .12);
  color: #0099cc;
}
.pc-eco-box{
  background: linear-gradient(90deg, #eef6fa 0%, #e1f1f8 100%);
  border: 1px solid #cde4ef;
  border-radius: 16px;
  padding: 24px 28px;
}
.pc-comp-box{
  background: #fff;
  border: 1px solid #e8eef5;
  border-radius: 14px;
  padding: 18px 12px;
  text-align: center;
  text-decoration: none;
  color: #212529;
  display: block;
  height: 100%;
  transition: border-color .15s, box-shadow .15s;
}
.pc-comp-box:hover{
  border-color: #0099cc;
  box-shadow: 0 6px 18px rgba(0, 153, 204, .1);
}
`;

const SUGGEST_TAGS = [
  "Lập trình viên React",
  "Kế toán tổng hợp",
  "Nhân viên kinh doanh",
  "Marketing Executive",
  "Chăm sóc khách hàng",
  "Data Analyst",
];

const FEATURED_INDUSTRIES = [
  { name: "Công nghệ thông tin", count: "71 việc làm", icon: <BsLaptop className="fs-2 text-main" /> },
  { name: "Kinh doanh / Bán hàng", count: "23 việc làm", icon: <BsGraphUp className="fs-2 text-primary" /> },
  { name: "Nhân sự / Hành chính", count: "22 việc làm", icon: <BsPeople className="fs-2 text-warning" /> },
  { name: "Kỹ thuật / Sản xuất", count: "21 việc làm", icon: <BsTools className="fs-2 text-secondary" /> },
  { name: "Marketing / PR / Quảng cáo", count: "17 việc làm", icon: <BsMegaphone className="fs-2 text-danger" /> },
  { name: "Kế toán / Kiểm toán / Thuế", count: "17 việc làm", icon: <BsCalculator className="fs-2 text-success" /> },
  { name: "Chăm sóc khách hàng", count: "11 việc làm", icon: <BsHeadset className="fs-2 text-info" /> },
  { name: "Thiết kế / Sáng tạo", count: "11 việc làm", icon: <BsPalette className="fs-2 text-primary" /> },
];

function Home() {
  const nav = useNavigate();
  const { setCurrentPage } = useContext(AppContext);
  const isAuth = useSelector((state) => state.candAuth.isAuth);

  const [searchKeyword, setSearchKeyword] = useState("");
  const [industries, setIndustries] = useState([]);
  const [indPage, setIndPage] = useState(0);
  const [locations, setLocations] = useState([]);
  const [selectedLocId, setSelectedLocId] = useState("");

  const [hotJobs, setHotJobs] = useState([]);
  const [flashJobs, setFlashJobs] = useState([]);
  const [hotCompanies, setHotCompanies] = useState([]);
  const [jobPage, setJobPage] = useState({ links: [] });
  const [curPage, setCurPage] = useState(1);
  const [bannerIdx, setBannerIdx] = useState(0);
  const [siteStats, setSiteStats] = useState({
    total_candidates: 0,
    total_jobs: 0,
    total_employers: 0,
    industries: [],
  });
  const [cvSlide, setCvSlide] = useState(0);
  const [hotlineTab, setHotlineTab] = useState("candidate");
  const [chatInput, setChatInput] = useState("");
  const [chatMsgs, setChatMsgs] = useState([
    {
      from: "bot",
      text: "Chào bạn! Mình là tư vấn viên tuyển dụng, mình có thể giúp gì cho hành trình tìm việc của bạn?",
    },
  ]);

  const CV_BOOK_SLIDES = [
    { name: "Tinh Gọn", color: "#0099cc", desc: "Bố cục 2 cột rõ ràng, dễ đọc" },
    { name: "Hiện đại Pro", color: "#0d6efd", desc: "Phong cách trẻ trung, nổi bật kỹ năng" },
    { name: "Chuẩn ATS", color: "#007399", desc: "Tối ưu vượt qua hệ thống lọc tự động" },
    { name: "IT Developer", color: "#005b7a", desc: "Chuyên biệt cho lập trình viên & Tech" },
    { name: "Marketing / Kinh doanh", color: "#198754", desc: "Nhấn mạnh thành tích & số liệu KPI" },
  ];

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const userText = chatInput.trim();
    setChatMsgs((prev) => [
      ...prev,
      { from: "user", text: userText },
      {
        from: "bot",
        text: "Cảm ơn bạn! Bạn có thể cập nhật đầy đủ kỹ năng ở mục Hoàn thiện hồ sơ hoặc dùng Thư viện Mẫu CV chuẩn ATS để tăng tỷ lệ được mời phỏng vấn lên 3 lần.",
      },
    ]);
    setChatInput("");
  };

  const getHotJobs = async (apiURL) => {
    if (!apiURL) return;
    await axios
      .get(apiURL)
      .then((res) => {
        const list = res.data?.data || [];
        setHotJobs(list);
        if (flashJobs.length === 0) setFlashJobs(list.slice(0, 3));
        const pageInfo = { ...res.data };
        delete pageInfo.data;
        setJobPage(pageInfo);
        setCurPage(res.data.current_page || 1);
      })
      .catch((err) => console.log(err));
  };

  const handleFilterByLocation = async (locId) => {
    setSelectedLocId(locId);
    if (!locId) {
      getHotJobs("http://127.0.0.1:8000/api/jobs/getHotList");
      return;
    }
    try {
      const res = await jobApi.getList({ page: 1, location_id: [locId] });
      setHotJobs((res.data || []).slice(0, 6));
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    setCurrentPage("home");
    getHotJobs("http://127.0.0.1:8000/api/jobs/getHotList");
    axios
      .get("http://127.0.0.1:8000/api/companies/getHotList")
      .then((res) => setHotCompanies(res.data || []))
      .catch((err) => console.log(err));
    industryApi
      .getAll()
      .then((res) => setIndustries(res.inf || []))
      .catch(() => {});
    locationApi
      .getAll()
      .then((res) => setLocations(Array.isArray(res) ? res : []))
      .catch(() => {});
    axios
      .get("http://127.0.0.1:8000/api/stats")
      .then((res) => {
        if (res.data) setSiteStats(res.data);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isAuth) {
      jobApi
        .getRecommended()
        .then((res) => {
          if (Array.isArray(res) && res.length > 0) {
            setFlashJobs(res.slice(0, 3));
          }
        })
        .catch(() => {});
    }
  }, [isAuth]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchKeyword.trim();
    nav(q ? `/jobs?keyword=${encodeURIComponent(q)}` : "/jobs");
  };

  const indPerPage = 6;
  const totalIndPages = Math.max(1, Math.ceil(industries.length / indPerPage));
  const visibleIndustries = industries.slice(indPage * indPerPage, (indPage + 1) * indPerPage);

  return (
    <div className="bg-white">
      <style>{procvCss}</style>

      {/* ================= 1. DẢI TÌM KIẾM & BANNER CHÍNH (GIỐNG ẢNH 1) ================= */}
      <section className="pc-top-band">
        <div className="container">
          {/* Thanh tìm kiếm + Gợi ý từ khóa */}
          <form onSubmit={handleSearch} className="bg-white rounded-pill p-1 d-flex align-items-center shadow-sm mx-auto mb-3" style={{ maxWidth: "780px" }}>
            <BsSearch className="text-main ms-3 me-2 fs-5" />
            <input
              type="text"
              className="form-control border-0 shadow-none"
              placeholder="Tìm kiếm vị trí tuyển dụng, kỹ năng, công ty..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
            <button type="submit" className="btn bg-main text-white rounded-pill px-4 fw-bold border-0">
              Tìm việc
            </button>
          </form>

          <div className="d-flex align-items-center justify-content-center gap-2 flex-wrap mb-4">
            <span className="small opacity-75">Gợi ý:</span>
            <Link to="/viec-lam-gan-ban" className="pc-suggest-pill hot">
              <BsGeoAltFill className="me-1" /> Tìm việc gần tôi
            </Link>
            {SUGGEST_TAGS.map((tag) => (
              <Link key={tag} to={`/jobs?keyword=${encodeURIComponent(tag)}`} className="pc-suggest-pill">
                {tag}
              </Link>
            ))}
          </div>

          {/* Card trắng: Danh mục bên trái + Banner Slider bên phải */}
          <div className="pc-hero-card row g-0 text-dark">
            <div className="col-lg-3 border-end p-3 d-flex flex-column justify-content-between">
              <div>
                {visibleIndustries.length > 0 ? (
                  visibleIndustries.map((ind) => (
                    <Link
                      key={ind.id}
                      to={`/jobs?keyword=${encodeURIComponent(ind.name)}`}
                      className="pc-cat-item"
                    >
                      <span className="text-truncate">{ind.name}</span>
                      <BsChevronRight className="small text-muted flex-shrink-0" />
                    </Link>
                  ))
                ) : (
                  FEATURED_INDUSTRIES.slice(0, 6).map((ind) => (
                    <Link
                      key={ind.name}
                      to={`/jobs?keyword=${encodeURIComponent(ind.name)}`}
                      className="pc-cat-item"
                    >
                      <span className="text-truncate">{ind.name}</span>
                      <BsChevronRight className="small text-muted flex-shrink-0" />
                    </Link>
                  ))
                )}
              </div>

              <div className="d-flex justify-content-between align-items-center pt-2 px-2 border-top mt-2">
                <span className="small text-muted">{indPage + 1}/{totalIndPages}</span>
                <div className="d-flex gap-1">
                  <button
                    type="button"
                    className="btn btn-sm btn-light border rounded-circle"
                    onClick={() => setIndPage((p) => (p > 0 ? p - 1 : totalIndPages - 1))}
                  >
                    <BsChevronLeft />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-light border rounded-circle"
                    onClick={() => setIndPage((p) => (p + 1) % totalIndPages)}
                  >
                    <BsChevronRight />
                  </button>
                </div>
              </div>
            </div>

            <div className="col-lg-9 position-relative bg-light" style={{ minHeight: "290px" }}>
              {bannerIdx === 0 ? (
                <img
                  src={poster}
                  alt="Banner tuyển dụng"
                  className="w-100 h-100"
                  style={{ objectFit: "cover", maxHeight: "320px" }}
                />
              ) : (
                <div
                  className="w-100 h-100 p-4 p-md-5 text-white d-flex flex-column justify-content-center"
                  style={{
                    background: "linear-gradient(135deg, #005b7a 0%, #0099cc 60%, #0d6efd 100%)",
                    minHeight: "300px",
                  }}
                >
                  <span className="badge bg-white text-main align-self-start mb-2 px-3 py-1 rounded-pill fw-bold">
                    AI MATCHING PLATFORM
                  </span>
                  <h2 className="fw-bold mb-2">Kết nối ứng viên &amp; doanh nghiệp chuẩn xác</h2>
                  <p className="opacity-75 mb-3" style={{ maxWidth: "540px" }}>
                    Tạo CV chuẩn ATS miễn phí và để thuật toán AI tự động so khớp kỹ năng với hàng trăm công việc hấp dẫn.
                  </p>
                  <div className="d-flex gap-2">
                    <Link to="/mau-cv" className="btn bg-white text-main fw-bold rounded-pill px-4">
                      Tạo CV ngay
                    </Link>
                    <Link to="/jobs" className="btn btn-outline-light fw-bold rounded-pill px-4">
                      Khám phá việc làm
                    </Link>
                  </div>
                </div>
              )}

              <button
                type="button"
                className="btn btn-light btn-sm rounded-circle shadow position-absolute top-50 start-0 translate-middle-y ms-2"
                onClick={() => setBannerIdx((i) => (i === 0 ? 1 : 0))}
              >
                <BsChevronLeft />
              </button>
              <button
                type="button"
                className="btn btn-light btn-sm rounded-circle shadow position-absolute top-50 end-0 translate-middle-y me-2"
                onClick={() => setBannerIdx((i) => (i === 0 ? 1 : 0))}
              >
                <BsChevronRight />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 2. VIỆC LÀM NỔI BẬT + LỌC ĐỊA ĐIỂM (GIỐNG ẢNH 1) ================= */}
      <section className="py-5" style={{ backgroundColor: "#f4f7fa" }}>
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="fw-bold mb-0 text-dark">Việc làm nổi bật</h4>
            <div className="d-flex align-items-center gap-2">
              <Link to="/jobs" className="text-decoration-none text-main fw-500 small me-2">
                Xem tất cả
              </Link>
              {jobPage.links?.length > 0 && (
                <>
                  <button
                    type="button"
                    className="btn btn-sm btn-white bg-white border rounded-circle"
                    disabled={!jobPage.prev_page_url}
                    onClick={() => getHotJobs(jobPage.prev_page_url)}
                  >
                    <BsChevronLeft />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-white bg-white border rounded-circle"
                    disabled={!jobPage.next_page_url}
                    onClick={() => getHotJobs(jobPage.next_page_url)}
                  >
                    <BsChevronRight />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Dải lọc nhanh theo địa điểm */}
          <div className="d-flex align-items-center gap-2 flex-wrap mb-3">
            <select
              className="form-select form-select-sm rounded-pill bg-white"
              style={{ width: "170px" }}
              value={selectedLocId}
              onChange={(e) => handleFilterByLocation(e.target.value)}
            >
              <option value="">Lọc theo: Địa điểm</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              className={`pc-loc-pill ${selectedLocId === "" ? "active" : ""}`}
              onClick={() => handleFilterByLocation("")}
            >
              Ngẫu nhiên
            </button>
            {locations.slice(0, 6).map((loc) => (
              <button
                key={"pill_" + loc.id}
                type="button"
                className={`pc-loc-pill ${String(selectedLocId) === String(loc.id) ? "active" : ""}`}
                onClick={() => handleFilterByLocation(loc.id)}
              >
                {loc.name}
              </button>
            ))}
          </div>

          {/* Dòng gợi ý */}
          <div className="d-flex align-items-center gap-2 small text-secondary bg-white border rounded-3 px-3 py-2 mb-3">
            <BsLightbulbFill className="text-warning" />
            <span>
              <b>Gợi ý:</b> Bấm vào tiêu đề việc làm để xem yêu cầu kỹ năng và chấm điểm độ phù hợp AI của bạn.
            </span>
          </div>

          {/* Lưới 3 cột Việc làm nổi bật */}
          <div className="row g-3">
            {hotJobs.map((job) => (
              <div key={"hj_" + job.id} className="col-md-6 col-lg-4">
                <div className="pc-job-mini">
                  <div className="d-flex gap-3">
                    <Link
                      to={`/companies/${job.employer?.id}`}
                      className="border rounded-3 p-1 bg-light d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{ width: "54px", height: "54px" }}
                    >
                      <img
                        src={job.employer?.logo || user_icon}
                        alt={job.jname}
                        style={{ maxWidth: "44px", maxHeight: "44px", objectFit: "contain" }}
                      />
                    </Link>
                    <div className="overflow-hidden flex-grow-1">
                      <Link
                        to={`/jobs/${job.id}`}
                        className="fw-bold text-dark text-decoration-none hover-text-main d-block text-truncate"
                        title={job.jname}
                      >
                        {job.jname}
                      </Link>
                      <div className="text-muted small text-uppercase text-truncate mt-1" style={{ fontSize: "11.5px" }}>
                        {job.employer?.name}
                      </div>
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
                    <div className="d-flex flex-wrap gap-1">
                      <span className="pc-tag-gray">
                        {job.min_salary ? `${job.min_salary} - ${job.max_salary} triệu` : "Thỏa thuận"}
                      </span>
                      <span className="pc-tag-gray text-truncate" style={{ maxWidth: "145px" }}>
                        {job.locations?.[0]?.name || "Toàn quốc"}
                      </span>
                    </div>
                    <Link to={`/jobs/${job.id}`} className="text-muted hover-text-main" title="Xem & Lưu việc làm">
                      <BsHeart />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {jobPage.links?.length > 0 && (
            <div className="d-flex justify-content-center mt-4 gap-1">
              {jobPage.links.map((item, idx) => (
                <button
                  key={"jp_" + idx}
                  type="button"
                  disabled={!item.url}
                  className="btn btn-sm border"
                  style={{
                    backgroundColor: curPage.toString() === item.label ? "#0099cc" : "#fff",
                    color: curPage.toString() === item.label ? "#fff" : "#0099cc",
                  }}
                  onClick={() => getHotJobs(item.url)}
                >
                  {item.label === "&laquo; Previous" ? (
                    <BsChevronLeft />
                  ) : item.label === "Next &raquo;" ? (
                    <BsChevronRight />
                  ) : (
                    item.label
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ================= 3. KHỐI HUY HIỆU SẤM CHỚP / AI MATCH (GIỐNG ẢNH 2) ================= */}
      <section className="pc-flash-band">
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-lg-4">
              <span className="badge bg-white bg-opacity-25 text-white px-3 py-1 rounded-pill mb-2">
                <BsLightningChargeFill className="text-warning me-1" /> FLASH &amp; AI MATCH
              </span>
              <h3 className="fw-bold mb-2">
                Huy Hiệu <span className="text-warning">Sấm Chớp</span>
              </h3>
              <p className="small opacity-75 mb-3">
                {isAuth
                  ? "Các tin tuyển dụng được AI gợi ý khớp nhất với kỹ năng & kinh nghiệm của bạn."
                  : "Ghi nhận những tin tuyển dụng nổi bật có nhà tuyển dụng phản hồi nhanh với ứng viên."}
              </p>
              <div className="p-3 rounded-3 bg-white bg-opacity-10 border border-white border-opacity-25">
                <div className="fs-3 fw-bold">{siteStats.total_jobs || hotJobs.length}</div>
                <div className="small opacity-75">tin đăng đang tuyển &amp; độ khớp cao</div>
              </div>
            </div>

            <div className="col-lg-5 d-grid gap-2">
              <div className="small text-uppercase fw-bold opacity-75 mb-1">
                {isAuth ? "Việc làm gợi ý AI cho bạn" : "Tin phản hồi nhanh"}
              </div>
              {flashJobs.map((job) => (
                <Link key={"fl_" + job.id} to={`/jobs/${job.id}`} className="pc-flash-item shadow-sm">
                  <img
                    src={job.employer?.logo || user_icon}
                    alt={job.jname}
                    className="rounded border p-1 bg-light flex-shrink-0"
                    style={{ width: "44px", height: "44px", objectFit: "contain" }}
                  />
                  <div className="flex-grow-1 overflow-hidden">
                    <div className="fw-bold text-truncate small">{job.jname}</div>
                    <div className="text-muted text-truncate" style={{ fontSize: "11.5px" }}>
                      {job.employer?.name}
                      {job.match_score ? ` • ${job.match_score}% Phù hợp` : ""}
                    </div>
                  </div>
                  <BsArrowRight className="text-main flex-shrink-0" />
                </Link>
              ))}
            </div>

            <div className="col-lg-3 text-center">
              <div className="d-inline-flex align-items-center justify-content-center rounded-4 bg-white bg-opacity-15 p-4 mb-3">
                <BsLightningChargeFill className="text-warning" style={{ fontSize: "64px" }} />
              </div>
              <div className="fw-bold small mb-2">Khám phá việc làm phù hợp nhất</div>
              <Link to="/jobs" className="btn bg-white text-main fw-bold rounded-pill px-4">
                Xem ngay <BsArrowRight />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 3B. THỊ TRƯỜNG VIỆC LÀM HÔM NAY (GIỐNG ẢNH 1 MỚI) ================= */}
      <section className="py-5" style={{ backgroundColor: "#f4f7fa" }}>
        <div className="container">
          <div
            className="rounded-4 p-4 p-lg-5 text-white shadow"
            style={{ background: "linear-gradient(135deg, #002b3a 0%, #00465e 55%, #006688 100%)" }}
          >
            <div className="row g-4 align-items-stretch">
              {/* Cột trái: Tiêu đề + Robot AI + Việc làm mới nhất */}
              <div className="col-lg-4 d-flex flex-column justify-content-between">
                <div>
                  <h4 className="fw-bold mb-3">
                    Thị trường việc làm hôm nay{" "}
                    <span style={{ color: "#38d9a9" }}>{dayjs().format("DD/MM/YYYY")}</span>
                  </h4>
                  <div className="p-3 rounded-4 bg-white bg-opacity-10 border border-white border-opacity-10 text-center mb-3">
                    <BsRobot className="text-info mb-1" style={{ fontSize: "48px" }} />
                    <div className="small opacity-75">Dữ liệu tuyển dụng cập nhật thời gian thực</div>
                  </div>
                </div>

                <div>
                  <div className="small fw-bold opacity-75 mb-2">Việc làm mới nhất</div>
                  <div className="d-grid gap-2">
                    {hotJobs.slice(0, 3).map((job) => (
                      <Link
                        key={"mkt_" + job.id}
                        to={`/jobs/${job.id}`}
                        className="p-2 px-3 rounded-3 bg-white bg-opacity-10 text-white text-decoration-none d-flex align-items-center gap-2 border border-white border-opacity-10"
                      >
                        <img
                          src={job.employer?.logo || user_icon}
                          alt={job.jname}
                          className="rounded bg-white p-1 flex-shrink-0"
                          style={{ width: "36px", height: "36px", objectFit: "contain" }}
                        />
                        <div className="overflow-hidden">
                          <div className="small fw-bold text-truncate">{job.jname}</div>
                          <div className="opacity-75 text-truncate" style={{ fontSize: "11px" }}>
                            {job.employer?.name}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              {/* Cột phải: 3 Thẻ KPI + 2 Biểu đồ */}
              <div className="col-lg-8 d-flex flex-column gap-3">
                <div className="row g-3">
                  <div className="col-4">
                    <div className="p-3 rounded-3 bg-white bg-opacity-10 border border-white border-opacity-10 h-100">
                      <div className="fs-3 fw-bold">{hotJobs.length}</div>
                      <div className="small opacity-75">Việc làm nổi bật</div>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="p-3 rounded-3 bg-white bg-opacity-10 border border-white border-opacity-10 h-100">
                      <div className="fs-3 fw-bold">{siteStats.total_jobs}</div>
                      <div className="small opacity-75">Việc làm đang tuyển</div>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="p-3 rounded-3 bg-white bg-opacity-10 border border-white border-opacity-10 h-100">
                      <div className="fs-3 fw-bold">{siteStats.total_employers}</div>
                      <div className="small opacity-75">Công ty đang tuyển</div>
                    </div>
                  </div>
                </div>

                <div className="row g-3 flex-grow-1">
                  {/* Biểu đồ đường 7 ngày */}
                  <div className="col-md-5">
                    <div className="p-3 rounded-3 bg-white bg-opacity-10 border border-white border-opacity-10 h-100 d-flex flex-column justify-content-between">
                      <div className="small fw-bold mb-2 d-flex align-items-center gap-1">
                        <BsGraphUp className="text-info" /> Tăng trưởng cơ hội việc làm 7 ngày
                      </div>
                      <svg viewBox="0 0 260 120" className="w-100">
                        <defs>
                          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#00d2ff" stopOpacity="0.45" />
                            <stop offset="100%" stopColor="#00d2ff" stopOpacity="0.02" />
                          </linearGradient>
                        </defs>
                        <line x1="20" y1="20" x2="245" y2="20" stroke="rgba(255,255,255,0.12)" />
                        <line x1="20" y1="60" x2="245" y2="60" stroke="rgba(255,255,255,0.12)" />
                        <line x1="20" y1="95" x2="245" y2="95" stroke="rgba(255,255,255,0.2)" />
                        <path
                          d="M25,75 L62,65 L99,55 L136,48 L173,35 L210,28 L242,20 L242,95 L25,95 Z"
                          fill="url(#areaGrad)"
                        />
                        <polyline
                          fill="none"
                          stroke="#38d9a9"
                          strokeWidth="2.5"
                          points="25,75 62,65 99,55 136,48 173,35 210,28 242,20"
                        />
                        {[
                          [25, 75],
                          [62, 65],
                          [99, 55],
                          [136, 48],
                          [173, 35],
                          [210, 28],
                          [242, 20],
                        ].map(([cx, cy], idx) => (
                          <circle key={idx} cx={cx} cy={cy} r="3.5" fill="#38d9a9" />
                        ))}
                      </svg>
                      <div className="d-flex justify-content-between opacity-75" style={{ fontSize: "10px" }}>
                        {[6, 5, 4, 3, 2, 1, 0].map((d) => (
                          <span key={d}>{dayjs().subtract(d, "day").format("DD/MM")}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Biểu đồ cột theo ngành nghề (số liệu thật từ API) */}
                  <div className="col-md-7">
                    <div className="p-3 rounded-3 bg-white bg-opacity-10 border border-white border-opacity-10 h-100 d-flex flex-column justify-content-between">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="small fw-bold d-flex align-items-center gap-1">
                          <BsBarChartFill className="text-info" /> Nhu cầu tuyển dụng theo ngành
                        </span>
                        <span className="badge bg-white text-dark" style={{ fontSize: "11px" }}>
                          Ngành nghề
                        </span>
                      </div>

                      {(() => {
                        const bars = (siteStats.industries || []).slice(0, 8);
                        const barColors = ["#3b82f6", "#f59e0b", "#ef4444", "#a855f7", "#10b981", "#f97316", "#06b6d4", "#eab308"];
                        const maxVal = Math.max(1, ...bars.map((b) => b.jobs_count || 0));
                        return (
                          <>
                            <div className="d-flex align-items-end justify-content-between gap-2 px-2" style={{ height: "110px" }}>
                              {bars.map((b, idx) => {
                                const h = Math.max(14, Math.round(((b.jobs_count || 0) / maxVal) * 95));
                                return (
                                  <div key={b.id} className="d-flex flex-column align-items-center flex-grow-1" title={`${b.name}: ${b.jobs_count} việc làm`}>
                                    <span style={{ fontSize: "10px" }} className="opacity-75 mb-1">
                                      {b.jobs_count}
                                    </span>
                                    <div
                                      style={{
                                        width: "18px",
                                        height: `${h}px`,
                                        backgroundColor: barColors[idx % barColors.length],
                                        borderRadius: "6px 6px 2px 2px",
                                      }}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                            <div className="row g-1 mt-2">
                              {bars.map((b, idx) => (
                                <div key={"lg_" + b.id} className="col-6 text-truncate" style={{ fontSize: "10.5px" }}>
                                  <span
                                    className="d-inline-block rounded-circle me-1"
                                    style={{ width: "7px", height: "7px", backgroundColor: barColors[idx % barColors.length] }}
                                  />
                                  <span className="opacity-75">{b.name}</span>
                                </div>
                              ))}
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 4. KHỐI CV BUILDER (SỔ TAY MỞ 2 TRANG GIỐNG ẢNH 2) ================= */}
      <section className="pc-cv-band">
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-lg-7">
              <span className="badge bg-white text-main border px-3 py-1 rounded-pill fw-bold mb-2">
                <BsStars className="text-warning me-1" /> CV BUILDER
              </span>
              <h2 className="fw-bold text-dark mb-2">
                Tạo CV ấn tượng, <span className="text-main">chinh phục nhà tuyển dụng</span>
              </h2>
              <p className="text-secondary mb-4">
                Chọn mẫu, điền nội dung và đồng bộ kỹ năng — một chiếc CV chuyên nghiệp chuẩn ATS chỉ mất vài phút. Hoàn toàn miễn phí.
              </p>

              <div className="row g-3 mb-4">
                <div className="col-sm-6">
                  <div className="pc-cv-feature">
                    <BsFileEarmarkText className="fs-4 text-main flex-shrink-0" />
                    <div>
                      <div className="fw-bold small">Mẫu thiết kế đa dạng</div>
                      <div className="text-muted" style={{ fontSize: "12px" }}>Phù hợp mọi ngành nghề</div>
                    </div>
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="pc-cv-feature">
                    <BsPencilSquare className="fs-4 text-main flex-shrink-0" />
                    <div>
                      <div className="fw-bold small">Chỉnh sửa trực tuyến</div>
                      <div className="text-muted" style={{ fontSize: "12px" }}>Tự động lưu mọi thay đổi</div>
                    </div>
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="pc-cv-feature">
                    <BsCpu className="fs-4 text-main flex-shrink-0" />
                    <div>
                      <div className="fw-bold small">So khớp CV bằng AI</div>
                      <div className="text-muted" style={{ fontSize: "12px" }}>Tự động gợi ý việc làm hợp</div>
                    </div>
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="pc-cv-feature">
                    <BsFileEarmarkPdf className="fs-4 text-main flex-shrink-0" />
                    <div>
                      <div className="fw-bold small">Xuất PDF chuẩn</div>
                      <div className="text-muted" style={{ fontSize: "12px" }}>Sẵn sàng ứng tuyển ngay</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="d-flex gap-2">
                <Link to="/mau-cv" className="btn bg-main text-white fw-bold rounded-pill px-4 py-2 border-0">
                  Tạo CV ngay <BsChevronRight />
                </Link>
                <Link to="/candidate/resumes" className="btn btn-light border fw-500 rounded-pill px-4 py-2">
                  Quản lý CV của tôi
                </Link>
              </div>
            </div>

            <div className="col-lg-5 text-center">
              {/* Sổ tay mẫu CV mở 2 trang có nút lật trang */}
              <div className="bg-white rounded-4 shadow border overflow-hidden mx-auto" style={{ maxWidth: "430px" }}>
                <div className="row g-0" style={{ minHeight: "260px" }}>
                  {/* Trang trái: Preview mẫu CV */}
                  <div className="col-6 p-3 bg-light border-end d-flex flex-column justify-content-between text-start">
                    <div
                      className="bg-white rounded shadow-sm p-2 flex-grow-1"
                      style={{ borderTop: `4px solid ${CV_BOOK_SLIDES[cvSlide].color}` }}
                    >
                      <div className="fw-bold" style={{ fontSize: "11px", color: CV_BOOK_SLIDES[cvSlide].color }}>
                        Nguyễn Minh Anh
                      </div>
                      <div className="text-muted mb-2" style={{ fontSize: "9px" }}>Ứng viên chuyên nghiệp</div>
                      <div className="rounded bg-secondary opacity-25 mb-1" style={{ height: "5px", width: "90%" }} />
                      <div className="rounded bg-secondary opacity-25 mb-2" style={{ height: "5px", width: "70%" }} />
                      <div className="rounded mb-1" style={{ height: "5px", width: "45%", backgroundColor: CV_BOOK_SLIDES[cvSlide].color }} />
                      <div className="rounded bg-secondary opacity-25 mb-1" style={{ height: "4px", width: "100%" }} />
                      <div className="rounded bg-secondary opacity-25 mb-1" style={{ height: "4px", width: "85%" }} />
                      <div className="rounded bg-secondary opacity-25" style={{ height: "4px", width: "75%" }} />
                    </div>
                    <div className="d-flex justify-content-between align-items-center mt-2">
                      <span className="fw-bold small text-dark">{CV_BOOK_SLIDES[cvSlide].name}</span>
                      <span className="text-muted" style={{ fontSize: "11px" }}>{cvSlide * 2 + 1}</span>
                    </div>
                  </div>

                  {/* Trang phải: Lời mời xem tất cả */}
                  <div className="col-6 p-3 bg-white d-flex flex-column justify-content-between text-start">
                    <div>
                      <h6 className="fw-bold text-dark mb-2">Nhiều mẫu CV chuyên nghiệp đang chờ bạn</h6>
                      <p className="text-muted" style={{ fontSize: "11.5px" }}>
                        {CV_BOOK_SLIDES[cvSlide].desc}. Đổi màu tự do, chỉnh sửa trực tuyến và xuất PDF chuẩn.
                      </p>
                      <Link
                        to="/mau-cv"
                        className="btn btn-sm bg-main text-white rounded-pill px-3 fw-bold border-0 mt-1"
                        style={{ fontSize: "11.5px" }}
                      >
                        Xem tất cả mẫu CV <BsArrowRight />
                      </Link>
                    </div>
                    <div className="text-end text-muted" style={{ fontSize: "11px" }}>
                      {cvSlide * 2 + 2}
                    </div>
                  </div>
                </div>
              </div>

              {/* Thanh điều khiển lật trang */}
              <div className="d-inline-flex align-items-center gap-2 bg-white rounded-pill shadow-sm border px-3 py-1 mt-3">
                <button
                  type="button"
                  className="btn btn-sm p-0 text-secondary"
                  onClick={() => setCvSlide((s) => (s > 0 ? s - 1 : CV_BOOK_SLIDES.length - 1))}
                >
                  <BsChevronLeft />
                </button>
                <div className="progress" style={{ width: "90px", height: "5px" }}>
                  <div
                    className="progress-bar bg-main"
                    style={{ width: `${((cvSlide + 1) / CV_BOOK_SLIDES.length) * 100}%` }}
                  />
                </div>
                <span className="small text-muted">
                  Trang {cvSlide + 1}/{CV_BOOK_SLIDES.length}
                </span>
                <button
                  type="button"
                  className="btn btn-sm p-0 text-secondary"
                  onClick={() => setCvSlide((s) => (s + 1) % CV_BOOK_SLIDES.length)}
                >
                  <BsChevronRight />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 5. NGÀNH NGHỀ NỔI BẬT + HỆ SINH THÁI + CÔNG TY NỔI BẬT (GIỐNG ẢNH 3) ================= */}
      <section className="py-5 bg-white">
        <div className="container">
          <h4 className="fw-bold text-dark mb-3">Ngành nghề nổi bật</h4>
          <div className="row g-3 mb-5">
            {(siteStats.industries && siteStats.industries.length > 0
              ? siteStats.industries.slice(0, 8).map((ind, idx) => ({
                  id: ind.id,
                  name: ind.name,
                  count: `${ind.jobs_count} việc làm`,
                  icon: FEATURED_INDUSTRIES[idx % FEATURED_INDUSTRIES.length].icon,
                }))
              : FEATURED_INDUSTRIES
            ).map((item) => (
              <div className="col-6 col-md-4 col-lg-3" key={item.name}>
                <Link
                  to={item.id ? `/jobs?industry_id=${item.id}` : `/jobs?keyword=${encodeURIComponent(item.name)}`}
                  className="pc-ind-card"
                >
                  <div className="mb-2">{item.icon}</div>
                  <div className="fw-bold small mb-1">{item.name}</div>
                  <div className="text-muted" style={{ fontSize: "12px" }}>{item.count}</div>
                </Link>
              </div>
            ))}
          </div>

          {/* Dải Hệ sinh thái tuyển dụng */}
          <div className="pc-eco-box mb-5">
            <div className="row align-items-center g-3">
              <div className="col-lg-5">
                <div className="text-main fw-bold text-uppercase" style={{ fontSize: "11.5px" }}>
                  HỆ SINH THÁI TUYỂN DỤNG
                </div>
                <h4 className="fw-bold text-dark mb-1">Website của chúng tôi có</h4>
                <p className="small text-secondary mb-0">Những kết nối đang hoạt động trên toàn nền tảng</p>
              </div>
              <div className="col-lg-7">
                <div className="row g-3">
                  <div className="col-4">
                    <div className="bg-white rounded-3 p-3 d-flex align-items-center gap-2 border">
                      <span className="rounded-circle bg-main text-white d-grid place-items-center p-2">
                        <BsPeople />
                      </span>
                      <div>
                        <div className="fw-bold fs-5">{siteStats.total_candidates}</div>
                        <div className="text-muted" style={{ fontSize: "12px" }}>Ứng viên</div>
                      </div>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="bg-white rounded-3 p-3 d-flex align-items-center gap-2 border">
                      <span className="rounded-circle bg-main text-white d-grid place-items-center p-2">
                        <BsBriefcase />
                      </span>
                      <div>
                        <div className="fw-bold fs-5">{siteStats.total_jobs}</div>
                        <div className="text-muted" style={{ fontSize: "12px" }}>Việc làm</div>
                      </div>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="bg-white rounded-3 p-3 d-flex align-items-center gap-2 border">
                      <span className="rounded-circle bg-main text-white d-grid place-items-center p-2">
                        <BsBuilding />
                      </span>
                      <div>
                        <div className="fw-bold fs-5">{siteStats.total_employers}</div>
                        <div className="text-muted" style={{ fontSize: "12px" }}>Nhà tuyển dụng</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Công ty nổi bật */}
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h4 className="fw-bold text-dark mb-0">Công ty nổi bật</h4>
              <p className="small text-secondary mb-0">Khám phá doanh nghiệp đang có nhiều cơ hội tuyển dụng</p>
            </div>
            <Link to="/companies" className="text-main text-decoration-none fw-bold small">
              Xem tất cả <BsArrowRight />
            </Link>
          </div>

          <div className="row g-3">
            {hotCompanies.map((company) => (
              <div className="col-6 col-md-4 col-lg-2" key={"hc_" + company.id}>
                <Link to={`/companies/${company.id}`} className="pc-comp-box">
                  <div
                    className="d-flex justify-content-center align-items-center mx-auto mb-2"
                    style={{ width: "76px", height: "76px" }}
                  >
                    <img
                      src={company.logo || user_icon}
                      alt={company.name}
                      style={{ maxWidth: "72px", maxHeight: "72px", objectFit: "contain" }}
                    />
                  </div>
                  <div className="fw-bold small text-truncate mb-1" title={company.name}>
                    {company.name}
                  </div>
                  <div className="text-muted mb-2" style={{ fontSize: "11.5px" }}>Doanh nghiệp uy tín</div>
                  <span className="badge bg-mlight text-main">{company.job_num} việc làm</span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 6. KHỐI HOTLINE TƯ VẤN (GIỐNG ẢNH 3 MỚI) ================= */}
      <section
        className="py-5"
        style={{ background: "linear-gradient(135deg, #003e54 0%, #006c91 55%, #0099cc 100%)" }}
      >
        <div className="container" style={{ maxWidth: "960px" }}>
          <h4 className="fw-bold text-white mb-3">Hotline Tư Vấn</h4>

          {/* Tabs: Dành cho Người tìm việc | Dành cho Nhà tuyển dụng */}
          <div className="d-flex gap-1">
            <button
              type="button"
              className={`btn fw-bold px-4 py-2 rounded-top rounded-bottom-0 border-0 ${
                hotlineTab === "candidate"
                  ? "bg-white text-main"
                  : "bg-white bg-opacity-25 text-white"
              }`}
              onClick={() => setHotlineTab("candidate")}
            >
              Dành cho Người tìm việc
            </button>
            <button
              type="button"
              className={`btn fw-bold px-4 py-2 rounded-top rounded-bottom-0 border-0 ${
                hotlineTab === "employer"
                  ? "bg-white text-main"
                  : "bg-white bg-opacity-25 text-white"
              }`}
              onClick={() => setHotlineTab("employer")}
            >
              Dành cho Nhà tuyển dụng
            </button>
          </div>

          <div className="bg-white rounded-bottom-4 rounded-end-4 shadow-lg p-4 p-md-5">
            <div className="row g-4 align-items-center">
              <div className="col-md-6">
                <h3 className="fw-bold text-dark mb-3">
                  {hotlineTab === "candidate" ? (
                    <>Tìm việc khó <span className="text-main">đã có Recruitment</span></>
                  ) : (
                    <>Tuyển nhân tài khó <span className="text-main">đã có Recruitment</span></>
                  )}
                </h3>

                <div className="d-flex flex-wrap gap-2 mb-3">
                  <span className="btn bg-main text-white fw-bold rounded-pill px-4 py-2 border-0">
                    0964-896-782
                  </span>
                  <a
                    href="tel:0964896782"
                    className="btn btn-outline-primary rounded-pill px-4 py-2 fw-bold d-inline-flex align-items-center gap-2"
                    style={{ borderColor: "#0099cc", color: "#0099cc" }}
                  >
                    <BsTelephoneFill /> GỌI NGAY
                  </a>
                </div>

                <div className="small text-secondary d-flex align-items-center gap-2">
                  <span>
                    {hotlineTab === "candidate" ? "Email hỗ trợ Ứng viên:" : "Email hỗ trợ Doanh nghiệp:"}
                  </span>
                  <BsEnvelopeFill className="text-main" />
                  <b className="text-dark">LeDuyKhanh@tuyendung.com</b>
                </div>
              </div>

              {/* Khung Chat Tư vấn trực tuyến */}
              <div className="col-md-6">
                <div className="border rounded-4 shadow-sm overflow-hidden bg-light">
                  <div className="bg-white border-bottom px-3 py-2 d-flex align-items-center gap-2">
                    <span
                      className="rounded-circle bg-main text-white fw-bold d-flex align-items-center justify-content-center"
                      style={{ width: "30px", height: "30px", fontSize: "12px" }}
                    >
                      TV
                    </span>
                    <div>
                      <div className="fw-bold small text-dark">Tư vấn viên Tuyển dụng</div>
                      <div className="text-success" style={{ fontSize: "11px" }}>● Trực tuyến</div>
                    </div>
                  </div>

                  <div className="p-3 d-grid gap-2" style={{ maxHeight: "170px", overflowY: "auto" }}>
                    {chatMsgs.map((m, idx) => (
                      <div
                        key={idx}
                        className={`p-2 px-3 rounded-3 small ${
                          m.from === "bot"
                            ? "bg-white border text-dark align-self-start"
                            : "bg-main text-white ms-auto"
                        }`}
                        style={{ maxWidth: "88%" }}
                      >
                        {m.text}
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleSendChat} className="bg-white border-top p-2 d-flex gap-2">
                    <input
                      type="text"
                      className="form-control form-control-sm border-0 shadow-none"
                      placeholder="Nhập câu hỏi tư vấn..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                    />
                    <button type="submit" className="btn btn-sm bg-main text-white rounded-pill px-3 border-0">
                      <BsSendFill />
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
