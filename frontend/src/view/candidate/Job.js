import "./job.css";
import { useContext, useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { AiFillHeart, AiOutlineHeart, AiOutlinePlus } from "react-icons/ai";
import {
  BsFillBriefcaseFill,
  BsFillGeoAltFill,
  BsFillPeopleFill,
  BsFillPersonFill,
  BsUpload,
  BsMortarboard,
  BsBriefcase,
  BsStars,
  BsCheckCircleFill,
  BsExclamationCircle,
  BsLightningChargeFill,
  BsClock,
  BsFiles,
  BsSendFill,
  BsBoxArrowUpRight,
  BsFileEarmarkText,
  BsGift,
} from "react-icons/bs";
import { MdOutlineAttachMoney } from "react-icons/md";
import { IoMdPeople } from "react-icons/io";
import { useSelector } from "react-redux";
import dayjs from "dayjs";
import jobApi from "../../api/job";
import candidateApi from "../../api/candidate";
import skillApi from "../../api/skill";
import { AppContext } from "../../App";

const user_icon = process.env.PUBLIC_URL + "/image/user_icon.png";

const jdCss = `
.jd-card{
  background:#fff;
  border:1px solid #e6edf5;
  border-radius:16px;
  padding:24px;
  box-shadow:0 2px 12px rgba(33,47,63,.04);
}
.jd-stat-pill{
  display:flex;
  align-items:center;
  gap:12px;
}
.jd-stat-ico{
  width:44px;height:44px;border-radius:50%;
  background:linear-gradient(135deg,#007399,#0099cc);
  color:#fff;display:grid;place-items:center;font-size:20px;flex-shrink:0;
}
.jd-sec-title{
  font-size:18px;
  font-weight:700;
  color:#1e293b;
  border-left:5px solid #0099cc;
  padding-left:12px;
  margin-bottom:16px;
}
.jd-sub-title{
  font-size:15px;
  font-weight:700;
  color:#0f172a;
  margin-bottom:8px;
}
.jd-rel-card{
  border:1px solid #e6edf5;
  border-radius:12px;
  padding:14px;
  transition:border-color .15s,box-shadow .15s;
}
.jd-rel-card:hover{
  border-color:#0099cc;
  box-shadow:0 6px 16px rgba(0,153,204,.1);
}
`;

function Job() {
  const { id } = useParams();
  const nav = useNavigate();
  const { setCurrentPage } = useContext(AppContext);

  const [job, setJob] = useState({
    employer: {},
    jtype: {},
    jlevel: {},
    industries: [],
    skills: [],
  });
  const [relatedJobs, setRelatedJobs] = useState([]);
  const user = useSelector((state) => state.candAuth.current);
  const isAuth = useSelector((state) => state.candAuth.isAuth);
  const [isApplied, setIsApplied] = useState(false);
  const [isUpload, setIsUpload] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [file, setFile] = useState();
  const [industries, setIndustries] = useState([]);
  const [candSkills, setCandSkills] = useState([]);

  const cleanHeading = (text, regex) => text.replace(regex, "").trim();

  const toBulletList = (text) => {
    if (!text) return [];
    return text
      .split(/\r?\n/)
      .map((line) => line.replace(/^[\s\-•+*]+/, "").trim())
      .filter((line) => line.length > 0);
  };

  const parseJobDescription = (fullText) => {
    if (!fullText) {
      return { desc: [], requirement: [], benefit: [] };
    }

    let desc = fullText;
    let requirement = "";
    let benefit = "";

    const reqIndex = fullText.search(/(YÊU CẦU CÔNG VIỆC|Yêu cầu công việc|Yêu cầu ứng viên|YÊU CẦU:?)/i);
    const benIndex = fullText.search(/(QUYỀN LỢI ĐƯỢC HƯỞNG:?|QUYỀN LỢI:|Quyền lợi:|QUYỀN LỢI|Quyền lợi)/i);

    if (reqIndex !== -1) {
      desc = fullText.substring(0, reqIndex).trim();
      const reqAndBen = fullText.substring(reqIndex);

      if (benIndex !== -1 && benIndex > reqIndex) {
        const relativeBenIndex = benIndex - reqIndex;
        requirement = reqAndBen.substring(0, relativeBenIndex).trim();
        benefit = reqAndBen.substring(relativeBenIndex).trim();
      } else {
        requirement = reqAndBen.trim();
      }
    } else if (benIndex !== -1) {
      desc = fullText.substring(0, benIndex).trim();
      benefit = fullText.substring(benIndex).trim();
    }

    desc = cleanHeading(desc, /^(MÔ TẢ CÔNG VIỆC:?|Mô tả công việc:?|MÔ TẢ:?)/i);
    requirement = cleanHeading(
      requirement,
      /^(YÊU CẦU CÔNG VIỆC:?|Yêu cầu công việc:?|Yêu cầu ứng viên:?|YÊU CẦU:?)/i
    );
    benefit = cleanHeading(
      benefit,
      /^(QUYỀN LỢI ĐƯỢC HƯỞNG:?|QUYỀN LỢI:?|Quyền lợi:?)/i
    );

    const descItems = toBulletList(desc);
    const reqItems = toBulletList(requirement || job.requirement || "");
    const benItems = toBulletList(benefit || job.benefit || "");

    return {
      desc: descItems.length > 0 ? descItems : ["Chưa cập nhật mô tả chi tiết."],
      requirement:
        reqItems.length > 0
          ? reqItems
          : [
              "Có tinh thần trách nhiệm, chủ động trong công việc.",
              "Đáp ứng các kỹ năng chuyên môn và kinh nghiệm đã nêu.",
            ],
      benefit:
        benItems.length > 0
          ? benItems
          : [
              "Mức lương cạnh tranh tương xứng với năng lực.",
              "Thưởng hiệu suất công việc (KPI) và đầy đủ chế độ BHXH theo quy định.",
            ],
    };
  };

  const parsedData = parseJobDescription(job.description);

  const getJobInf = async () => {
    try {
      const res = await jobApi.getById(id);
      setJob(res);
      setIndustries(res.industries || []);

      const indId = res.industries?.[0]?.id;
      const listRes = await jobApi.getList({
        page: 1,
        ...(indId ? { industry_id: [indId] } : {}),
      });
      const jobsList = listRes?.data || [];
      setRelatedJobs(jobsList.filter((item) => item.id !== parseInt(id, 10)).slice(0, 4));
    } catch (error) {
      console.error("Lỗi khi tải chi tiết việc làm:", error);
    }
  };

  const checkApplying = async () => {
    try {
      const res = await jobApi.checkApplying(id);
      setIsApplied(res.value);
    } catch (e) {}
  };

  const handleApply = async () => {
    if (!file) {
      alert("Vui lòng chọn hoặc tải lên hồ sơ/CV của bạn!");
      return;
    }
    const formData = new FormData();
    formData.append("cv", file);
    formData.append("fname", file.name);

    try {
      await jobApi.apply(id, formData);
      alert("Ứng tuyển thành công!");
      window.location.reload();
    } catch (error) {
      console.error("Lỗi ứng tuyển:", error);
      alert("Ứng tuyển thất bại. Vui lòng thử lại!");
    }
  };

  const checkJobSaved = async () => {
    try {
      const res = await candidateApi.checkJobSaved(id);
      setIsSaved(res.value);
    } catch (e) {}
  };

  const handleClickSaveBtn = async (status) => {
    if (!isAuth) {
      alert("Vui lòng đăng nhập để lưu việc làm!");
      return;
    }
    await candidateApi.processJobSaving(id, { status });
    setIsSaved(!isSaved);
  };

  useEffect(() => {
    setCurrentPage("jobs");
    getJobInf();
    window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (isAuth) {
      checkApplying();
      checkJobSaved();
      skillApi
        .getByCurrentCandidateProfile()
        .then((res) => setCandSkills(Array.isArray(res) ? res : res?.inf || []))
        .catch(() => setCandSkills([]));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuth]);

  // Tính toán độ khớp kỹ năng (AI Match)
  const jobSkills = job.skills || [];
  const candSkillNames = candSkills.map((s) => (s.name || "").toLowerCase().trim());
  const matchedSkills = jobSkills.filter((js) => {
    const jn = (js.name || "").toLowerCase().trim();
    return candSkillNames.some((cs) => cs === jn || cs.includes(jn) || jn.includes(cs));
  });
  const missingSkills = jobSkills.filter((js) => !matchedSkills.includes(js));
  const skillMatchPercent =
    jobSkills.length > 0 ? Math.round((matchedSkills.length / jobSkills.length) * 100) : 100;

  return (
    <div style={{ backgroundColor: "#f4f7fa" }} className="pb-5">
      <style>{jdCss}</style>

      {/* Breadcrumb */}
      <div className="bg-white border-bottom py-2">
        <div className="container small text-muted">
          <Link to="/" className="text-main text-decoration-none">Trang chủ</Link>
          <span className="mx-2">&gt;</span>
          <Link to="/jobs" className="text-main text-decoration-none">Việc làm</Link>
          {industries[0] && (
            <>
              <span className="mx-2">&gt;</span>
              <Link to={`/jobs?industry_id=${industries[0].id}`} className="text-main text-decoration-none">
                {industries[0].name}
              </Link>
            </>
          )}
          <span className="mx-2">&gt;</span>
          <span className="text-dark fw-500">{job.jname}</span>
        </div>
      </div>

      <div className="container mt-4">
        <div className="row g-4">
          {/* ================= CỘT TRÁI (NỘI DUNG CHÍNH) ================= */}
          <div className="col-lg-8 d-grid gap-4">
            {/* Card 1: Header Công việc */}
            <div className="jd-card">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                {Number(job.is_hot) === 1 && (
                  <span className="badge bg-mlight text-main px-2 py-1 rounded-pill">
                    <BsLightningChargeFill className="text-warning me-1" /> Phản hồi nhanh
                  </span>
                )}
                <span className="badge bg-success bg-opacity-10 text-success px-2 py-1 rounded-pill">
                  <BsCheckCircleFill className="me-1" /> Tin đã xác thực
                </span>
              </div>

              <h3 className="fw-bold text-dark mb-1">{job.jname}</h3>
              <div className="text-secondary fw-500 mb-4">{job.employer?.name}</div>

              {/* 3 Stat Pills ngang (Mức lương, Địa điểm, Kinh nghiệm) */}
              <div className="row g-3 mb-4">
                <div className="col-sm-4">
                  <div className="jd-stat-pill">
                    <div className="jd-stat-ico">
                      <MdOutlineAttachMoney />
                    </div>
                    <div>
                      <div className="text-muted small">Mức lương</div>
                      <div className="fw-bold text-dark">
                        {job.min_salary ? `${job.min_salary} - ${job.max_salary} triệu` : "Thỏa thuận"}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-sm-4">
                  <div className="jd-stat-pill">
                    <div className="jd-stat-ico">
                      <BsFillGeoAltFill />
                    </div>
                    <div>
                      <div className="text-muted small">Địa điểm</div>
                      <div className="fw-bold text-dark">{job.location || "Toàn quốc"}</div>
                    </div>
                  </div>
                </div>

                <div className="col-sm-4">
                  <div className="jd-stat-pill">
                    <div className="jd-stat-ico">
                      <BsFillBriefcaseFill />
                    </div>
                    <div>
                      <div className="text-muted small">Kinh nghiệm</div>
                      <div className="fw-bold text-dark">
                        {job.yoe ? `${job.yoe} năm` : "Không yêu cầu"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hạn nộp & Ngày đăng */}
              <div className="d-flex flex-wrap gap-3 small text-secondary bg-light rounded-3 px-3 py-2 mb-4">
                <span className="d-flex align-items-center gap-1">
                  <BsClock className="text-main" />
                  Hạn nộp hồ sơ: <b>{job.expire_at ? dayjs(job.expire_at).format("DD/MM/YYYY") : "Đang cập nhật"}</b>
                </span>
                {job.postDate && (
                  <span>• Ngày đăng: <b>{job.postDate}</b></span>
                )}
              </div>

              {/* Nút hành động */}
              <div className="d-flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn bg-main text-white fw-bold px-4 py-2 rounded-3 flex-grow-1 border-0 d-flex align-items-center justify-content-center gap-2"
                  data-bs-toggle={isAuth ? "modal" : ""}
                  data-bs-target={isAuth ? "#applying_dialog" : ""}
                  disabled={isApplied === true}
                  onClick={() => !isAuth && alert("Vui lòng đăng nhập tài khoản ứng viên để ứng tuyển!")}
                >
                  <BsSendFill />
                  {isApplied === true ? "Đã ứng tuyển vị trí này" : "Ứng tuyển ngay"}
                </button>

                <button
                  type="button"
                  className="btn btn-outline-primary px-4 py-2 rounded-3 fw-bold d-flex align-items-center gap-1"
                  style={{ borderColor: "#0099cc", color: "#0099cc" }}
                  onClick={() => handleClickSaveBtn(!isSaved)}
                >
                  {isSaved ? <AiFillHeart className="text-danger fs-5" /> : <AiOutlineHeart className="fs-5" />}
                  {isSaved ? "Đã lưu" : "Lưu tin"}
                </button>

                <button
                  type="button"
                  className="btn btn-light border px-3 py-2 rounded-3 fw-500 d-flex align-items-center gap-1"
                  onClick={() => nav("/so-sanh-viec-lam")}
                  title="So sánh với việc làm khác"
                >
                  <BsFiles /> So sánh
                </button>
              </div>
            </div>

            {/* Card 2: Chi tiết tin tuyển dụng — Tách rõ từng mục nhỏ */}
            <div className="jd-card d-grid gap-3">
              <div className="jd-sec-title mb-1">Chi tiết tin tuyển dụng</div>

              {/* Mục 1: Mô tả công việc */}
              <div className="p-3 p-md-4 rounded-4 border bg-white" style={{ borderLeft: "4px solid #0099cc" }}>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <span className="rounded-circle bg-mlight text-main d-grid place-items-center p-2">
                    <BsFileEarmarkText />
                  </span>
                  <h6 className="fw-bold mb-0 text-dark">1. Mô tả công việc</h6>
                </div>
                <ul className="list-unstyled mb-0 d-grid gap-2 text-secondary" style={{ lineHeight: "1.65" }}>
                  {parsedData.desc.map((line, i) => (
                    <li key={"d_" + i} className="d-flex align-items-start gap-2">
                      <span
                        className="rounded-circle bg-main flex-shrink-0"
                        style={{ width: "7px", height: "7px", marginTop: "9px" }}
                      />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Mục 2: Yêu cầu ứng viên (kèm Kỹ năng chuyên môn) */}
              <div className="p-3 p-md-4 rounded-4 border bg-white" style={{ borderLeft: "4px solid #0d6efd" }}>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <span className="rounded-circle bg-primary bg-opacity-10 text-primary d-grid place-items-center p-2">
                    <BsCheckCircleFill />
                  </span>
                  <h6 className="fw-bold mb-0 text-dark">2. Yêu cầu ứng viên</h6>
                </div>

                {jobSkills.length > 0 && (
                  <div className="p-3 rounded-3 bg-mlight mb-3">
                    <div className="fw-bold text-main small mb-2">
                      🎯 Kỹ năng chuyên môn yêu cầu ({jobSkills.length} kỹ năng):
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                      {jobSkills.map((s) => (
                        <span
                          key={"req_sk_" + s.id}
                          className="badge bg-main text-white px-3 py-2 rounded-pill"
                          style={{ fontSize: "13px" }}
                        >
                          {s.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <ul className="list-unstyled mb-0 d-grid gap-2 text-secondary" style={{ lineHeight: "1.65" }}>
                  {parsedData.requirement.map((line, i) => (
                    <li key={"r_" + i} className="d-flex align-items-start gap-2">
                      <BsCheckCircleFill className="text-primary flex-shrink-0 mt-1" style={{ fontSize: "14px" }} />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Mục 3: Quyền lợi được hưởng */}
              <div className="p-3 p-md-4 rounded-4 border bg-white" style={{ borderLeft: "4px solid #198754" }}>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <span className="rounded-circle bg-success bg-opacity-10 text-success d-grid place-items-center p-2">
                    <BsGift />
                  </span>
                  <h6 className="fw-bold mb-0 text-dark">3. Quyền lợi được hưởng</h6>
                </div>
                <ul className="list-unstyled mb-0 d-grid gap-2 text-secondary" style={{ lineHeight: "1.65" }}>
                  {parsedData.benefit.map((line, i) => (
                    <li key={"b_" + i} className="d-flex align-items-start gap-2">
                      <BsCheckCircleFill className="text-success flex-shrink-0 mt-1" style={{ fontSize: "14px" }} />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Mục 4: Địa điểm & Hình thức làm việc */}
              <div className="p-3 p-md-4 rounded-4 bg-light border">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <BsFillGeoAltFill className="text-main" />
                  <h6 className="fw-bold mb-0 text-dark">4. Địa điểm &amp; Hình thức làm việc</h6>
                </div>
                <div className="small text-secondary d-grid gap-1 ps-1">
                  <div>• Địa chỉ làm việc: <b className="text-dark">{job.address || job.employer?.address || "Theo thỏa thuận"}</b></div>
                  <div>• Hình thức làm việc: <b className="text-dark">{job.jtype?.name || "Toàn thời gian"}</b></div>
                </div>
              </div>

              <div className="border-top pt-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div className="small text-secondary">
                  Ứng viên nộp hồ sơ trực tuyến bằng cách bấm <b>Ứng tuyển ngay</b>.
                </div>
                <button
                  type="button"
                  className="btn bg-main text-white fw-bold px-4 rounded-pill border-0"
                  data-bs-toggle={isAuth ? "modal" : ""}
                  data-bs-target={isAuth ? "#applying_dialog" : ""}
                  disabled={isApplied === true}
                  onClick={() => !isAuth && alert("Vui lòng đăng nhập tài khoản ứng viên để ứng tuyển!")}
                >
                  {isApplied === true ? "Đã ứng tuyển" : "Ứng tuyển ngay"}
                </button>
              </div>
            </div>

            {/* Card 3: Việc làm liên quan */}
            <div className="jd-card">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="jd-sec-title mb-0">Việc làm liên quan</div>
                <Link to="/jobs" className="text-main text-decoration-none small fw-bold">
                  Xem tất cả &gt;
                </Link>
              </div>
              <div className="row g-3">
                {relatedJobs.map((item) => (
                  <div className="col-md-6" key={"rel_main_" + item.id}>
                    <div className="jd-rel-card h-100 d-flex gap-3">
                      <img
                        src={item.employer?.logo || user_icon}
                        alt={item.jname}
                        className="border rounded-3 p-1 bg-light flex-shrink-0"
                        style={{ width: "54px", height: "54px", objectFit: "contain" }}
                      />
                      <div className="overflow-hidden flex-grow-1">
                        <Link
                          to={`/jobs/${item.id}`}
                          className="fw-bold text-dark text-decoration-none hover-text-main d-block text-truncate"
                        >
                          {item.jname}
                        </Link>
                        <div className="small text-muted text-truncate">{item.employer?.name}</div>
                        <div className="small text-main fw-bold mt-1">
                          {item.min_salary ? `${item.min_salary} - ${item.max_salary} triệu` : "Thỏa thuận"}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ================= CỘT PHẢI (THÔNG TIN CÔNG TY, AI MATCH & THÔNG TIN CHUNG) ================= */}
          <div className="col-lg-4 d-grid gap-4 align-content-start">
            {/* Khối 1: Thông tin công ty */}
            <div className="jd-card">
              <div className="d-flex align-items-center gap-3 mb-3">
                <div
                  className="border rounded-3 p-1 bg-light d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{ width: "68px", height: "68px" }}
                >
                  <img
                    src={job.employer?.logo || user_icon}
                    alt={job.employer?.name}
                    style={{ maxHeight: "58px", maxWidth: "58px", objectFit: "contain" }}
                  />
                </div>
                <div className="fw-bold text-dark">{job.employer?.name}</div>
              </div>

              <div className="d-grid gap-2 small text-secondary mb-3">
                <div className="d-flex gap-2">
                  <IoMdPeople className="text-main fs-5 flex-shrink-0" />
                  <span>
                    Quy mô:{" "}
                    <b className="text-dark">
                      {job.employer?.min_employees
                        ? `${job.employer.min_employees}${job.employer.max_employees ? " - " + job.employer.max_employees : "+"} nhân viên`
                        : "Đang cập nhật"}
                    </b>
                  </span>
                </div>
                <div className="d-flex gap-2">
                  <BsFillGeoAltFill className="text-main fs-5 flex-shrink-0" />
                  <span>
                    Địa điểm: <b className="text-dark">{job.address || job.employer?.address || "Đang cập nhật"}</b>
                  </span>
                </div>
              </div>

              <Link
                to={`/companies/${job.employer?.id}`}
                className="btn btn-outline-primary w-100 rounded-pill fw-bold"
                style={{ borderColor: "#0099cc", color: "#0099cc" }}
              >
                Xem trang công ty <BsBoxArrowUpRight className="ms-1" />
              </Link>
            </div>

            {/* Khối 2: Widget AI Đánh giá độ phù hợp */}
            <div className="jd-card" style={{ borderTop: "4px solid #0099cc" }}>
              <h5 className="fw-bold text-dark mb-2 d-flex align-items-center gap-2">
                <BsStars className="text-warning" /> Đánh giá độ phù hợp (AI)
              </h5>
              {!isAuth ? (
                <div className="p-3 rounded-3 bg-mlight small text-secondary">
                  <p className="mb-2">
                    Đăng nhập để AI phân tích mức độ phù hợp giữa kỹ năng của bạn và yêu cầu công việc này.
                  </p>
                  <button
                    type="button"
                    className="btn btn-sm bg-main text-white fw-bold rounded-pill px-3 border-0"
                    data-bs-toggle="modal"
                    data-bs-target="#login-box"
                  >
                    Đăng nhập để kiểm tra
                  </button>
                </div>
              ) : (
                <div>
                  {jobSkills.length > 0 ? (
                    <>
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span className="small fw-500 text-secondary">Độ khớp kỹ năng</span>
                        <span className="fw-bold text-main">{skillMatchPercent}%</span>
                      </div>
                      <div className="progress mb-3" style={{ height: "8px" }}>
                        <div
                          className="progress-bar bg-main"
                          role="progressbar"
                          style={{ width: `${skillMatchPercent}%` }}
                        />
                      </div>
                      {matchedSkills.length > 0 && (
                        <div className="mb-2">
                          <small className="text-success fw-bold d-block mb-1">
                            <BsCheckCircleFill className="me-1" /> Kỹ năng bạn đã có:
                          </small>
                          <div className="d-flex flex-wrap gap-1">
                            {matchedSkills.map((s) => (
                              <span key={"m_" + s.id} className="badge bg-success text-white">
                                {s.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {missingSkills.length > 0 && (
                        <div className="mb-2">
                          <small className="fw-bold d-block mb-1" style={{ color: "#cc7a00" }}>
                            <BsExclamationCircle className="me-1" /> Kỹ năng nên bổ sung:
                          </small>
                          <div className="d-flex flex-wrap gap-1">
                            {missingSkills.map((s) => (
                              <span key={"ms_" + s.id} className="badge bg-light text-dark border">
                                {s.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="small text-secondary mb-2">
                      Tin tuyển dụng này chưa liệt kê kỹ năng bắt buộc. Hãy đảm bảo CV của bạn nêu rõ kinh nghiệm liên quan.
                    </p>
                  )}
                  <Link
                    to="/candidate/profile"
                    className="btn btn-sm btn-outline-primary w-100 mt-2 rounded-pill fw-500"
                    style={{ borderColor: "#0099cc", color: "#0099cc" }}
                  >
                    Cập nhật kỹ năng hồ sơ
                  </Link>
                </div>
              )}
            </div>

            {/* Khối 3: Thông tin chung */}
            <div className="jd-card">
              <h5 className="fw-bold text-dark mb-3">Thông tin chung</h5>
              <div className="d-grid gap-3">
                <div className="d-flex align-items-center gap-3">
                  <div className="bg-mlight rounded-circle p-2 text-main d-grid place-items-center" style={{ width: "42px", height: "42px" }}>
                    <BsFillPersonFill className="fs-5" />
                  </div>
                  <div>
                    <small className="text-muted d-block">Cấp bậc</small>
                    <span className="fw-bold text-dark">{job.jlevel?.name || "Nhân viên"}</span>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-3">
                  <div className="bg-mlight rounded-circle p-2 text-main d-grid place-items-center" style={{ width: "42px", height: "42px" }}>
                    <BsMortarboard className="fs-5" />
                  </div>
                  <div>
                    <small className="text-muted d-block">Kinh nghiệm</small>
                    <span className="fw-bold text-dark">{job.yoe ? `${job.yoe} năm` : "Không yêu cầu"}</span>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-3">
                  <div className="bg-mlight rounded-circle p-2 text-main d-grid place-items-center" style={{ width: "42px", height: "42px" }}>
                    <BsFillPeopleFill className="fs-5" />
                  </div>
                  <div>
                    <small className="text-muted d-block">Số lượng tuyển</small>
                    <span className="fw-bold text-dark">{job.amount || 1} người</span>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-3">
                  <div className="bg-mlight rounded-circle p-2 text-main d-grid place-items-center" style={{ width: "42px", height: "42px" }}>
                    <BsBriefcase className="fs-5" />
                  </div>
                  <div>
                    <small className="text-muted d-block">Hình thức làm việc</small>
                    <span className="fw-bold text-dark">{job.jtype?.name || "Toàn thời gian"}</span>
                  </div>
                </div>
              </div>

              {industries.length > 0 && (
                <div className="mt-3 pt-3 border-top">
                  <small className="text-muted d-block mb-2 fw-bold">Danh mục nghề liên quan</small>
                  <div className="d-flex flex-wrap gap-2">
                    {industries.map((ind) => (
                      <Link
                        key={"tag_ind_" + ind.id}
                        to={`/jobs?industry_id=${ind.id}`}
                        className="badge bg-light text-dark border text-decoration-none py-2 px-3 rounded-pill fw-normal"
                      >
                        {ind.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Ứng tuyển */}
      {isAuth && (
        <div className="modal fade" id="applying_dialog" tabIndex="-1">
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content p-3 rounded-4 border-0 shadow">
              <div className="modal-header border-bottom-0">
                <h5 className="modal-title fw-bold">Ứng tuyển vị trí</h5>
                <button type="button" className="btn-close" data-bs-dismiss="modal" />
              </div>
              <div className="modal-body">
                <h5 className="text-main fw-bold mb-1">{job.jname}</h5>
                <p className="text-secondary small">{job.employer?.name}</p>

                <div className="mb-2">
                  <label className="form-label small fw-bold">Họ và tên</label>
                  <input
                    type="text"
                    className="form-control"
                    value={user?.name ? `${user.name.lastname || ""} ${user.name.firstname || ""}` : "Ứng viên"}
                    disabled
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-bold">Email</label>
                  <input type="text" className="form-control" value={user?.email || ""} disabled />
                </div>

                <label className="form-label small fw-bold">Chọn hồ sơ ứng tuyển:</label>
                <div className="d-flex flex-column gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-primary text-start"
                    data-bs-dismiss="modal"
                    onClick={() => nav("/candidate/resumes")}
                  >
                    <AiOutlinePlus className="me-2" /> Tạo hồ sơ trực tuyến trên hệ thống
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-primary text-start"
                    onClick={() => setIsUpload(!isUpload)}
                  >
                    <BsUpload className="me-2" /> Tải lên CV có sẵn từ máy tính (.pdf, .doc, .jpg, .png)
                  </button>
                  {isUpload && (
                    <div className="mt-2 p-3 border rounded bg-light">
                      <input
                        type="file"
                        className="form-control"
                        onChange={(e) => setFile(e.target.files[0])}
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                      />
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer border-top-0">
                <button
                  type="button"
                  className="btn bg-main text-white fw-bold px-4 rounded-pill border-0"
                  onClick={handleApply}
                  data-bs-dismiss="modal"
                >
                  Nộp hồ sơ ngay
                </button>
                <button type="button" className="btn btn-light border rounded-pill" data-bs-dismiss="modal">
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Job;
