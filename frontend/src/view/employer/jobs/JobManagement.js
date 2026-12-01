import { BsEye, BsBriefcaseFill, BsCheckCircleFill, BsEyeSlashFill, BsStars } from "react-icons/bs";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./style.css";
import { useForm } from "react-hook-form";
import { AiOutlinePlus } from "react-icons/ai";
import JobDetail from "./JobDetail";
import JobCreating from "./JobCreating";
import { useSelector } from "react-redux";
import jtypeApi from "../../../api/jtype";
import jlevelApi from "../../../api/jlevel";
import industryApi from "../../../api/industry";
import locationApi from "../../../api/location";
import employerApi from "../../../api/employer";

/* ===================== CSS (đặt thẳng trong file) ===================== */
/* Màu chủ đạo: #0d6efd (xanh btn-primary) - đậm hơn: #0a58ca - nền nhạt: #e7f1ff */
const css = `
.jm-wrap{max-width:1240px;margin:0 auto;display:grid;gap:20px}
.jm-top{display:grid;grid-template-columns:1fr 1fr;border-radius:20px;overflow:hidden;box-shadow:0 4px 20px rgba(33,47,63,.08);background:#fff}
.jm-left{background:linear-gradient(160deg,#0d6efd 0%,#0a58ca 100%);padding:28px;color:#fff;display:flex;flex-direction:column;gap:16px}
.jm-left-head{display:flex;align-items:center;gap:14px}
.jm-left-icon{width:54px;height:54px;border-radius:14px;background:#fff;color:#0d6efd;display:grid;place-items:center;font-size:24px;flex-shrink:0}
.jm-left-head small{display:block;font-size:13px;opacity:.9}
.jm-left-head strong{font-size:22px;line-height:1.2}
.jm-left-title{font-size:17px;font-weight:700;margin:6px 0 0;line-height:1.5}
.jm-stat{background:#fff;color:#212529;border-radius:14px;padding:16px 18px;display:flex;align-items:center;gap:16px}
.jm-stat-ico{width:46px;height:46px;border-radius:12px;display:grid;place-items:center;font-size:21px;flex-shrink:0}
.jm-stat-ico.g{background:#e7f1ff;color:#0d6efd}
.jm-stat-ico.o{background:#fff4e5;color:#f59f00}
.jm-stat-ico.b{background:#e7f1ff;color:#0d6efd}
.jm-stat b{color:#0d6efd;font-size:20px}
.jm-stat span{font-size:14px}
.jm-right{padding:28px 32px;display:flex;flex-direction:column;gap:14px}
.jm-right h3{font-size:22px;font-weight:700;margin:0;color:#212529}
.jm-right h3 em{font-style:normal;color:#0d6efd}
.jm-right p{margin:0;color:#495057;font-size:14px;line-height:1.6}
.jm-progress-row{display:flex;justify-content:space-between;font-size:14px;font-weight:600;color:#212529;margin-top:4px}
.jm-progress-row span:last-child{color:#0d6efd}
.jm-bar{height:6px;border-radius:6px;background:#e9ecef;overflow:hidden}
.jm-bar>div{height:100%;background:#0d6efd;border-radius:6px;transition:width .3s}

.jm-search{display:flex;gap:10px;margin-top:4px}
.jm-search input{flex:1;border:1px solid #dee2e6;border-radius:8px;background:#fff;padding:8px 14px;font-size:14px;outline:none}
.jm-search input:focus{border-color:#86b7fe;box-shadow:0 0 0 3px rgba(13,110,253,.15)}
.jm-search button{border:0;background:#0d6efd;color:#fff;border-radius:8px;padding:8px 22px;font-size:14px;font-weight:600;transition:background .15s}
.jm-search button:hover{background:#0b5ed7}

.jm-btn-create{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;background:#0d6efd;color:#fff;border:0;border-radius:8px;padding:9px 20px;font-size:14px;font-weight:600;transition:background .15s}
.jm-btn-create:hover{background:#0b5ed7}

.jm-list{background:#fff;border-radius:20px;box-shadow:0 4px 20px rgba(33,47,63,.08);padding:8px 28px 20px}
.jm-list-head,.jm-row{display:grid;grid-template-columns:2.4fr 1.2fr 1.2fr 1.2fr 1.1fr 90px 56px;align-items:center;gap:12px}
.jm-list-head{padding:18px 0 12px;font-size:13px;font-weight:700;color:#6c757d;border-bottom:3px solid #f1f3f5}
.jm-row{padding:16px 0;border-bottom:1px solid #eef1f5;font-size:14px;color:#495057}
.jm-row:last-child{border-bottom:0}
.jm-name{font-weight:600;color:#212529;display:flex;align-items:center;gap:12px}
.jm-dot{width:20px;height:20px;border-radius:50%;border:2px solid #ced4da;flex-shrink:0;display:grid;place-items:center;font-size:12px;color:transparent}
.jm-dot.on{background:#0d6efd;border-color:#0d6efd;color:#fff}
.jm-badge{display:inline-block;background:#e7f1ff;color:#0d6efd;border-radius:14px;padding:3px 12px;font-size:13px;font-weight:600}
.jm-switch{width:38px;height:20px;cursor:pointer;accent-color:#0d6efd}
.jm-arrow{width:34px;height:34px;border-radius:50%;border:0;background:#e7f1ff;color:#0d6efd;display:grid;place-items:center;transition:all .15s}
.jm-arrow:hover{background:#0d6efd;color:#fff}
.jm-empty{text-align:center;padding:36px 0;color:#6c757d}
@media(max-width:991px){
  .jm-top{grid-template-columns:1fr}
  .jm-list{overflow-x:auto}
  .jm-list-head,.jm-row{min-width:760px}
}
`;

