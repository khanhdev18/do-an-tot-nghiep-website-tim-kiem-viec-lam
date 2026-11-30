import "./layout.css";
import { useNavigate } from "react-router-dom";
import { createContext, useContext, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import candidateApi from "../../../../api/candidate";
import educationApi from "../../../../api/education";
import experienceApi from "../../../../api/experience";
import projectApi from "../../../../api/project";
import skillApi from "../../../../api/skill";
import certificateApi from "../../../../api/certificate";
import prizeApi from "../../../../api/prize";
import activityApi from "../../../../api/activity";
import otherApi from "../../../../api/other";
import jobApi from "../../../../api/job";
import clsx from "clsx";
import { AppContext } from "../../../../App";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import {
  BsPersonBadgeFill,
  BsFileEarmarkTextFill,
  BsSendCheckFill,
  BsHeartFill,
  BsSendFill,
  BsStars,
  BsBuilding,
  BsEnvelopeCheck,
  BsBell,
  BsEnvelope,
  BsShieldLock,
  BsKey,
  BsCheckCircleFill,
  BsChevronDown,
  BsChevronRight,
  BsBriefcase,
} from "react-icons/bs";

export const CandidateContext = createContext();

function CandidateLayout(props) {
  const nav = useNavigate();
  const { currentPage, setCurrentPage } = useContext(AppContext);
  const isAuth = useSelector((state) => state.candAuth.isAuth);
  
  const [personal, setPersonal] = useState({});
  const [educations, setEducations] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [prizes, setPrizes] = useState([]);
  const [activities, setActivities] = useState([]);
  const [others, setOthers] = useState([]);
  const [cvMode, setCvMode] = useState("CREATE_0");
  const [openGroup, setOpenGroup] = useState("QUẢN LÝ TÌM VIỆC");
  const [jobRecEnabled, setJobRecEnabled] = useState(true);

  // State quản lý Modal nộp hồ sơ toàn cục
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedCv, setSelectedCv] = useState(null);
  const [targetJobId, setTargetJobId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getPersonal = async () => {
    const res = await candidateApi.getCurrent();
    setPersonal(res);
  };
  const getEducations = async () => {
    const res = await educationApi.getByCurrentCandidateProfile();
    setEducations(res);
  };
  const getExperiences = async () => {
    const res = await experienceApi.getByCurrentCandidateProfile();
    setExperiences(res);
  };
  const getProjects = async () => {
    const res = await projectApi.getByCurrentCandidateProfile();
    setProjects(res);
  };
  const getSkills = async () => {
    const res = await skillApi.getByCurrentCandidateProfile();
    setSkills(res);
  };
  const getCertificates = async () => {
    const res = await certificateApi.getByCurrentCandidateProfile();
    setCertificates(res);
  };
  const getPrizes = async () => {
    const res = await prizeApi.getByCurrentCandidateProfile();
    setPrizes(res);
  };
  const getActivities = async () => {
    const res = await activityApi.getByCurrentCandidateProfile();
    setActivities(res);
  };
  const getOthers = async () => {
    const res = await otherApi.getByCurrentCandidateProfile();
    setOthers(res);
  };

  useEffect(() => {
    if (isAuth) {
      getPersonal();
      getEducations();
      getExperiences();
      getProjects();
      getSkills();
      getCertificates();
      getPrizes();
      getActivities();
      getOthers();
    }
  }, [isAuth]);

  const handleChangePage = (url) => {
    nav(url);
    setCurrentPage(url);
  };

  // HÀM MỞ MODAL NỘP HỒ SƠ ĐƯỢC TRUYỀN QUA CANDIDATECONTEXT
  const openApplyModal = (cvItem, jobId = "") => {
    setSelectedCv(cvItem);
    setTargetJobId(jobId);
    setShowApplyModal(true);
  };

  // HÀM XỬ LÝ GỬI DỮ LIỆU NỘP HỒ SƠ LÊN CSDL LARAVEL
  const handleConfirmApply = async (e) => {
    e.preventDefault();
    if (!targetJobId) {
      alert("Vui lòng nhập Mã công việc (Job ID) muốn ứng tuyển!");
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("resume_id", selectedCv?.id || "");
      formData.append("cv_title", selectedCv?.title || "Hồ sơ cá nhân");
      formData.append("candidate_id", personal?.id || "");

      // Gọi API nộp hồ sơ
      await jobApi.apply(targetJobId, formData);
      
      alert(`Nộp hồ sơ thành công cho công việc ID ${targetJobId}!`);
      setShowApplyModal(false);
      setTargetJobId("");
      nav("/candidate/applied-jobs"); // Tự động chuyển hướng sang trang Việc làm đã nộp
    } catch (error) {
      console.error("Lỗi khi nộp hồ sơ:", error);
      alert("Nộp hồ sơ thất bại, vui lòng kiểm tra lại mã công việc!");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <CandidateContext.Provider
      value={{
        personal,
        setPersonal,
        educations,
        setEducations,
        experiences,
        setExperiences,
        projects,
        setProjects,
        skills,
        setSkills,
        certificates,
        setCertificates,
        prizes,
        setPrizes,
        activities,
        setActivities,
        others,
        setOthers,
        getPersonal,
        getEducations,
        getExperiences,
        getProjects,
        getSkills,
        getCertificates,
        getPrizes,
        getActivities,
        getOthers,
        cvMode,
        setCvMode,
        openApplyModal // Xuất hàm để các component con (như Resumes.jsx) gọi trực tiếp
      }}
    >
      <div className="py-4" style={{ backgroundColor: "#f4f7fa", minHeight: "calc(100vh - 64px)" }}>
        <div className="container">
          <div className="row g-4">
            {/* SIDEBAR BÊN TRÁI: PROFILE CARD + ACCORDION MENU (GIỐNG PROCV) */}
            <div className="col-lg-3">
              {/* Card 1: Thông tin ứng viên + Toggle Job recommendations */}
              <div className="bg-white rounded-4 border shadow-sm p-3 mb-3">
                <div className="d-flex align-items-center gap-3 pb-3 border-bottom">
                  <div
                    className="rounded-circle bg-main text-white fw-bold d-flex align-items-center justify-content-center position-relative flex-shrink-0"
                    style={{ width: "48px", height: "48px", fontSize: "20px" }}
                  >
                    {(personal?.firstname || "U").charAt(0).toUpperCase()}
                    <BsCheckCircleFill
                      className="text-success bg-white rounded-circle position-absolute"
                      style={{ bottom: "-2px", right: "-2px", fontSize: "15px" }}
                    />
                  </div>
                  <div className="overflow-hidden">
                    <div className="text-muted" style={{ fontSize: "12px" }}>Chào bạn trở lại,</div>
                    <div className="fw-bold text-dark text-truncate">
                      {personal?.lastname || ""} {personal?.firstname || "Ứng viên"}
                    </div>
                    <div className="text-main d-flex align-items-center gap-1" style={{ fontSize: "11.5px" }}>
                      <BsCheckCircleFill /> Tài khoản đã xác thực
                    </div>
                  </div>
                </div>

                <div className="d-flex justify-content-between align-items-center pt-3">
                  <span className="small fw-500 text-secondary">Job recommendations</span>
                  <div className="form-check form-switch m-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={jobRecEnabled}
                      onChange={(e) => setJobRecEnabled(e.target.checked)}
                    />
                  </div>
                </div>
              </div>

              {/* Card 2: Accordion Menu 4 nhóm */}
              <div className="bg-white rounded-4 border shadow-sm p-2">
                {[
                  {
                    group: "QUẢN LÝ TÌM VIỆC",
                    label: "Quản lý tìm việc",
                    icon: <BsBriefcase className="text-main" />,
                    items: [
                      { url: "/viec-lam-da-luu", alt: "/candidate/saved-jobs", label: "Việc làm đã lưu" },
                      { url: "/tai-khoan/viec-lam-da-ung-tuyen", alt: "/candidate/applied-jobs", label: "Việc làm đã ứng tuyển" },
                      { url: "/tai-khoan/viec-lam-phu-hop", label: "Việc làm phù hợp với bạn" },
                      { url: "/tai-khoan/cong-ty-dang-theo-doi", label: "Công ty đang theo dõi" },
                      { url: "/tai-khoan/nha-tuyen-dung-muon-ket-noi", label: "Nhà tuyển dụng lưu hồ sơ" },
                      { url: "/tai-khoan/cai-dat-thong-bao-viec-lam", label: "Cài đặt gợi ý việc làm" },
                    ],
                  },
                  {
                    group: "QUẢN LÝ CV",
                    label: "Quản lý CV",
                    icon: <BsFileEarmarkTextFill className="text-main" />,
                    items: [
                      { url: "/tai-khoan/cv-cua-toi", alt: "/candidate/resumes", label: "CV của tôi" },
                      { url: "/hoan-thien-ho-so", label: "Hoàn thiện hồ sơ (3 bước)" },
                    ],
                  },
                  {
                    group: "CÀI ĐẶT EMAIL & THÔNG BÁO",
                    label: "Cài đặt email & thông báo",
                    icon: <BsEnvelope className="text-main" />,
                    items: [
                      { url: "/tai-khoan/cai-dat-thong-bao-viec-lam", label: "Thông báo việc làm" },
                      { url: "/tai-khoan/cai-dat-nhan-email", label: "Cài đặt nhận email" },
                    ],
                  },
                  {
                    group: "CÁ NHÂN & BẢO MẬT",
                    label: "Cá nhân & Bảo mật",
                    icon: <BsShieldLock className="text-main" />,
                    items: [
                      { url: "/tai-khoan/thong-tin-ca-nhan", alt: "/candidate/profile", label: "Thông tin cá nhân" },
                      { url: "/tai-khoan/cai-dat-bao-mat", label: "Cài đặt bảo mật" },
                      { url: "/tai-khoan/doi-mat-khau", label: "Đổi mật khẩu" },
                    ],
                  },
                ].map((sec) => {
                  const isOpen = openGroup === sec.group;
                  return (
                    <div key={sec.group} className="border-bottom py-1">
                      <div
                        className="d-flex justify-content-between align-items-center px-3 py-2 rounded-3 pointer hover-bg-light"
                        onClick={() => setOpenGroup(isOpen ? "" : sec.group)}
                      >
                        <span className="d-flex align-items-center gap-2 fw-bold text-dark small">
                          {sec.icon}
                          <span>{sec.label}</span>
                        </span>
                        {isOpen ? <BsChevronDown className="small text-muted" /> : <BsChevronRight className="small text-muted" />}
                      </div>

                      {isOpen && (
                        <div className="d-flex flex-column py-1">
                          {sec.items.map((item) => {
                            const active =
                              currentPage === item.url ||
                              (item.alt && currentPage === item.alt) ||
                              window.location.pathname === item.url;
                            return (
                              <div
                                key={item.url + item.label}
                                className={clsx(
                                  "ps-4 pe-3 py-2 small pointer",
                                  active
                                    ? "text-main fw-bold bg-mlight"
                                    : "text-secondary hover-text-main"
                                )}
                                style={{
                                  borderLeft: active ? "3px solid #0099cc" : "3px solid transparent",
                                }}
                                onClick={() => handleChangePage(item.url)}
                              >
                                {item.label}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* NỘI DUNG CHÍNH (CONTENT) */}
            <div className="col-lg-9 content-part">
              {props.children}
            </div>
          </div>
        </div>
      </div>

      {/* POPUP NỘP HỒ SƠ TRỰC TUYẾN TOÀN CỤC */}
      <Modal show={showApplyModal} onHide={() => setShowApplyModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="fw-bold text-success fs-5 d-flex align-items-center gap-2">
            <BsSendFill /> Nộp hồ sơ ứng tuyển
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleConfirmApply}>
          <Modal.Body>
            <div className="mb-3">
              <label className="fw-bold text-secondary mb-1">Hồ sơ ứng tuyển:</label>
              <div className="p-2 bg-light border rounded fw-bold text-dark">
                {selectedCv?.title || "Hồ sơ xin việc trực tuyến"}
              </div>
            </div>

            <div className="mb-3">
              <label className="fw-bold text-secondary mb-1">Ứng viên:</label>
              <div className="p-2 bg-light border rounded text-secondary">
                {personal?.firstname ? `${personal.lastname || ""} ${personal.firstname}` : "Ứng viên DK CV"} - {personal?.email || ""}
              </div>
            </div>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold text-secondary">
                Nhập Mã việc làm (Job ID) ứng tuyển:
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="Ví dụ: 10"
                value={targetJobId}
                onChange={(e) => setTargetJobId(e.target.value)}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowApplyModal(false)}>
              Đóng
            </Button>
            <Button variant="success" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Đang gửi..." : "Xác nhận nộp hồ sơ"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </CandidateContext.Provider>
  );
}

export default CandidateLayout;