import { useContext, useEffect, useState } from "react";
import {
  BsSearch,
  BsStars,
  BsCheckLg,
  BsBell,
  BsLightningChargeFill,
  BsCheckCircleFill,
  BsHeart,
  BsFiles,
  BsGeoAlt,
  BsCashCoin,
  BsLaptop,
  BsX,
  BsChevronRight,
  BsSliders,
  BsBriefcase,
  BsAward,
  BsGraphUp,
  BsTools,
  BsMegaphone,
  BsCalculator,
  BsHeadset,
  BsPalette,
  BsPeople,
} from "react-icons/bs";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import dayjs from "dayjs";
import jobApi from "../../api/job";
import locationApi from "../../api/location";
import jtypeApi from "../../api/jtype";
import jlevelApi from "../../api/jlevel";
import skillApi from "../../api/skill";
import { AppContext } from "../../App";
import CPagination from "../../components/CPagination";
import Spinner from "react-bootstrap/Spinner";

const user_icon = process.env.PUBLIC_URL + "/image/user_icon.png";

const jlCss = `
.jl-top-bar{
  background: linear-gradient(135deg, #00465e 0%, #007399 55%, #0099cc 100%);
  padding: 16px 0;
}
.jl-search-group{
  background: #fff;
  border-radius: 12px;
  padding: 6px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  box-shadow: 0 6px 20px rgba(0, 50, 70, .18);
}
.jl-ribbon{
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding: 6px 2px 10px;
}
.jl-ribbon-card{
  min-width: 126px;
  max-width: 136px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 10px 8px;
  text-align: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: all .15s;
}
.jl-ribbon-card:hover{
  border-color: #0099cc;
  background: #f4fbfe;
}
.jl-ribbon-card.active{
  border: 2px solid #0099cc;
  background: #e7f5fa;
  color: #007399;
  font-weight: 700;
}
.jl-chip{
  background: #fff;
  border: 1px solid #dee2e6;
  border-radius: 20px;
  padding: 5px 14px;
  font-size: 13px;
  color: #334155;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all .15s;
}
.jl-chip:hover,.jl-chip.active{
  border-color: #0099cc;
  color: #0099cc;
  background: #e7f5fa;
  font-weight: 600;
}
.jl-sidebar{
  background: #fff;
  border: 1px solid #e6edf5;
  border-radius: 14px;
  padding: 18px;
}
.jl-radio-row{
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px 4px;
  font-size: 13.5px;
  cursor: pointer;
  border-radius: 6px;
}
.jl-radio-row:hover{background: #f8fafc;}
.jl-yoe-pill{
  border: 1px solid #dee2e6;
  background: #fff;
  border-radius: 20px;
  padding: 4px 12px;
  font-size: 12.5px;
  cursor: pointer;
}
.jl-yoe-pill.active{
  background: #e7f5fa;
  border-color: #0099cc;
  color: #007399;
  font-weight: 700;
}
.jl-job-card{
  background: #fff;
  border: 1px solid #e6edf5;
  border-radius: 14px;
  padding: 16px 20px;
  transition: border-color .15s, box-shadow .15s;
}
.jl-job-card:hover{
  border-color: #0099cc;
  box-shadow: 0 6px 20px rgba(0, 153, 204, .1);
}
.jl-pill-meta{
  background: #f1f5f9;
  color: #475569;
  border-radius: 6px;
  padding: 3px 10px;
  font-size: 12px;
  font-weight: 500;
}
`;

