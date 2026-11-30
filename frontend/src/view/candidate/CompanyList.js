import "./custom.css";
import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import employerApi from "../../api/employer";
import { AppContext } from "../../App";
import { IoMdPeople } from "react-icons/io";
import { MdLocationOn } from "react-icons/md";
import { IoIosLink } from "react-icons/io";
import {
  BsBuilding,
  BsSearch,
  BsCheckCircleFill,
  BsArrowRight,
  BsStars,
} from "react-icons/bs";
import CPagination from "../../components/CPagination";
import Spinner from "react-bootstrap/Spinner";

const user_icon = process.env.PUBLIC_URL + "/image/user_icon.png";

const clCss = `
.cl-hero{
  background: linear-gradient(135deg, #00465e 0%, #007399 55%, #0099cc 100%);
  color: #fff;
  padding: 40px 16px 46px;
}
.cl-search-pill{
  background: #fff;
  border-radius: 999px;
  padding: 5px;
  max-width: 660px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  box-shadow: 0 10px 26px rgba(0, 50, 70, .2);
}
.cl-comp-card{
  background: #fff;
  border: 1px solid #e6edf5;
  border-radius: 16px;
  overflow: hidden;
  transition: transform .15s, box-shadow .15s, border-color .15s;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.cl-comp-card:hover{
  transform: translateY(-3px);
  border-color: #0099cc;
  box-shadow: 0 10px 26px rgba(0, 153, 204, .12);
}
.cl-comp-cover{
  height: 82px;
  background: linear-gradient(120deg, #e7f5fa 0%, #cce4ff 100%);
  position: relative;
}
.cl-comp-logo{
  width: 72px;
  height: 72px;
  border-radius: 14px;
  background: #fff;
  border: 2px solid #fff;
  box-shadow: 0 4px 12px rgba(0,0,0,.08);
  position: absolute;
  bottom: -28px;
  left: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
}
`;

const QUICK_TAGS = ["Công nghệ", "Ngân hàng", "Fintech", "Thương mại điện tử", "Viettel", "VNG"];

