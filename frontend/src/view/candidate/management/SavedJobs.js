import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BsTrash3,
  BsGeoAlt,
  BsClock,
  BsSendFill,
  BsCompass,
  BsCheckCircleFill,
  BsLightningChargeFill,
  BsHeart,
  BsRobot,
} from "react-icons/bs";
import { useSelector } from "react-redux";
import SavedJobPopup from "./SavedJobPopup";
import candidateApi from "../../../api/candidate";
import jobApi from "../../../api/job";
import { AppContext } from "../../../App";

const user_icon = process.env.PUBLIC_URL + "/image/user_icon.png";

function SavedJobs() {
  const { setCurrentPage } = useContext(AppContext);
  const [jobs, setJobs] = useState([]);
  const [jobLocations, setJobLocations] = useState([]);
  const [suggestedJobs, setSuggestedJobs] = useState([]);
  const [curJob, setCurJob] = useState({});
  const user = useSelector((state) => state.candAuth.current);
  const isAuth = useSelector((state) => state.candAuth.isAuth);

  const getSavedJobs = async () => {
    try {
      const res = await candidateApi.getSavedJobs(user.id);
      const list = Array.isArray(res) ? res : [];
      const jobLocs = list.map((j) =>
        (j.locations || []).map((l) => l.name).join(", ")
      );
      setJobs(list);
      setJobLocations(jobLocs);
    } catch (e) {
      setJobs([]);
    }
  };

  useEffect(() => {
    setCurrentPage("/viec-lam-da-luu");
    if (isAuth && user?.id) getSavedJobs();
    jobApi
      .getHotList()
      .then((res) => setSuggestedJobs((res?.data || []).slice(0, 4)))
      .catch(() => setSuggestedJobs([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuth, user]);

  return (
    <div className="d-grid gap-4">
      {/* Khối chính: Danh sách việc làm đã lưu */}
      <div className="bg-white rounded-4 shadow-sm border p-4">
        <div className="mb-3">
          <h4 className="fw-bold text-dark mb-1">
            Danh sách <span className="text-main">{jobs.length}</span> việc làm đã lưu
          </h4>
          <p className="text-secondary small mb-0">
            Quản lý các cơ hội bạn muốn quay lại hoặc ứng tuyển sau.
          </p>
        </div>

        {jobs.length > 0 ? (
          <div className="d-grid gap-3 mt-3">
            {jobs.map((item, idx) => (
              <div
                key={"saveJob_" + item.id}
                className="border rounded-4 p-3 hover-border-main bg-white"
              >
                <div className="d-flex flex-column flex-sm-row gap-3 align-items-sm-center">
                  <Link
                    to={`/cong-ty/${item.employer?.id}`}
                    className="border rounded-3 p-1 bg-light d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: "68px", height: "68px" }}
                  >
                    <img
                      src={item.employer?.logo || user_icon}
                      alt={item.jname}
                      style={{ maxWidth: "56px", maxHeight: "56px", objectFit: "contain" }}
                    />
                  </Link>

                  <div className="flex-grow-1 overflow-hidden">
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                      <Link
                        to={`/jobs/${item.id}`}
                        className="fw-bold text-dark text-decoration-none hover-text-main fs-6"
                      >
                        {item.jname}
                      </Link>
                      {Number(item.is_active) === 1 ? (
                        <span className="badge bg-success bg-opacity-10 text-success rounded-pill">
                          Đang tuyển
                        </span>
                      ) : (
                        <span className="badge bg-secondary bg-opacity-10 text-secondary rounded-pill">
                          Đã đóng
                        </span>
                      )}
                    </div>

                    <div className="small text-muted text-uppercase mb-2" style={{ fontSize: "12px" }}>
                      {item.employer?.name}
                    </div>

                    <div className="d-flex flex-wrap gap-2 small">
                      <span className="badge bg-mlight text-main">
                        {item.min_salary
                          ? `${item.min_salary} - ${item.max_salary} triệu VND`
                          : "Thỏa thuận"}
                      </span>
                      <span className="badge bg-light text-dark border d-inline-flex align-items-center gap-1">
                        <BsGeoAlt className="text-main" /> {jobLocations[idx] || "Toàn quốc"}
                      </span>
                      {item.deadline && (
                        <span className="badge bg-light text-secondary border d-inline-flex align-items-center gap-1">
                          <BsClock /> Hạn nộp: {item.deadline}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="d-flex align-items-center gap-2 flex-shrink-0">
                    {Number(item.is_active) === 1 ? (
                      <Link
                        to={`/jobs/${item.id}`}
                        className="btn btn-sm bg-main text-white fw-bold rounded-pill px-3 border-0 d-inline-flex align-items-center gap-1"
                      >
                        <BsSendFill /> Ứng tuyển
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sm btn-secondary rounded-pill px-3 disabled"
                      >
                        Đã đóng
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-sm btn-light border text-danger rounded-circle p-2"
                      data-bs-toggle="modal"
                      data-bs-target="#jobDeletingModal"
                      onClick={() => setCurJob(item)}
                      title="Bỏ lưu việc làm"
                    >
                      <BsTrash3 />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Khung Empty State giống ảnh ProCV */
          <div className="border rounded-4 py-5 px-3 text-center mt-3 bg-white">
            <div
              className="mx-auto mb-3 rounded-circle bg-mlight text-main d-flex align-items-center justify-content-center"
              style={{ width: "86px", height: "86px", fontSize: "42px" }}
            >
              <BsRobot />
            </div>
            <h6 className="fw-bold text-dark mb-1">Bạn chưa lưu việc làm nào</h6>
            <p className="text-secondary small mx-auto mb-3" style={{ maxWidth: "400px" }}>
              Lưu những tin bạn quan tâm để xem lại nhanh và nhận gợi ý sát hơn với nhu cầu.
            </p>
            <Link
              to="/viec-lam"
              className="btn bg-main text-white fw-bold rounded-pill px-4 py-2 border-0 d-inline-flex align-items-center gap-2"
            >
              <BsCompass /> Khám phá việc làm
            </Link>
          </div>
        )}
      </div>

      {/* Khối bên dưới: Việc làm bạn có thể quan tâm (giống ảnh ProCV) */}
      <div className="bg-white rounded-4 shadow-sm border p-4">
        <div className="mb-3">
          <h5 className="fw-bold text-dark mb-1">Việc làm bạn có thể quan tâm</h5>
          <p className="text-secondary small mb-0">
            Các tin tuyển dụng mới đang mở. Gợi ý sẽ sát hơn sau khi bạn lưu việc làm quan tâm.
          </p>
        </div>

        <div className="d-grid gap-3">
          {suggestedJobs.map((job) => (
            <div key={"sug_" + job.id} className="border rounded-4 p-3 hover-border-main">
              <div className="d-flex gap-3">
                <Link
                  to={`/cong-ty/${job.employer?.id}`}
                  className="border rounded-3 p-1 bg-light d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{ width: "64px", height: "64px" }}
                >
                  <img
                    src={job.employer?.logo || user_icon}
                    alt={job.jname}
                    style={{ maxWidth: "54px", maxHeight: "54px", objectFit: "contain" }}
                  />
                </Link>

                <div className="flex-grow-1 overflow-hidden">
                  <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
                    <div>
                      <Link
                        to={`/jobs/${job.id}`}
                        className="fw-bold text-dark text-decoration-none hover-text-main d-inline-flex align-items-center gap-1"
                      >
                        <span>{job.jname}</span>
                        <BsCheckCircleFill className="text-success" style={{ fontSize: "13px" }} />
                      </Link>
                      {Number(job.is_hot) === 1 && (
                        <div className="mt-1">
                          <span className="badge bg-mlight text-main" style={{ fontSize: "11px" }}>
                            <BsLightningChargeFill className="text-warning me-1" /> Phản hồi nhanh
                          </span>
                        </div>
                      )}
                      <div className="small text-muted text-uppercase mt-1" style={{ fontSize: "11.5px" }}>
                        {job.employer?.name}
                      </div>
                    </div>

                    <div className="text-end flex-shrink-0">
                      <div className="fw-bold text-main small">
                        {job.min_salary ? `${job.min_salary} - ${job.max_salary} triệu` : "Thỏa thuận"}
                      </div>
                    </div>
                  </div>

                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-2">
                    <div className="d-flex flex-wrap gap-2">
                      <span className="badge bg-light text-dark border fw-normal">
                        {job.locations?.[0]?.name || "Toàn quốc"}
                      </span>
                      <span className="badge bg-light text-dark border fw-normal">
                        {job.yoe ? `${job.yoe} năm` : "Không yêu cầu KN"}
                      </span>
                    </div>
                    <Link to={`/jobs/${job.id}`} className="btn btn-sm btn-light border text-danger rounded-circle">
                      <BsHeart />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <SavedJobPopup job_id={curJob.id} />
    </div>
  );
}

export default SavedJobs;
