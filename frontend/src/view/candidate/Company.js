import "./custom.css";
import { Link, useParams } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import employerApi from "../../api/employer";
import { IoMdPeople } from "react-icons/io";
import { MdLocationOn, MdPhone } from "react-icons/md";
import { IoIosLink } from "react-icons/io";
import {
  BsCheckCircleFill,
  BsHeart,
  BsHeartFill,
  BsSearch,
  BsBriefcaseFill,
  BsGeoAltFill,
  BsShare,
  BsClock,
  BsArrowRight,
} from "react-icons/bs";
import dayjs from "dayjs";
import { AppContext } from "../../App";

const user_icon = process.env.PUBLIC_URL + "/image/user_icon.png";

const cdCss = `
.cd-header-card{
  background:#fff;
  border:1px solid #e6edf5;
  border-radius:18px;
  overflow:hidden;
  box-shadow:0 4px 18px rgba(0,60,82,.08);
}
.cd-cover{
  height:200px;
  background:linear-gradient(135deg,#00465e 0%,#007399 55%,#0099cc 100%);
  position:relative;
}
.cd-logo-box{
  width:116px;height:116px;
  border-radius:18px;
  background:#fff;
  border:3px solid #fff;
  box-shadow:0 6px 20px rgba(0,0,0,.12);
  display:flex;align-items:center;justify-content:center;
  padding:8px;
  margin-top:-58px;
  position:relative;
  z-index:2;
}
.cd-sec-title{
  font-size:18px;
  font-weight:700;
  color:#1e293b;
  border-left:5px solid #0099cc;
  padding-left:12px;
  margin-bottom:16px;
}
.cd-job-row{
  border:1px solid #e6edf5;
  border-radius:14px;
  padding:16px 18px;
  background:#fff;
  transition:border-color .15s,box-shadow .15s;
}
.cd-job-row:hover{
  border-color:#0099cc;
  box-shadow:0 6px 18px rgba(0,153,204,.1);
}
`;

