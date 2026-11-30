import { useContext, useEffect } from "react";
import { BsBuilding, BsGeoAlt, BsPeople, BsGlobe, BsBoxArrowUpRight } from "react-icons/bs";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { AppContext } from "../../App";

const user_icon = process.env.PUBLIC_URL + "/image/user_icon.png";

function CompanyProfile() {
  const { setCurrentPage } = useContext(AppContext);
  const company = useSelector((state) => state.employerAuth.current.employer);

  useEffect(() => {
    setCurrentPage("/employer/profile");
  }, [setCurrentPage]);

  if (!company) {
    return (
      <div className="bg-white rounded-4 p-4 shadow-sm border text-center text-muted">
        Đang tải thông tin doanh nghiệp...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto" }} className="d-grid gap-4">
      <div className="bg-white rounded-4 p-4 shadow-sm border d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
        <div className="d-flex align-items-center gap-3">
          <div
            className="border rounded-3 p-2 bg-light d-flex align-items-center justify-content-center"
            style={{ width: "90px", height: "90px" }}
          >
            <img
              src={company.logo || user_icon}
              alt={company.name}
              style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
            />
          </div>
          <div>
            <span className="badge bg-primary bg-opacity-10 text-primary mb-1">
              <BsBuilding className="me-1" /> Hồ sơ Doanh nghiệp
            </span>
            <h4 className="fw-bold mb-1">{company.name}</h4>
            <div className="text-muted small">Mã doanh nghiệp: #{company.id}</div>
          </div>
        </div>

        <Link
          to={`/companies/${company.id}`}
          target="_blank"
          className="btn btn-primary rounded-pill px-4 fw-bold"
        >
          Xem trang công khai <BsBoxArrowUpRight className="ms-1" />
        </Link>
      </div>

      <div className="bg-white rounded-4 p-4 shadow-sm border">
        <h5 className="fw-bold mb-3">Thông tin chi tiết</h5>
        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <div className="p-3 rounded-3 bg-light h-100">
              <div className="small text-muted mb-1"><BsPeople className="text-primary me-1" /> Quy mô nhân sự</div>
              <div className="fw-bold">
                {company.min_employees
                  ? `${company.min_employees}${company.max_employees ? " - " + company.max_employees : "+"} nhân viên`
                  : "Chưa cập nhật"}
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="p-3 rounded-3 bg-light h-100">
              <div className="small text-muted mb-1"><BsGeoAlt className="text-primary me-1" /> Địa chỉ</div>
              <div className="fw-bold">{company.address || "Chưa cập nhật"}</div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="p-3 rounded-3 bg-light h-100">
              <div className="small text-muted mb-1"><BsGlobe className="text-primary me-1" /> Website</div>
              <div className="fw-bold text-truncate">
                {company.website ? (
                  <a href={company.website} target="_blank" rel="noreferrer">
                    {company.website}
                  </a>
                ) : (
                  "Chưa cập nhật"
                )}
              </div>
            </div>
          </div>
        </div>

        <h6 className="fw-bold mb-2">Giới thiệu về công ty</h6>
        <div className="p-3 rounded-3 border bg-light text-secondary" style={{ whiteSpace: "pre-line", lineHeight: "1.7" }}>
          {company.description || "Chưa có mô tả chi tiết về doanh nghiệp."}
        </div>
      </div>
    </div>
  );
}

export default CompanyProfile;

