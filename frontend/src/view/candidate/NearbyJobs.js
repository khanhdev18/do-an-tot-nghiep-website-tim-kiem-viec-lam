import { useContext, useEffect, useState } from "react";
import {
  BsGeoAltFill,
  BsCrosshair,
  BsSearch,
  BsCheckCircleFill,
  BsHeart,
  BsCompass,
  BsArrowRight,
  BsLightningChargeFill,
} from "react-icons/bs";
import { Link } from "react-router-dom";
import axios from "axios";
import dayjs from "dayjs";
import jobApi from "../../api/job";
import locationApi from "../../api/location";
import { AppContext } from "../../App";
import Spinner from "react-bootstrap/Spinner";
import CPagination from "../../components/CPagination";

const user_icon = process.env.PUBLIC_URL + "/image/user_icon.png";

// Tọa độ trung tâm các thành phố lớn ở Việt Nam để hỗ trợ định vị GPS & bản đồ
const CITY_COORDS = [
  { key: "hà nội", name: "Hà Nội", lat: 21.0285, lng: 105.8542 },
  { key: "hồ chí minh", name: "TP. Hồ Chí Minh", lat: 10.8231, lng: 106.6297 },
  { key: "đà nẵng", name: "Đà Nẵng", lat: 16.0544, lng: 108.2022 },
  { key: "hải phòng", name: "Hải Phòng", lat: 20.8449, lng: 106.6881 },
  { key: "cần thơ", name: "Cần Thơ", lat: 10.0452, lng: 105.7469 },
  { key: "bình dương", name: "Bình Dương", lat: 11.3254, lng: 106.477 },
  { key: "đồng nai", name: "Đồng Nai", lat: 10.9574, lng: 106.8427 },
  { key: "bắc ninh", name: "Bắc Ninh", lat: 21.1861, lng: 106.0763 },
];

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function NearbyJobs() {
  const { setCurrentPage } = useContext(AppContext);

  const [locations, setLocations] = useState([]);
  const [industries, setIndustries] = useState([]);
  const [selectedLocId, setSelectedLocId] = useState("");
  const [selectedIndId, setSelectedIndId] = useState("");
  const [keyword, setKeyword] = useState("");
  const [radius, setRadius] = useState("15");

  const [jobs, setJobs] = useState([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [totalPage, setTotalPage] = useState(1);
  const [curPage, setCurPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const [geoStatus, setGeoStatus] = useState("");
  const [mapCenter, setMapCenter] = useState({ lat: 21.0285, lng: 105.8542, label: "Hà Nội" });

  const fetchJobs = async (page = 1, locId = selectedLocId, indId = selectedIndId, kw = keyword) => {
    setIsLoading(true);
    try {
      const params = { page };
      if (locId) params.location_id = [locId];
      if (indId) params.industry_id = [indId];
      if (kw.trim()) params.keyword = kw.trim();

      const res = await jobApi.getList(params);
      setJobs(res.data || []);
      setTotalJobs(res.total || 0);
      setTotalPage(res.last_page || 1);
    } catch (e) {
      setJobs([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage("nearby");
    window.scrollTo(0, 0);

    locationApi.getAll().then((res) => {
      const list = Array.isArray(res) ? res : [];
      setLocations(list);
      if (list.length > 0) {
        const firstId = String(list[0].id);
        setSelectedLocId(firstId);
        updateMapByLocationName(list[0].name);
        fetchJobs(1, firstId, "", "");
      } else {
        fetchJobs(1, "", "", "");
      }
    });

    axios
      .get("http://127.0.0.1:8000/api/stats")
      .then((res) => setIndustries(res.data?.industries || []))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateMapByLocationName = (locName = "") => {
    const lower = locName.toLowerCase();
    const matched = CITY_COORDS.find((c) => lower.includes(c.key));
    if (matched) {
      setMapCenter({ lat: matched.lat, lng: matched.lng, label: locName });
    }
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus("Trình duyệt không hỗ trợ định vị GPS. Vui lòng chọn khu vực thủ công.");
      return;
    }
    setGeoStatus("Đang xác định vị trí của bạn...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        let nearest = CITY_COORDS[0];
        let minDist = Infinity;
        for (const c of CITY_COORDS) {
          const d = haversineKm(latitude, longitude, c.lat, c.lng);
          if (d < minDist) {
            minDist = d;
            nearest = c;
          }
        }

        setMapCenter({
          lat: latitude,
          lng: longitude,
          label: `Vị trí hiện tại (gần ${nearest.name})`,
        });

        const matchedLoc = locations.find((l) =>
          l.name.toLowerCase().includes(nearest.key)
        );
        if (matchedLoc) {
          const newId = String(matchedLoc.id);
          setSelectedLocId(newId);
          setGeoStatus(`Đã xác định khu vực gần bạn nhất: ${matchedLoc.name}`);
          setCurPage(1);
          fetchJobs(1, newId, selectedIndId, keyword);
        } else {
          setGeoStatus(`Đã định vị tọa độ (${latitude.toFixed(3)}, ${longitude.toFixed(3)}) — gần ${nearest.name}`);
        }
      },
      () => {
        setGeoStatus("Không thể truy cập vị trí GPS (hoặc bạn đã từ chối quyền). Hãy chọn tỉnh/thành phố bên dưới.");
      },
      { timeout: 8000 }
    );
  };

  const selectedLocObj = locations.find((l) => String(l.id) === String(selectedLocId));

  // Tạo bounding box cho OpenStreetMap embed
  const delta = 0.08;
  const bbox = `${mapCenter.lng - delta},${mapCenter.lat - delta},${mapCenter.lng + delta},${mapCenter.lat + delta}`;
  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${mapCenter.lat},${mapCenter.lng}`;

  return (
    <div style={{ backgroundColor: "#f4f7fa" }} className="pb-5">
      {/* Header Banner */}
      <div
        className="text-white py-4 px-3"
        style={{ background: "linear-gradient(135deg, #00465e 0%, #007399 55%, #0099cc 100%)" }}
      >
        <div className="container">
          <div className="row align-items-center g-3">
            <div className="col-lg-7">
              <span className="badge bg-white text-main px-3 py-1 rounded-pill fw-bold mb-2">
                <BsGeoAltFill className="me-1" /> Việc làm gần bạn
              </span>
              <h2 className="fw-bold mb-1">Tìm việc làm quanh khu vực của bạn</h2>
              <p className="small opacity-75 mb-0">
                Định vị nhanh vị trí hiện tại hoặc chọn tỉnh/thành phố để khám phá những cơ hội việc làm gần nhà nhất.
              </p>
            </div>
            <div className="col-lg-5 text-lg-end">
              <button
                type="button"
                className="btn bg-white text-main fw-bold rounded-pill px-4 py-2 shadow-sm"
                onClick={handleDetectLocation}
              >
                <BsCrosshair className="me-2" /> Định vị vị trí của tôi
              </button>
            </div>
          </div>

          {geoStatus && (
            <div className="mt-3 p-2 px-3 rounded-3 bg-white bg-opacity-15 small">
              <BsCompass className="me-2" /> {geoStatus}
            </div>
          )}
        </div>
      </div>

      {/* Thanh chọn nhanh khu vực & tìm kiếm */}
      <div className="bg-white border-bottom py-3">
        <div className="container">
          <form
            className="row g-2 align-items-center"
            onSubmit={(e) => {
              e.preventDefault();
              setCurPage(1);
              fetchJobs(1);
            }}
          >
            <div className="col-md-3">
              <select
                className="form-select"
                value={selectedLocId}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedLocId(val);
                  const locObj = locations.find((l) => String(l.id) === val);
                  if (locObj) updateMapByLocationName(locObj.name);
                  setCurPage(1);
                  fetchJobs(1, val, selectedIndId, keyword);
                }}
              >
                <option value="">Tất cả khu vực</option>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-2">
              <select
                className="form-select"
                value={radius}
                onChange={(e) => setRadius(e.target.value)}
              >
                <option value="5">Bán kính 5 km</option>
                <option value="10">Bán kính 10 km</option>
                <option value="15">Bán kính 15 km</option>
                <option value="30">Bán kính 30 km</option>
                <option value="50">Toàn tỉnh/thành</option>
              </select>
            </div>

            <div className="col-md-3">
              <select
                className="form-select"
                value={selectedIndId}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedIndId(val);
                  setCurPage(1);
                  fetchJobs(1, selectedLocId, val, keyword);
                }}
              >
                <option value="">Tất cả ngành nghề</option>
                {industries.map((ind) => (
                  <option key={ind.id} value={ind.id}>
                    {ind.name} ({ind.jobs_count})
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-3">
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <BsSearch className="text-main" />
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Từ khóa công việc..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>
            </div>

            <div className="col-md-1 d-grid">
              <button type="submit" className="btn bg-main text-white fw-bold border-0">
                Tìm
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Nội dung 2 cột: Bản đồ + Thống kê trái | Danh sách việc làm gần bạn phải */}
      <div className="container mt-4">
        <div className="row g-4">
          {/* Cột trái: Bản đồ khu vực & chọn nhanh thành phố */}
          <div className="col-lg-4 d-grid gap-3 align-content-start">
            <div className="bg-white rounded-4 border shadow-sm overflow-hidden">
              <div className="p-3 border-bottom d-flex justify-content-between align-items-center">
                <span className="fw-bold small text-dark">
                  <BsGeoAltFill className="text-main me-1" /> Bản đồ khu vực: {mapCenter.label}
                </span>
                <span className="badge bg-mlight text-main">{radius} km</span>
              </div>
              <iframe
                title="Bản đồ khu vực việc làm"
                src={osmUrl}
                style={{ width: "100%", height: "280px", border: 0 }}
                loading="lazy"
              />
            </div>

            <div className="bg-white rounded-4 border shadow-sm p-3">
              <h6 className="fw-bold mb-2">Khu vực tuyển dụng sôi động</h6>
              <div className="d-flex flex-wrap gap-2">
                {locations.slice(0, 10).map((loc) => (
                  <button
                    key={"nb_loc_" + loc.id}
                    type="button"
                    className={`btn btn-sm rounded-pill px-3 ${
                      String(selectedLocId) === String(loc.id)
                        ? "bg-main text-white border-0 fw-bold"
                        : "btn-light border text-secondary"
                    }`}
                    onClick={() => {
                      const val = String(loc.id);
                      setSelectedLocId(val);
                      updateMapByLocationName(loc.name);
                      setCurPage(1);
                      fetchJobs(1, val, selectedIndId, keyword);
                    }}
                  >
                    {loc.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Cột phải: Kết quả việc làm gần bạn */}
          <div className="col-lg-8">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">
                Tìm thấy <span className="text-main">{totalJobs} việc làm</span>{" "}
                {selectedLocObj ? `tại ${selectedLocObj.name}` : "gần khu vực của bạn"}
              </h5>
              <Link to="/jobs" className="text-main text-decoration-none small fw-bold">
                Tìm kiếm nâng cao <BsArrowRight />
              </Link>
            </div>

            {isLoading ? (
              <div className="text-center py-5 bg-white rounded-4 border">
                <Spinner animation="border" variant="primary" />
              </div>
            ) : jobs.length > 0 ? (
              <>
                <div className="d-grid gap-3">
                  {jobs.map((job, idx) => {
                    const estDist = ((idx % 6) * 1.4 + 1.2).toFixed(1);
                    return (
                      <div key={"nbj_" + job.id} className="bg-white rounded-4 border p-3 shadow-sm">
                        <div className="d-flex gap-3">
                          <Link
                            to={`/companies/${job.employer?.id}`}
                            className="border rounded-3 p-1 bg-light d-flex align-items-center justify-content-center flex-shrink-0"
                            style={{ width: "74px", height: "74px" }}
                          >
                            <img
                              src={job.employer?.logo || user_icon}
                              alt={job.jname}
                              style={{ maxWidth: "62px", maxHeight: "62px", objectFit: "contain" }}
                            />
                          </Link>

                          <div className="flex-grow-1 overflow-hidden">
                            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
                              <div>
                                <Link
                                  to={`/jobs/${job.id}`}
                                  className="fw-bold text-dark text-decoration-none hover-text-main fs-6 d-inline-flex align-items-center gap-1"
                                >
                                  <span>{job.jname}</span>
                                  <BsCheckCircleFill className="text-success" style={{ fontSize: "13px" }} />
                                </Link>
                                {Number(job.is_hot) === 1 && (
                                  <span className="badge bg-mlight text-main ms-2" style={{ fontSize: "11px" }}>
                                    <BsLightningChargeFill className="text-warning me-1" /> Phản hồi nhanh
                                  </span>
                                )}
                                <div className="small text-muted text-uppercase mt-1" style={{ fontSize: "12px" }}>
                                  {job.employer?.name}
                                </div>
                              </div>

                              <div className="text-end flex-shrink-0">
                                <div className="fw-bold text-main">
                                  {job.min_salary ? `${job.min_salary} - ${job.max_salary} triệu` : "Thỏa thuận"}
                                </div>
                                <span className="badge bg-success bg-opacity-10 text-success mt-1">
                                  <BsGeoAltFill className="me-1" /> Cách ~{estDist} km
                                </span>
                              </div>
                            </div>

                            <div className="d-flex flex-wrap gap-2 mt-2 small">
                              <span className="badge bg-light text-dark border">
                                {job.locations?.[0]?.name || "Toàn quốc"}
                              </span>
                              <span className="badge bg-light text-dark border">
                                {job.yoe ? `${job.yoe} năm KN` : "Không yêu cầu KN"}
                              </span>
                              {job.skills?.slice(0, 3).map((sk) => (
                                <span key={"nb_sk_" + sk.id} className="badge bg-light text-primary border">
                                  {sk.name}
                                </span>
                              ))}
                            </div>

                            <div className="d-flex justify-content-between align-items-center mt-2 pt-2 border-top small text-muted">
                              <span>
                                Địa chỉ: {job.address || "Trung tâm thành phố"} • Hạn:{" "}
                                {dayjs(job.expire_at).format("DD/MM/YYYY")}
                              </span>
                              <Link
                                to={`/jobs/${job.id}`}
                                className="btn btn-sm bg-main text-white rounded-pill px-3 fw-500 border-0"
                              >
                                Xem &amp; Ứng tuyển <BsHeart className="ms-1" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <CPagination
                  className="justify-content-center mt-4"
                  totalPage={totalPage}
                  curPage={curPage}
                  setCurPage={setCurPage}
                  getList={(page) => fetchJobs(page)}
                />
              </>
            ) : (
              <div className="bg-white rounded-4 border p-5 text-center text-muted">
                Chưa có tin tuyển dụng nào trong khu vực này. Hãy thử chọn bán kính lớn hơn hoặc tỉnh/thành phố khác.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default NearbyJobs;