function Company() {
  const { id } = useParams();
  const { setCurrentPage } = useContext(AppContext);
  const [infor, setInfor] = useState({});
  const [jobs, setJobs] = useState([]);
  const [jobSearch, setJobSearch] = useState("");
  const [isFollowing, setIsFollowing] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCurrentPage("companies");
    window.scrollTo(0, 0);
    employerApi.getById(id).then((res) => setInfor(res || {})).catch(() => {});
    employerApi.getComJobs(id).then((res) => setJobs(Array.isArray(res) ? res : [])).catch(() => setJobs([]));
  }, [id, setCurrentPage]);

  const filteredJobs = jobs.filter((j) =>
    !jobSearch.trim() ||
    (j.jname || "").toLowerCase().includes(jobSearch.toLowerCase())
  );

  // Xác định tọa độ bản đồ theo địa chỉ công ty
  const addrLower = (infor.address || "").toLowerCase();
  let mapCoords = { lat: 21.0285, lng: 105.8542 };
  if (addrLower.includes("hồ chí minh") || addrLower.includes("tp.hcm")) {
    mapCoords = { lat: 10.8231, lng: 106.6297 };
  } else if (addrLower.includes("đà nẵng")) {
    mapCoords = { lat: 16.0544, lng: 108.2022 };
  }
  const delta = 0.05;
  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${mapCoords.lng - delta},${mapCoords.lat - delta},${mapCoords.lng + delta},${mapCoords.lat + delta}&layer=mapnik&marker=${mapCoords.lat},${mapCoords.lng}`;

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div style={{ backgroundColor: "#f4f7fa" }} className="pb-5">
      <style>{cdCss}</style>

      {/* Breadcrumb */}
      <div className="bg-white border-bottom py-2">
        <div className="container small text-muted">
          <Link to="/" className="text-main text-decoration-none">Trang chủ</Link>
          <span className="mx-2">&gt;</span>
          <Link to="/cong-ty" className="text-main text-decoration-none">Danh sách công ty</Link>
          <span className="mx-2">&gt;</span>
          <span className="text-dark fw-500">{infor.name || "Thông tin công ty"}</span>
        </div>
      </div>

      <div className="container mt-4">
        {/* ================= HEADER CÔNG TY ================= */}
        <div className="cd-header-card mb-4">
          <div className="cd-cover">
            {infor.image && (
              <img
                src={infor.image}
                alt={infor.name}
                className="w-100 h-100"
                style={{ objectFit: "cover" }}
              />
            )}
          </div>

          <div className="px-4 pb-4">
            <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3">
              <div className="d-flex flex-column flex-sm-row align-items-sm-end gap-3">
                <div className="cd-logo-box flex-shrink-0">
                  <img
                    src={infor.logo || user_icon}
                    alt={infor.name}
                    style={{ maxHeight: "96px", maxWidth: "96px", objectFit: "contain" }}
                  />
                </div>
                <div className="pt-2">
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <h3 className="fw-bold text-dark mb-0">{infor.name}</h3>
                    <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-2 py-1">
                      <BsCheckCircleFill className="me-1" /> Doanh nghiệp xác thực
                    </span>
                  </div>

                  <div className="d-flex flex-wrap gap-3 mt-2 small text-secondary">
                    <span className="d-flex align-items-center gap-1">
                      <IoMdPeople className="text-main fs-5" />
                      {infor.min_employees
                        ? `${infor.min_employees}${infor.max_employees ? " - " + infor.max_employees : "+"} nhân viên`
                        : "Quy mô: Đang cập nhật"}
                    </span>
                    {infor.website && (
                      <a
                        href={infor.website}
                        target="_blank"
                        rel="noreferrer"
                        className="d-flex align-items-center gap-1 text-main text-decoration-none fw-500"
                      >
                        <IoIosLink className="fs-5" /> {infor.website}
                      </a>
                    )}
                    <span className="d-flex align-items-center gap-1 text-main fw-bold">
                      <BsBriefcaseFill /> {jobs.length} việc làm đang tuyển
                    </span>
                  </div>
                </div>
              </div>

              <div className="d-flex gap-2 flex-shrink-0">
                <button
                  type="button"
                  className={`btn rounded-pill px-4 fw-bold d-flex align-items-center gap-2 ${
                    isFollowing
                      ? "bg-main text-white border-0"
                      : "btn-outline-primary"
                  }`}
                  style={!isFollowing ? { borderColor: "#0099cc", color: "#0099cc" } : {}}
                  onClick={() => setIsFollowing(!isFollowing)}
                >
                  {isFollowing ? <BsHeartFill /> : <BsHeart />}
                  {isFollowing ? "Đang theo dõi" : "Theo dõi công ty"}
                </button>
                <a
                  href="#company-jobs"
                  className="btn bg-main text-white rounded-pill px-4 fw-bold border-0"
                >
                  Xem việc làm
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* ================= NỘI DUNG 2 CỘT ================= */}
        <div className="row g-4">
          {/* Cột trái */}
          <div className="col-lg-8 d-grid gap-4 align-content-start">
            {/* Giới thiệu công ty */}
            <div className="bg-white rounded-4 border p-4 shadow-sm">
              <div className="cd-sec-title">Giới thiệu công ty</div>
              <div className="text-secondary" style={{ whiteSpace: "pre-line", lineHeight: "1.8" }}>
                {infor.description || "Doanh nghiệp chưa cập nhật mô tả chi tiết."}
              </div>
            </div>

            {/* Tuyển dụng của công ty */}
            <div id="company-jobs" className="bg-white rounded-4 border p-4 shadow-sm">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div className="cd-sec-title mb-0">
                  Tuyển dụng ({filteredJobs.length} vị trí đang mở)
                </div>

                <div className="input-group input-group-sm" style={{ maxWidth: "260px" }}>
                  <span className="input-group-text bg-white">
                    <BsSearch className="text-main" />
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Tìm vị trí trong công ty..."
                    value={jobSearch}
                    onChange={(e) => setJobSearch(e.target.value)}
                  />
                </div>
              </div>

              {filteredJobs.length > 0 ? (
                <div className="d-grid gap-3">
                  {filteredJobs.map((job) => (
                    <div key={"cj_" + job.id} className="cd-job-row">
                      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-start gap-2">
                        <div>
                          <Link
                            to={`/jobs/${job.id}`}
                            className="fw-bold text-dark text-decoration-none hover-text-main fs-6"
                          >
                            {job.jname}
                          </Link>
                          <div className="d-flex flex-wrap gap-2 mt-2 small">
                            <span className="badge bg-mlight text-main">
                              {job.min_salary ? `${job.min_salary} - ${job.max_salary} triệu VND` : "Thỏa thuận"}
                            </span>
                            {job.location && (
                              <span className="badge bg-light text-dark border">
                                <BsGeoAltFill className="text-main me-1" /> {job.location}
                              </span>
                            )}
                            <span className="badge bg-light text-secondary border">
                              <BsClock className="me-1" /> Hạn: {job.expire_at ? dayjs(job.expire_at).format("DD/MM/YYYY") : "Đang cập nhật"}
                            </span>
                          </div>
                        </div>

                        <Link
                          to={`/jobs/${job.id}`}
                          className="btn btn-sm bg-main text-white rounded-pill px-3 fw-bold border-0 flex-shrink-0"
                        >
                          Ứng tuyển <BsArrowRight />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-muted small">
                  Không tìm thấy vị trí tuyển dụng nào phù hợp.
                </div>
              )}
            </div>
          </div>

          {/* Cột phải */}
          <div className="col-lg-4 d-grid gap-4 align-content-start">
            <div className="bg-white rounded-4 border p-4 shadow-sm">
              <div className="cd-sec-title">Thông tin liên hệ</div>
              <div className="d-grid gap-3 small text-secondary">
                <div className="d-flex gap-2">
                  <MdLocationOn className="text-main fs-5 flex-shrink-0" />
                  <div>
                    <div className="fw-bold text-dark">Địa chỉ trụ sở</div>
                    <div>{infor.address || "Đang cập nhật"}</div>
                  </div>
                </div>
                {infor.phone && (
                  <div className="d-flex gap-2">
                    <MdPhone className="text-main fs-5 flex-shrink-0" />
                    <div>
                      <div className="fw-bold text-dark">Điện thoại</div>
                      <div>{infor.phone}</div>
                    </div>
                  </div>
                )}
                {infor.website && (
                  <div className="d-flex gap-2">
                    <IoIosLink className="text-main fs-5 flex-shrink-0" />
                    <div className="overflow-hidden">
                      <div className="fw-bold text-dark">Website</div>
                      <a href={infor.website} target="_blank" rel="noreferrer" className="text-main text-truncate d-block">
                        {infor.website}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-4 border shadow-sm overflow-hidden">
              <div className="p-3 border-bottom fw-bold small text-dark">
                <BsGeoAltFill className="text-main me-1" /> Xem bản đồ khu vực
              </div>
              <iframe
                title="Bản đồ công ty"
                src={osmUrl}
                style={{ width: "100%", height: "230px", border: 0 }}
                loading="lazy"
              />
            </div>

            <div className="bg-white rounded-4 border p-4 shadow-sm">
              <div className="fw-bold mb-2">Chia sẻ trang công ty</div>
              <p className="small text-muted mb-3">
                Giới thiệu cơ hội việc làm tại {infor.name} cho bạn bè của bạn.
              </p>
              <button
                type="button"
                className="btn btn-outline-primary w-100 rounded-pill fw-bold"
                style={{ borderColor: "#0099cc", color: "#0099cc" }}
                onClick={handleCopyLink}
              >
                <BsShare className="me-1" />
                {copied ? "Đã sao chép liên kết!" : "Sao chép liên kết"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Company;
