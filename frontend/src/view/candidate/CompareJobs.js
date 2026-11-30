import { useContext, useEffect, useState } from "react";
import { BsColumnsGap, BsCurrencyDollar, BsBriefcase, BsGeoAlt, BsArrowRight } from "react-icons/bs";
import { Link } from "react-router-dom";
import jobApi from "../../api/job";
import { AppContext } from "../../App";

function CompareJobs() {
  const { setCurrentPage } = useContext(AppContext);
  const [jobsList, setJobsList] = useState([]);
  const [job1Id, setJob1Id] = useState("");
  const [job2Id, setJob2Id] = useState("");
  const [job1, setJob1] = useState(null);
  const [job2, setJob2] = useState(null);

  useEffect(() => {
    setCurrentPage("compare");
    window.scrollTo(0, 0);
    jobApi.getList({ page: 1 }).then((res) => {
      const data = res?.data || [];
      setJobsList(data);
      if (data.length >= 2) {
        setJob1Id(String(data[0].id));
        setJob2Id(String(data[1].id));
      } else if (data.length === 1) {
        setJob1Id(String(data[0].id));
      }
    });
  }, [setCurrentPage]);

  useEffect(() => {
    if (job1Id) {
      jobApi.getById(job1Id).then((res) => setJob1(res)).catch(() => setJob1(null));
    } else {
      setJob1(null);
    }
  }, [job1Id]);

  useEffect(() => {
    if (job2Id) {
      jobApi.getById(job2Id).then((res) => setJob2(res)).catch(() => setJob2(null));
    } else {
      setJob2(null);
    }
  }, [job2Id]);

  const renderSalary = (j) => {
    if (!j) return "—";
    return j.min_salary ? `${j.min_salary} - ${j.max_salary} triệu VND` : "Theo thỏa thuận";
  };

  return (
    <div className="pb-5">
      <div
        className="text-white py-5 px-3"
        style={{ background: "linear-gradient(135deg, #007399 0%, #0099cc 55%, #0d6efd 100%)" }}
      >
        <div className="container text-center">
          <span className="badge bg-white text-main px-3 py-2 rounded-pill fw-bold mb-2">
            <BsColumnsGap className="me-1" /> Công cụ hỗ trợ quyết định
          </span>
          <h2 className="fw-bold mb-2">So sánh việc làm trực tiếp</h2>
          <p className="opacity-75 mx-auto mb-0" style={{ maxWidth: "640px" }}>
            Đặt hai cơ hội nghề nghiệp cạnh nhau để dễ dàng so sánh mức lương, yêu cầu kinh nghiệm, kỹ năng và quyền lợi.
          </p>
        </div>
      </div>

      <div className="container mt-4">
        <div className="bg-white rounded-4 shadow-sm border p-4">
          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <label className="form-label fw-bold text-main">Chọn việc làm 1</label>
              <select
                className="form-select"
                value={job1Id}
                onChange={(e) => setJob1Id(e.target.value)}
              >
                <option value="">-- Chọn công việc thứ nhất --</option>
                {jobsList.map((j) => (
                  <option key={"j1_" + j.id} value={j.id}>
                    {j.jname} — {j.employer?.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold text-main">Chọn việc làm 2</label>
              <select
                className="form-select"
                value={job2Id}
                onChange={(e) => setJob2Id(e.target.value)}
              >
                <option value="">-- Chọn công việc thứ hai --</option>
                {jobsList.map((j) => (
                  <option key={"j2_" + j.id} value={j.id}>
                    {j.jname} — {j.employer?.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-bordered align-middle mb-0">
              <thead className="bg-mlight">
                <tr>
                  <th style={{ width: "22%" }}>Tiêu chí so sánh</th>
                  <th style={{ width: "39%" }} className="text-main">
                    {job1 ? job1.jname : "Chưa chọn việc làm 1"}
                  </th>
                  <th style={{ width: "39%" }} className="text-main">
                    {job2 ? job2.jname : "Chưa chọn việc làm 2"}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="fw-bold bg-light">Công ty tuyển dụng</td>
                  <td>{job1?.employer?.name || "—"}</td>
                  <td>{job2?.employer?.name || "—"}</td>
                </tr>
                <tr>
                  <td className="fw-bold bg-light">
                    <BsCurrencyDollar className="text-main me-1" /> Mức lương
                  </td>
                  <td className="fw-bold text-success">{renderSalary(job1)}</td>
                  <td className="fw-bold text-success">{renderSalary(job2)}</td>
                </tr>
                <tr>
                  <td className="fw-bold bg-light">
                    <BsBriefcase className="text-main me-1" /> Kinh nghiệm (YOE)
                  </td>
                  <td>{job1 ? (job1.yoe ? `${job1.yoe} năm` : "Không yêu cầu") : "—"}</td>
                  <td>{job2 ? (job2.yoe ? `${job2.yoe} năm` : "Không yêu cầu") : "—"}</td>
                </tr>
                <tr>
                  <td className="fw-bold bg-light">Cấp bậc &amp; Hình thức</td>
                  <td>
                    {job1 ? `${job1.jlevel?.name || "Nhân viên"} • ${job1.jtype?.name || "Toàn thời gian"}` : "—"}
                  </td>
                  <td>
                    {job2 ? `${job2.jlevel?.name || "Nhân viên"} • ${job2.jtype?.name || "Toàn thời gian"}` : "—"}
                  </td>
                </tr>
                <tr>
                  <td className="fw-bold bg-light">
                    <BsGeoAlt className="text-main me-1" /> Địa điểm
                  </td>
                  <td>{job1?.location || "—"}</td>
                  <td>{job2?.location || "—"}</td>
                </tr>
                <tr>
                  <td className="fw-bold bg-light">Kỹ năng yêu cầu</td>
                  <td>
                    {job1?.skills?.length > 0 ? (
                      <div className="d-flex flex-wrap gap-1">
                        {job1.skills.map((s) => (
                          <span key={"c1_" + s.id} className="badge bg-main text-white">
                            {s.name}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-muted small">Không liệt kê cụ thể</span>
                    )}
                  </td>
                  <td>
                    {job2?.skills?.length > 0 ? (
                      <div className="d-flex flex-wrap gap-1">
                        {job2.skills.map((s) => (
                          <span key={"c2_" + s.id} className="badge bg-main text-white">
                            {s.name}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-muted small">Không liệt kê cụ thể</span>
                    )}
                  </td>
                </tr>
                <tr>
                  <td className="fw-bold bg-light">Hành động</td>
                  <td>
                    {job1 && (
                      <Link to={`/jobs/${job1.id}`} className="btn btn-sm bg-main text-white rounded-pill px-3">
                        Xem chi tiết &amp; Ứng tuyển <BsArrowRight />
                      </Link>
                    )}
                  </td>
                  <td>
                    {job2 && (
                      <Link to={`/jobs/${job2.id}`} className="btn btn-sm bg-main text-white rounded-pill px-3">
                        Xem chi tiết &amp; Ứng tuyển <BsArrowRight />
                      </Link>
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CompareJobs;