function getIndustryIcon(name = "") {
  const n = name.toLowerCase();
  if (n.includes("công nghệ") || n.includes("cntt")) return <BsLaptop className="fs-4 text-main" />;
  if (n.includes("kinh doanh") || n.includes("bán hàng")) return <BsGraphUp className="fs-4 text-primary" />;
  if (n.includes("nhân sự") || n.includes("hành chính")) return <BsPeople className="fs-4 text-warning" />;
  if (n.includes("kỹ thuật") || n.includes("sản xuất")) return <BsTools className="fs-4 text-secondary" />;
  if (n.includes("marketing") || n.includes("tiếp thị")) return <BsMegaphone className="fs-4 text-danger" />;
  if (n.includes("kế toán") || n.includes("tài chính") || n.includes("ngân hàng")) return <BsCalculator className="fs-4 text-success" />;
  if (n.includes("chăm sóc")) return <BsHeadset className="fs-4 text-info" />;
  if (n.includes("thiết kế") || n.includes("mỹ thuật")) return <BsPalette className="fs-4 text-primary" />;
  return <BsBriefcase className="fs-4 text-main" />;
}

function JobList() {
  const nav = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialKeyword = searchParams.get("keyword") || "";
  const initialIndustryId = searchParams.get("industry_id") || "";
  const initialTab = searchParams.get("tab") === "recommended" ? "recommended" : "all";

  const { setCurrentPage } = useContext(AppContext);
  const isCandidateAuth = useSelector((state) => state.candAuth.isAuth);

  // Filter states
  const [keyword, setKeyword] = useState(initialKeyword);
  const [searchBy, setSearchBy] = useState("both"); // 'job' | 'company' | 'both'
  const [selectedIndustryId, setSelectedIndustryId] = useState(initialIndustryId);
  const [selectedLocationId, setSelectedLocationId] = useState("");
  const [selectedSkillId, setSelectedSkillId] = useState("");
  const [selectedJtypeId, setSelectedJtypeId] = useState("");
  const [selectedJlevelId, setSelectedJlevelId] = useState("");
  const [selectedYoe, setSelectedYoe] = useState("");
  const [selectedSalary, setSelectedSalary] = useState("");
  const [isHotOnly, setIsHotOnly] = useState(false);
  const [sortBy, setSortBy] = useState("newest");
  const [showAllIndustries, setShowAllIndustries] = useState(false);

  // Data states
  const [tab, setTab] = useState(initialTab);
  const [jobs, setJobs] = useState([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [totalPage, setTotalPage] = useState(1);
  const [curPage, setCurPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [recommendedJobs, setRecommendedJobs] = useState([]);

  // Metadata states
  const [industriesStats, setIndustriesStats] = useState([]);
  const [locations, setLocations] = useState([]);
  const [jtypes, setJtypes] = useState([]);
  const [jlevels, setJlevels] = useState([]);
  const [skillsList, setSkillsList] = useState([]);

  const buildParams = (overrides = {}) => {
    const p = {
      keyword: overrides.keyword !== undefined ? overrides.keyword : keyword,
      search_by: overrides.search_by !== undefined ? overrides.search_by : searchBy,
      industry_id: overrides.industry_id !== undefined ? overrides.industry_id : selectedIndustryId,
      location_id: overrides.location_id !== undefined ? overrides.location_id : selectedLocationId,
      skill_id: overrides.skill_id !== undefined ? overrides.skill_id : selectedSkillId,
      jtype_id: overrides.jtype_id !== undefined ? overrides.jtype_id : selectedJtypeId,
      jlevel_id: overrides.jlevel_id !== undefined ? overrides.jlevel_id : selectedJlevelId,
      yoe: overrides.yoe !== undefined ? overrides.yoe : selectedYoe,
      salary: overrides.salary !== undefined ? overrides.salary : selectedSalary,
      is_hot: overrides.is_hot !== undefined ? overrides.is_hot : (isHotOnly ? 1 : ""),
      sort: overrides.sort !== undefined ? overrides.sort : sortBy,
    };

    const clean = {};
    if (p.keyword) clean.keyword = p.keyword;
    if (p.search_by) clean.search_by = p.search_by;
    if (p.industry_id) clean.industry_id = [p.industry_id];
    if (p.location_id) clean.location_id = [p.location_id];
    if (p.skill_id) clean.skill_id = [p.skill_id];
    if (p.jtype_id) clean.jtype_id = p.jtype_id;
    if (p.jlevel_id) clean.jlevel_id = p.jlevel_id;
    if (p.yoe !== "" && p.yoe !== null) clean.yoe = p.yoe;
    if (p.salary) clean.salary = p.salary;
    if (p.is_hot) clean.is_hot = 1;
    if (p.sort) clean.sort = p.sort;
    return clean;
  };

  const fetchJobs = async (page = 1, overrides = {}) => {
    setIsLoading(true);
    try {
      const params = { page, ...buildParams(overrides) };
      const res = await jobApi.getList(params);
      setJobs(res.data || []);
      setTotalJobs(res.total || (res.data ? res.data.length : 0));
      setTotalPage(res.last_page || 1);
    } catch (e) {
      console.error(e);
      setJobs([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchRecommended = async () => {
    setIsLoading(true);
    try {
      const res = await jobApi.getRecommended();
      setRecommendedJobs(Array.isArray(res) ? res : []);
    } catch (e) {
      setRecommendedJobs([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage("jobs");
    axios
      .get("http://127.0.0.1:8000/api/stats")
      .then((res) => setIndustriesStats(res.data?.industries || []))
      .catch(() => {});
    locationApi.getAll().then((res) => setLocations(Array.isArray(res) ? res : [])).catch(() => {});
    jtypeApi.getAll().then((res) => setJtypes(res?.inf || [])).catch(() => {});
    jlevelApi.getAll().then((res) => setJlevels(res?.inf || [])).catch(() => {});
    skillApi.getReqSkills().then((res) => setSkillsList(res || [])).catch(() => {});
  }, [setCurrentPage]);

  useEffect(() => {
    setKeyword(initialKeyword);
    setSelectedIndustryId(initialIndustryId);
    setTab(initialTab);
    if (initialTab === "recommended") {
      fetchRecommended();
    } else {
      fetchJobs(1, { keyword: initialKeyword, industry_id: initialIndustryId });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialKeyword, initialIndustryId, initialTab]);

  const applyFilter = (overrides = {}) => {
    setTab("all");
    setCurPage(1);
    fetchJobs(1, overrides);
  };

  const handleResetFilters = () => {
    setKeyword("");
    setSelectedIndustryId("");
    setSelectedLocationId("");
    setSelectedSkillId("");
    setSelectedJtypeId("");
    setSelectedJlevelId("");
    setSelectedYoe("");
    setSelectedSalary("");
    setIsHotOnly(false);
    setSortBy("newest");
    setSearchParams({});
    setTab("all");
    setCurPage(1);
    fetchJobs(1, {
      keyword: "",
      industry_id: "",
      location_id: "",
      skill_id: "",
      jtype_id: "",
      jlevel_id: "",
      yoe: "",
      salary: "",
      is_hot: "",
      sort: "newest",
    });
  };

  const selectedIndustryObj = industriesStats.find(
    (i) => String(i.id) === String(selectedIndustryId)
  );
  const activeFilterCount = [
    selectedIndustryId,
    selectedLocationId,
    selectedSkillId,
    selectedJtypeId,
    selectedJlevelId,
    selectedYoe !== "" ? "y" : "",
    selectedSalary,
    isHotOnly ? "h" : "",
  ].filter(Boolean).length;

  const visibleIndustries = showAllIndustries
    ? industriesStats
    : industriesStats.slice(0, 6);

  const todayStr = dayjs().format("DD/MM/YYYY");

  return (
    <div style={{ backgroundColor: "#f4f7fa" }} className="pb-5">
      <style>{jlCss}</style>

      {/* ================= 1. TOP SEARCH BAR (GIỐNG PROCV) ================= */}
      <div className="jl-top-bar">
        <div className="container">
          <form
            className="jl-search-group"
            onSubmit={(e) => {
              e.preventDefault();
              applyFilter();
            }}
          >
            {/* Chọn ngành nghề */}
            <div className="d-flex align-items-center border-end pe-2" style={{ minWidth: "210px" }}>
              <BsSliders className="text-main ms-2 me-2 flex-shrink-0" />
              <select
                className="form-select form-select-sm border-0 shadow-none fw-500"
                value={selectedIndustryId}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedIndustryId(val);
                  applyFilter({ industry_id: val });
                }}
              >
                <option value="">Tất cả ngành nghề</option>
                {industriesStats.map((ind) => (
                  <option key={"top_ind_" + ind.id} value={ind.id}>
                    {ind.name} ({ind.jobs_count})
                  </option>
                ))}
              </select>
              {selectedIndustryId && (
                <button
                  type="button"
                  className="btn btn-sm p-0 text-muted me-1"
                  onClick={() => {
                    setSelectedIndustryId("");
                    applyFilter({ industry_id: "" });
                  }}
                >
                  <BsX className="fs-5" />
                </button>
              )}
            </div>

            {/* Nhập từ khóa */}
            <div className="flex-grow-1 d-flex align-items-center" style={{ minWidth: "220px" }}>
              <BsSearch className="text-muted ms-2 me-2" />
              <input
                type="text"
                className="form-control form-control-sm border-0 shadow-none"
                placeholder="Vị trí tuyển dụng, tên công ty..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>

            {/* Chọn địa điểm */}
            <div className="d-flex align-items-center border-start ps-2" style={{ minWidth: "180px" }}>
              <BsGeoAlt className="text-main me-1 flex-shrink-0" />
              <select
                className="form-select form-select-sm border-0 shadow-none"
                value={selectedLocationId}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedLocationId(val);
                  applyFilter({ location_id: val });
                }}
              >
                <option value="">Tất cả địa điểm</option>
                {locations.map((loc) => (
                  <option key={"top_loc_" + loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="btn bg-main text-white fw-bold px-4 py-2 rounded-3 border-0"
            >
              Tìm kiếm
            </button>
          </form>
        </div>
      </div>

      {/* ================= 2. TIÊU ĐỀ + BREADCRUMB + QUICK CATEGORY RIBBON ================= */}
      <div className="bg-white border-bottom pt-3 pb-3">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
            <h4 className="fw-bold mb-0 text-dark">
              Tuyển dụng{" "}
              <span className="text-main">{totalJobs} việc làm</span>{" "}
              {selectedIndustryObj ? selectedIndustryObj.name : ""}
              <span className="text-muted fw-normal fs-6 ms-2">
                [Update {todayStr}]
              </span>
            </h4>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary rounded-pill px-3 d-flex align-items-center gap-1"
              onClick={() => {
                setTab("recommended");
                fetchRecommended();
              }}
            >
              <BsBell className="text-main" /> Tạo thông báo / Gợi ý AI
            </button>
          </div>

          <div className="small text-muted mb-3">
            <Link to="/" className="text-main text-decoration-none">
              Trang chủ
            </Link>{" "}
            &gt; Việc làm {selectedIndustryObj ? selectedIndustryObj.name : "mới nhất"}
          </div>

          {/* Dải thẻ ngang Quick Category Ribbon */}
          <div className="jl-ribbon">
            <div
              className={`jl-ribbon-card ${String(selectedJtypeId) === "3" ? "active" : ""}`}
              onClick={() => {
                const next = String(selectedJtypeId) === "3" ? "" : "3";
                setSelectedJtypeId(next);
                applyFilter({ jtype_id: next });
              }}
            >
              <BsAward className="fs-4 text-primary mb-1" />
              <div className="small lh-sm">Việc thực tập sinh</div>
            </div>

            <div
              className={`jl-ribbon-card ${String(selectedJtypeId) === "4" ? "active" : ""}`}
              onClick={() => {
                const next = String(selectedJtypeId) === "4" ? "" : "4";
                setSelectedJtypeId(next);
                applyFilter({ jtype_id: next });
              }}
            >
              <BsBriefcase className="fs-4 text-warning mb-1" />
              <div className="small lh-sm">Part-time, thời vụ</div>
            </div>

            <div
              className={`jl-ribbon-card ${selectedYoe === "0" ? "active" : ""}`}
              onClick={() => {
                const next = selectedYoe === "0" ? "" : "0";
                setSelectedYoe(next);
                applyFilter({ yoe: next });
              }}
            >
              <BsStars className="fs-4 text-success mb-1" />
              <div className="small lh-sm">Việc không cần kinh nghiệm</div>
            </div>

            {industriesStats.slice(0, 8).map((ind) => (
              <div
                key={"rib_" + ind.id}
                className={`jl-ribbon-card ${String(selectedIndustryId) === String(ind.id) ? "active" : ""}`}
                onClick={() => {
                  const next = String(selectedIndustryId) === String(ind.id) ? "" : String(ind.id);
                  setSelectedIndustryId(next);
                  applyFilter({ industry_id: next });
                }}
              >
                <div className="mb-1">{getIndustryIcon(ind.name)}</div>
                <div className="small lh-sm text-truncate" title={ind.name}>
                  {ind.name}
                </div>
              </div>
            ))}
          </div>

          {/* Hàng chip lọc nhanh */}
          <div className="d-flex flex-wrap align-items-center gap-2 mt-2">
            <button
              type="button"
              className={`jl-chip ${String(selectedLocationId) === "1" ? "active" : ""}`}
              onClick={() => {
                const next = String(selectedLocationId) === "1" ? "" : "1";
                setSelectedLocationId(next);
                applyFilter({ location_id: next });
              }}
            >
              <BsGeoAlt className="text-main" /> Việc làm tại Hà Nội <BsChevronRight className="small" />
            </button>

            <button
              type="button"
              className={`jl-chip ${selectedSalary === "15" ? "active" : ""}`}
              onClick={() => {
                const next = selectedSalary === "15" ? "" : "15";
                setSelectedSalary(next);
                applyFilter({ salary: next });
              }}
            >
              <BsCashCoin className="text-success" /> Ưu tiên việc lương cao (15M+) <BsChevronRight className="small" />
            </button>

            <button
              type="button"
              className={`jl-chip ${String(selectedJtypeId) === "5" ? "active" : ""}`}
              onClick={() => {
                const next = String(selectedJtypeId) === "5" ? "" : "5";
                setSelectedJtypeId(next);
                applyFilter({ jtype_id: next });
              }}
            >
              <BsLaptop className="text-primary" /> Làm việc từ xa (Remote) <BsChevronRight className="small" />
            </button>

            <button
              type="button"
              className={`jl-chip ${tab === "recommended" ? "active" : ""}`}
              onClick={() => {
                setTab("recommended");
                fetchRecommended();
              }}
            >
              <BsStars className="text-warning" /> Việc làm gợi ý AI Match <BsChevronRight className="small" />
            </button>
          </div>
        </div>
      </div>

      {/* ================= 3. NỘI DUNG 2 CỘT: SIDEBAR LỌC TRÁI + DANH SÁCH VIỆC LÀM PHẢI ================= */}
      <div className="container mt-4">
        <div className="row g-4">
          {/* Cột trái: Lọc nâng cao */}
          <div className="col-lg-3">
            <div className="jl-sidebar">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                  <BsSliders className="text-main" /> Lọc nâng cao
                </h6>
                {activeFilterCount > 0 && (
                  <span className="badge bg-main text-white rounded-pill">{activeFilterCount}</span>
                )}
              </div>

              {/* Nhà tuyển dụng phản hồi nhanh */}
              <div className="form-check form-switch pb-3 mb-3 border-bottom">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="hotSwitch"
                  checked={isHotOnly}
                  onChange={(e) => {
                    setIsHotOnly(e.target.checked);
                    applyFilter({ is_hot: e.target.checked ? 1 : "" });
                  }}
                />
                <label className="form-check-label small fw-500" htmlFor="hotSwitch">
                  <BsLightningChargeFill className="text-warning me-1" />
                  Nhà tuyển dụng phản hồi nhanh
                </label>
              </div>

              {/* Theo danh mục nghề */}
              <div className="pb-3 mb-3 border-bottom">
                <div className="fw-bold small mb-2">Theo danh mục nghề</div>
                <div className="d-grid gap-1">
                  <label className="jl-radio-row">
                    <span className="d-flex align-items-center gap-2">
                      <input
                        type="radio"
                        name="ind_filter"
                        checked={selectedIndustryId === ""}
                        onChange={() => {
                          setSelectedIndustryId("");
                          applyFilter({ industry_id: "" });
                        }}
                      />
                      <span>Tất cả ngành nghề</span>
                    </span>
                  </label>
                  {visibleIndustries.map((ind) => (
                    <label className="jl-radio-row" key={"side_ind_" + ind.id}>
                      <span className="d-flex align-items-center gap-2 text-truncate">
                        <input
                          type="radio"
                          name="ind_filter"
                          checked={String(selectedIndustryId) === String(ind.id)}
                          onChange={() => {
                            setSelectedIndustryId(String(ind.id));
                            applyFilter({ industry_id: String(ind.id) });
                          }}
                        />
                        <span className="text-truncate">{ind.name}</span>
                      </span>
                      <span className="text-muted small">({ind.jobs_count})</span>
                    </label>
                  ))}
                </div>
                {industriesStats.length > 6 && (
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 mt-1 text-main text-decoration-none fw-bold"
                    onClick={() => setShowAllIndustries(!showAllIndustries)}
                  >
                    {showAllIndustries ? "Thu gọn" : `Xem thêm (${industriesStats.length - 6})`}
                  </button>
                )}
              </div>

              {/* Kinh nghiệm */}
              <div className="pb-3 mb-3 border-bottom">
                <div className="fw-bold small mb-2">Kinh nghiệm</div>
                <div className="d-flex flex-wrap gap-2">
                  {[
                    { val: "", label: "Tất cả" },
                    { val: "0", label: "Chưa có KN" },
                    { val: "1", label: "1 năm" },
                    { val: "2", label: "2 năm" },
                    { val: "3", label: "3+ năm" },
                  ].map((opt) => (
                    <button
                      key={"yoe_" + opt.val}
                      type="button"
                      className={`jl-yoe-pill ${selectedYoe === opt.val ? "active" : ""}`}
                      onClick={() => {
                        setSelectedYoe(opt.val);
                        applyFilter({ yoe: opt.val });
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Kỹ năng chuyên môn */}
              <div className="pb-3 mb-3 border-bottom">
                <div className="fw-bold small mb-2">Kỹ năng chuyên môn</div>
                <select
                  className="form-select form-select-sm"
                  value={selectedSkillId}
                  onChange={(e) => {
                    setSelectedSkillId(e.target.value);
                    applyFilter({ skill_id: e.target.value });
                  }}
                >
                  <option value="">Tất cả kỹ năng</option>
                  {skillsList.map((sk) => (
                    <option key={"sb_sk_" + sk.id} value={sk.id}>
                      {sk.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Hình thức & Cấp bậc & Mức lương */}
              <div className="d-grid gap-2 pb-3 mb-3 border-bottom">
                <div>
                  <div className="fw-bold small mb-1">Hình thức làm việc</div>
                  <select
                    className="form-select form-select-sm"
                    value={selectedJtypeId}
                    onChange={(e) => {
                      setSelectedJtypeId(e.target.value);
                      applyFilter({ jtype_id: e.target.value });
                    }}
                  >
                    <option value="">Tất cả hình thức</option>
                    {jtypes.map((t) => (
                      <option key={"sb_jt_" + t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="fw-bold small mb-1">Cấp bậc</div>
                  <select
                    className="form-select form-select-sm"
                    value={selectedJlevelId}
                    onChange={(e) => {
                      setSelectedJlevelId(e.target.value);
                      applyFilter({ jlevel_id: e.target.value });
                    }}
                  >
                    <option value="">Tất cả cấp bậc</option>
                    {jlevels.map((l) => (
                      <option key={"sb_jl_" + l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="fw-bold small mb-1">Mức lương tối thiểu</div>
                  <select
                    className="form-select form-select-sm"
                    value={selectedSalary}
                    onChange={(e) => {
                      setSelectedSalary(e.target.value);
                      applyFilter({ salary: e.target.value });
                    }}
                  >
                    <option value="">Tất cả mức lương</option>
                    <option value="5">Từ 5 triệu</option>
                    <option value="10">Từ 10 triệu</option>
                    <option value="15">Từ 15 triệu</option>
                    <option value="20">Từ 20 triệu</option>
                    <option value="30">Từ 30 triệu</option>
                  </select>
                </div>
              </div>

              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger flex-grow-1 rounded-pill fw-500"
                  onClick={handleResetFilters}
                >
                  Xóa lọc {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
                </button>
                <button
                  type="button"
                  className="btn btn-sm bg-main text-white flex-grow-1 rounded-pill fw-bold border-0"
                  onClick={() => applyFilter()}
                >
                  Áp dụng
                </button>
              </div>
            </div>
          </div>

          {/* Cột phải: Thanh sắp xếp + Danh sách việc làm ngang */}
          <div className="col-lg-9">
            {/* Thanh công cụ trên danh sách */}
            <div className="bg-white rounded-3 border p-2 px-3 mb-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div className="d-flex flex-wrap align-items-center gap-2 small">
                <span className="text-muted">Tìm kiếm theo:</span>
                {[
                  { val: "job", label: "Tên việc làm" },
                  { val: "company", label: "Tên công ty" },
                  { val: "both", label: "Cả hai" },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    className={`btn btn-sm rounded-pill px-3 ${
                      searchBy === opt.val && tab === "all"
                        ? "bg-mlight text-main fw-bold border-main"
                        : "btn-light border text-secondary"
                    }`}
                    onClick={() => {
                      setSearchBy(opt.val);
                      applyFilter({ search_by: opt.val });
                    }}
                  >
                    {searchBy === opt.val && tab === "all" && <BsCheckLg className="me-1" />}
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="d-flex align-items-center gap-2 small">
                <span className="text-muted">Sắp xếp theo:</span>
                <select
                  className="form-select form-select-sm"
                  style={{ width: "150px" }}
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    applyFilter({ sort: e.target.value });
                  }}
                >
                  <option value="newest">Mới đăng</option>
                  <option value="salary_desc">Lương cao nhất</option>
                </select>
              </div>
            </div>

            {/* Hiển thị Tab AI Match nếu đang chọn */}
            {tab === "recommended" ? (
              <div>
                <div className="alert bg-mlight border-main d-flex justify-content-between align-items-center">
                  <div>
                    <b className="text-main">
                      <BsStars className="me-1 text-warning" /> Việc làm gợi ý phù hợp cho bạn (AI Match)
                    </b>
                    <div className="small text-secondary">
                      {isCandidateAuth
                        ? "Xếp hạng theo mức độ tương thích kỹ năng & kinh nghiệm trong hồ sơ của bạn."
                        : "Đăng nhập tài khoản ứng viên để AI tính điểm tương thích chính xác nhất."}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-light border rounded-pill"
                    onClick={() => setTab("all")}
                  >
                    Quay lại bộ lọc
                  </button>
                </div>

                {isLoading ? (
                  <div className="text-center py-5">
                    <Spinner animation="border" variant="primary" />
                  </div>
                ) : (
                  <div className="d-grid gap-3">
                    {recommendedJobs.map((job) => (
                      <div key={"rec_jl_" + job.id} className="jl-job-card">
                        <div className="d-flex gap-3">
                          <img
                            src={job.employer?.logo || user_icon}
                            alt={job.jname}
                            className="border rounded-3 p-1 bg-light flex-shrink-0"
                            style={{ width: "76px", height: "76px", objectFit: "contain" }}
                          />
                          <div className="flex-grow-1 overflow-hidden">
                            <div className="d-flex justify-content-between align-items-start gap-2">
                              <div>
                                <span className="badge bg-success text-white me-2">
                                  <BsStars className="me-1" /> {job.match_score}% Phù hợp
                                </span>
                                <Link
                                  to={`/jobs/${job.id}`}
                                  className="fw-bold text-dark text-decoration-none hover-text-main fs-6"
                                >
                                  {job.jname}
                                </Link>
                              </div>
                              <div className="fw-bold text-main flex-shrink-0">
                                {job.min_salary ? `${job.min_salary} - ${job.max_salary} triệu` : "Thỏa thuận"}
                              </div>
                            </div>
                            <div className="small text-muted text-uppercase mt-1">{job.employer?.name}</div>
                            {job.matched_skills?.length > 0 && (
                              <div className="d-flex flex-wrap gap-1 mt-2">
                                {job.matched_skills.map((s, idx) => (
                                  <span key={idx} className="badge bg-light text-success border border-success">
                                    <BsCheckLg className="me-1" /> {s}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : isLoading ? (
              <div className="text-center py-5">
                <Spinner animation="border" variant="primary" />
              </div>
            ) : jobs.length > 0 ? (
              <>
                <div className="d-grid gap-3">
                  {jobs.map((job) => (
                    <div key={"jl_" + job.id} className="jl-job-card">
                      <div className="d-flex gap-3">
                        <Link
                          to={`/companies/${job.employer?.id}`}
                          className="border rounded-3 p-1 bg-light d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{ width: "78px", height: "78px" }}
                        >
                          <img
                            src={job.employer?.logo || user_icon}
                            alt={job.jname}
                            style={{ maxWidth: "66px", maxHeight: "66px", objectFit: "contain" }}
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
                              <div className="text-muted small text-uppercase mt-1" style={{ fontSize: "12px" }}>
                                {job.employer?.name}
                              </div>
                            </div>

                            <div className="fw-bold text-main flex-shrink-0" style={{ fontSize: "15px" }}>
                              {job.min_salary ? `${job.min_salary} - ${job.max_salary} triệu` : "Thỏa thuận"}
                            </div>
                          </div>

                          {/* Pill Địa điểm, Kinh nghiệm, Kỹ năng */}
                          <div className="d-flex flex-wrap gap-2 mt-2">
                            <span className="jl-pill-meta">
                              {job.locations?.[0]?.name || "Toàn quốc"}
                            </span>
                            <span className="jl-pill-meta">
                              {job.yoe ? `${job.yoe} năm` : "Không yêu cầu KN"}
                            </span>
                            {job.skills?.slice(0, 3).map((sk) => (
                              <span key={"j_sk_" + sk.id} className="badge bg-light text-primary border">
                                {sk.name}
                              </span>
                            ))}
                          </div>

                          {/* Chân thẻ */}
                          <div className="d-flex flex-wrap justify-content-between align-items-center mt-3 pt-2 border-top small text-muted">
                            <div>
                              {job.yoe ? `${job.yoe} năm kinh nghiệm` : "Chào đón Fresher"} •{" "}
                              {job.jlevel?.name || "Nhân viên"} •{" "}
                              {job.jtype?.name || "Toàn thời gian"} •{" "}
                              Hạn: {dayjs(job.expire_at).format("DD/MM/YYYY")}
                            </div>
                            <div className="d-flex gap-2">
                              <button
                                type="button"
                                className="btn btn-sm btn-light border"
                                title="So sánh việc làm"
                                onClick={() => nav("/so-sanh-viec-lam")}
                              >
                                <BsFiles />
                              </button>
                              <Link
                                to={`/jobs/${job.id}`}
                                className="btn btn-sm btn-light border text-danger"
                                title="Xem & Lưu việc làm"
                              >
                                <BsHeart />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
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
                <h5>Không có việc làm nào phù hợp với bộ lọc hiện tại</h5>
                <button
                  type="button"
                  className="btn bg-main text-white rounded-pill px-4 mt-2 border-0"
                  onClick={handleResetFilters}
                >
                  Xóa bộ lọc để xem tất cả
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default JobList;