function JobManagement() {
  const nav = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [curJob, setCurJob] = useState({ industries: [], locations: [] });
  const [jtypes, setJtypes] = useState([]);
  const [jlevels, setJlevels] = useState([]);
  const [industries, setIndustries] = useState([]);
  const [locations, setLocations] = useState([]);
  const { register, handleSubmit } = useForm();
  const company = useSelector((state) => state.employerAuth.current.employer);
  const isAuth = useSelector((state) => state.employerAuth.isAuth);

  const getAllJtypes = async () => {
    const res = await jtypeApi.getAll();
    setJtypes(res.inf);
  };

  const getAllJlevels = async () => {
    const res = await jlevelApi.getAll();
    setJlevels(res.inf);
  };
  const getAllIndustries = async () => {
    const res = await industryApi.getAll();
    setIndustries(res.inf);
  };
  const getAllLocations = async () => {
    const res = await locationApi.getAll();
    setLocations(res);
  };

  const getJobList = async (data) => {
    let searchKey = "";
    if (data) searchKey = data.searchKey;
    const res = await employerApi.getJobList(company.id, searchKey);
    setJobs(res);
  };
  const handleClickActBtn = (job_inf) => {
    setCurJob(job_inf);
  };
  const handleClickSwitchBtn = async ({ job_id, status, index }) => {
    let temp_jobs = [...jobs];
    const data = { status: status };
    await employerApi.changeJobStatus(job_id, data);
    alert("Cập nhật thành công!");
    temp_jobs[index] = { ...temp_jobs[index], is_active: status };
    setJobs(temp_jobs);
  };

  useEffect(() => {
    getAllJtypes();
    getAllJlevels();
    getAllIndustries();
    getAllLocations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isAuth) getJobList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuth]);

  const total = jobs.length;
  const active = jobs.filter((j) => j.is_active === 1).length;
  const inactive = total - active;
  const percent = total ? Math.round((active / total) * 100) : 0;

  return (
    <div className="jm-wrap">
      <style>{css}</style>

      {/* ===== KHỐI TRÊN: bên trái xanh + bên phải trắng ===== */}
      <div className="jm-top">
        <div className="jm-left">
          <div className="jm-left-head">
            <div className="jm-left-icon"><BsBriefcaseFill /></div>
            <div>
              <small>Tổng quan tin tuyển dụng của bạn</small>
              <strong>Quản lý việc làm</strong>
            </div>
          </div>
          <p className="jm-left-title">
            Theo dõi tin đăng và trạng thái hoạt động
            <br />
            Hiệu quả vượt trội - Đáp ứng nhanh chóng
          </p>

          <div className="jm-stat">
            <div className="jm-stat-ico b"><BsBriefcaseFill /></div>
            <span><b>{total}</b> tin tuyển dụng đã đăng</span>
          </div>
          <div className="jm-stat">
            <div className="jm-stat-ico g"><BsCheckCircleFill /></div>
            <span><b>{active}</b> tin đang hiển thị với ứng viên</span>
          </div>
          <div className="jm-stat">
            <div className="jm-stat-ico o"><BsEyeSlashFill /></div>
            <span><b>{inactive}</b> tin đang tạm ẩn</span>
          </div>
        </div>

        <div className="jm-right">
          <h3>
            Xin chào, <em>{company ? company.name : "Nhà tuyển dụng"}</em>
          </h3>
          <p>Quản lý danh sách tin tuyển dụng, bật hoặc tắt hiển thị và xem chi tiết từng việc làm.</p>

          <div className="jm-progress-row">
            <span>Tin đang hiển thị</span>
            <span>{percent}%</span>
          </div>
          <div className="jm-bar"><div style={{ width: percent + "%" }} /></div>

          <form className="jm-search" onSubmit={handleSubmit(getJobList)}>
            <input
              type="text"
              placeholder="Nhập tên, hình thức, cấp bậc việc làm..."
              {...register("searchKey")}
            />
            <button type="submit">Tìm kiếm</button>
          </form>

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="jm-btn-create"
              style={{ background: "#0099cc" }}
              onClick={() => nav("/employer/app/tin-tuyen-dung/tao-moi?mode=ai_brief")}
            >
              <BsStars className="fs-5 text-warning" />
              Tạo nhanh bằng AI Brief
            </button>
            <button
              type="button"
              className="jm-btn-create"
              onClick={() => nav("/employer/app/tin-tuyen-dung/tao-moi?mode=manual")}
            >
              <AiOutlinePlus className="fs-5" />
              Tạo mới thủ công
            </button>
          </div>
        </div>
      </div>

      {/* ===== DANH SÁCH VIỆC LÀM dạng dòng ===== */}
      <div className="jm-list">
        <div className="jm-list-head">
          <span>Tên việc làm</span>
          <span>Hình thức</span>
          <span>Cấp bậc</span>
          <span>Thời gian đăng</span>
          <span>Thời hạn</span>
          <span>Trạng thái</span>
          <span></span>
        </div>

        {jobs.map((item, index) => (
          <div className="jm-row" key={"job" + item.id}>
            <div className="jm-name">
              <span className={"jm-dot" + (item.is_active === 1 ? " on" : "")}>✓</span>
              {item.jname}
            </div>
            <div><span className="jm-badge">{item.jtype_name}</span></div>
            <div>{item.jlevel_name}</div>
            <div>{item.postTime}</div>
            <div>{item.deadline}</div>
            <div>
              <input
                type="checkbox"
                className="form-check-input jm-switch shadow-none"
                name="status[]"
                checked={item.is_active === 1}
                onChange={() =>
                  handleClickSwitchBtn({
                    job_id: item.id,
                    status: 1 - item.is_active,
                    index: index,
                  })
                }
              />
            </div>
            <div>
              <button
                type="button"
                className="jm-arrow"
                data-bs-toggle="modal"
                data-bs-target="#jobDetail"
                onClick={() => handleClickActBtn(item)}
                title="Xem chi tiết"
              >
                <BsEye />
              </button>
            </div>
          </div>
        ))}

        {jobs.length === 0 && <div className="jm-empty">Không tìm thấy bản ghi việc làm nào</div>}
      </div>

      {/* ===== MODAL ===== */}
      <JobDetail
        inf={curJob}
        jtypes={jtypes}
        jlevels={jlevels}
        industries={industries}
        locations={locations}
      />
      <JobCreating
        jtypes={jtypes}
        jlevels={jlevels}
        industries={industries}
        locations={locations}
      />
    </div>
  );
}

export default JobManagement;