function CompanyList() {
  const nav = useNavigate();
  const { setCurrentPage } = useContext(AppContext);
  const [isLoading, setIsLoading] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [comKey, setComKey] = useState("");
  const [total, setTotal] = useState(0);
  const [totalPage, setTotalPage] = useState(1);
  const [curPage, setCurPage] = useState(1);
  const [tab, setTab] = useState("all"); // 'all' | 'hot'
  const [hotCompanies, setHotCompanies] = useState([]);

  const getCompanies = async (page = 1, keyOverride) => {
    setIsLoading(true);
    try {
      const kw = keyOverride !== undefined ? keyOverride : comKey;
      const res = await employerApi.getList({ page, keyword: kw });
      setCompanies(res.data || []);
      setTotal(res.total || (res.data ? res.data.length : 0));
      setTotalPage(res.last_page || 1);
    } catch (e) {
      setCompanies([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage("companies");
    window.scrollTo(0, 0);
    getCompanies(1);
    employerApi
      .getHotList()
      .then((res) => setHotCompanies(Array.isArray(res) ? res : []))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTab("all");
    setCurPage(1);
    await getCompanies(1);
  };

  const displayList = tab === "hot" ? hotCompanies : companies;

  return (
    <div style={{ backgroundColor: "#f4f7fa" }} className="pb-5">
      <style>{clCss}</style>

      {/* Hero Header */}
      <div className="cl-hero">
        <div className="container text-center">
          <span className="badge bg-white text-main px-3 py-1 rounded-pill fw-bold mb-2">
            <BsBuilding className="me-1" /> Khám phá Doanh nghiệp
          </span>
          <h2 className="fw-bold mb-2">Danh sách công ty &amp; Nhà tuyển dụng hàng đầu</h2>
          <p className="opacity-75 mx-auto mb-4 small" style={{ maxWidth: "620px" }}>
            Tìm hiểu văn hóa doanh nghiệp, quy mô nhân sự và các cơ hội việc làm đang mở tuyển tại hơn {total || 40} công ty uy tín.
          </p>

          <form className="cl-search-pill" onSubmit={handleSubmit}>
            <BsSearch className="text-main ms-3 me-2 fs-5 flex-shrink-0" />
            <input
              type="text"
              className="form-control border-0 shadow-none"
              placeholder="Nhập tên công ty muốn tìm..."
              value={comKey}
              onChange={(e) => setComKey(e.target.value)}
            />
            <button type="submit" className="btn bg-main text-white rounded-pill px-4 fw-bold border-0 flex-shrink-0">
              {isLoading && <Spinner size="sm" className="me-1" />}
              Tìm kiếm
            </button>
          </form>

          <div className="d-flex flex-wrap justify-content-center gap-2 mt-3">
            <span className="small opacity-75">Tìm nhanh:</span>
            {QUICK_TAGS.map((t) => (
              <button
                key={t}
                type="button"
                className="btn btn-sm rounded-pill px-3 text-white border border-white border-opacity-25"
                style={{ background: "rgba(255,255,255,.15)", fontSize: "12.5px" }}
                onClick={() => {
                  setComKey(t);
                  setTab("all");
                  setCurPage(1);
                  getCompanies(1, t);
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs & Lưới công ty */}
      <div className="container mt-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
          <div className="d-flex gap-2">
            <button
              type="button"
              className={`btn rounded-pill px-4 fw-bold ${
                tab === "all" ? "bg-main text-white border-0" : "bg-white border text-secondary"
              }`}
              onClick={() => setTab("all")}
            >
              Tất cả công ty ({total})
            </button>
            <button
              type="button"
              className={`btn rounded-pill px-4 fw-bold d-flex align-items-center gap-1 ${
                tab === "hot" ? "bg-main text-white border-0" : "bg-white border text-secondary"
              }`}
              onClick={() => setTab("hot")}
            >
              <BsStars className="text-warning" /> Top công ty nổi bật
            </button>
          </div>
          <div className="small text-muted">
            <Link to="/" className="text-main text-decoration-none">Trang chủ</Link> &gt; Danh sách công ty
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-5 bg-white rounded-4 border">
            <Spinner animation="border" variant="primary" />
          </div>
        ) : displayList.length > 0 ? (
          <>
            <div className="row g-4">
              {displayList.map((company) => (
                <div className="col-md-6 col-lg-4" key={"company_" + company.id}>
                  <div
                    className="cl-comp-card pointer"
                    onClick={() => nav(`/cong-ty/${company.id}`)}
                  >
                    <div className="cl-comp-cover">
                      {company.image && (
                        <img
                          src={company.image}
                          alt={company.name}
                          className="w-100 h-100"
                          style={{ objectFit: "cover", opacity: 0.85 }}
                        />
                      )}
                      <div className="cl-comp-logo">
                        <img
                          src={company.logo || user_icon}
                          alt={company.name}
                          style={{ maxWidth: "60px", maxHeight: "60px", objectFit: "contain" }}
                        />
                      </div>
                      {company.job_num > 0 && (
                        <span className="badge bg-main text-white position-absolute top-0 end-0 m-2 rounded-pill">
                          {company.job_num} việc làm
                        </span>
                      )}
                    </div>

                    <div className="p-4 pt-5 flex-grow-1 d-flex flex-column">
                      <div className="d-flex align-items-start gap-1 mb-2">
                        <h6 className="fw-bold text-dark mb-0">{company.name}</h6>
                        <BsCheckCircleFill className="text-success flex-shrink-0 mt-1" style={{ fontSize: "13px" }} />
                      </div>

                      <div className="d-grid gap-1 small text-secondary mb-3">
                        <div className="d-flex align-items-center gap-2">
                          <IoMdPeople className="text-main flex-shrink-0 fs-6" />
                          <span>
                            {company.min_employees
                              ? `${company.min_employees}${company.max_employees ? " - " + company.max_employees : "+"} nhân viên`
                              : "Quy mô: Đang cập nhật"}
                          </span>
                        </div>
                        <div className="d-flex align-items-center gap-2 text-truncate">
                          <MdLocationOn className="text-main flex-shrink-0 fs-6" />
                          <span className="text-truncate">{company.address || "Đang cập nhật địa chỉ"}</span>
                        </div>
                        {company.website && (
                          <div className="d-flex align-items-center gap-2 text-truncate">
                            <IoIosLink className="text-main flex-shrink-0 fs-6" />
                            <span className="text-truncate text-main">{company.website}</span>
                          </div>
                        )}
                      </div>

                      <p className="small text-muted text-multiline mb-3 flex-grow-1">
                        {company.description || "Doanh nghiệp uy tín đang tìm kiếm nhân sự chất lượng cao đồng hành phát triển."}
                      </p>

                      <div className="pt-2 border-top d-flex justify-content-between align-items-center small">
                        <span className="text-main fw-bold">
                          Xem hồ sơ &amp; việc làm <BsArrowRight />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {tab === "all" && (
              <CPagination
                className="justify-content-center mt-4"
                totalPage={totalPage}
                curPage={curPage}
                setCurPage={setCurPage}
                getList={(page) => getCompanies(page)}
              />
            )}
          </>
        ) : (
          <div className="bg-white rounded-4 border p-5 text-center text-muted">
            <h5>Không tìm thấy công ty nào phù hợp</h5>
            <button
              type="button"
              className="btn bg-main text-white rounded-pill px-4 mt-2 border-0"
              onClick={() => {
                setComKey("");
                getCompanies(1, "");
              }}
            >
              Xem tất cả công ty
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default CompanyList;
