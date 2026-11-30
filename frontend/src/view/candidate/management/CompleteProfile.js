import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  BsCheckCircleFill,
  BsPersonBadge,
  BsLightningCharge,
  BsBriefcase,
  BsStars,
  BsArrowRight,
  BsCheckLg,
} from "react-icons/bs";
import candidateApi from "../../../api/candidate";
import skillApi from "../../../api/skill";
import experienceApi from "../../../api/experience";

function CompleteProfile() {
  const nav = useNavigate();
  const isAuth = useSelector((state) => state.candAuth.isAuth);
  const currentUser = useSelector((state) => state.candAuth.current);

  const [step, setStep] = useState(1); // 1, 2, 3, 4 (done)
  const [isSaving, setIsSaving] = useState(false);

  // Step 1: Thông tin cơ bản
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [objective, setObjective] = useState("");

  // Step 2: Kỹ năng
  const [allSkills, setAllSkills] = useState([]);
  const [skillSearch, setSkillSearch] = useState("");
  const [selectedSkillNames, setSelectedSkillNames] = useState([]);

  // Step 3: Kinh nghiệm
  const [expName, setExpName] = useState("");
  const [expCompany, setExpCompany] = useState("");
  const [expStart, setExpStart] = useState("");
  const [expEnd, setExpEnd] = useState("");
  const [expDesc, setExpDesc] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
    skillApi
      .getReqSkills()
      .then((res) => setAllSkills(res || []))
      .catch(() => {});

    if (isAuth) {
      candidateApi
        .getCurrent()
        .then((res) => {
          if (res) {
            setFirstname(res.firstname || "");
            setLastname(res.lastname || "");
            setPhone(res.phone || "");
            setAddress(res.address || "");
            setObjective(res.objective || "");
          }
        })
        .catch(() => {});

      skillApi
        .getByCurrentCandidateProfile()
        .then((res) => {
          if (Array.isArray(res)) {
            setSelectedSkillNames(res.map((s) => s.name));
          }
        })
        .catch(() => {});
    }
  }, [isAuth, currentUser]);

  const toggleSkill = (name) => {
    if (selectedSkillNames.includes(name)) {
      setSelectedSkillNames(selectedSkillNames.filter((s) => s !== name));
    } else {
      setSelectedSkillNames([...selectedSkillNames, name]);
    }
  };

  const handleSaveStep1 = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await candidateApi.update({
        firstname,
        lastname,
        phone,
        address,
        objective,
      });
      setStep(2);
    } catch (err) {
      console.error(err);
      setStep(2);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveStep2 = async () => {
    setIsSaving(true);
    try {
      const existing = await skillApi.getByCurrentCandidateProfile();
      const existingNames = Array.isArray(existing)
        ? existing.map((s) => s.name.toLowerCase())
        : [];

      for (const skName of selectedSkillNames) {
        if (!existingNames.includes(skName.toLowerCase())) {
          await skillApi.create({ name: skName, proficiency: 4 });
        }
      }
      setStep(3);
    } catch (err) {
      console.error(err);
      setStep(3);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveStep3 = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (expName && expCompany && expStart && expEnd) {
        await experienceApi.create({
          name: expName,
          company: expCompany,
          start_date: expStart,
          end_date: expEnd,
          description: expDesc || "Tham gia triển khai công việc chuyên môn tại doanh nghiệp.",
        });
      }
      setStep(4);
    } catch (err) {
      console.error(err);
      setStep(4);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isAuth) {
    return (
      <div className="container py-5 text-center" style={{ maxWidth: "600px" }}>
        <div className="bg-white rounded-4 shadow-sm border p-5">
          <BsStars className="text-main fs-1 mb-3" />
          <h4 className="fw-bold mb-2">Đăng nhập để hoàn thiện hồ sơ ứng viên</h4>
          <p className="text-secondary small mb-4">
            Vui lòng đăng nhập hoặc đăng ký tài khoản mới để lưu thông tin kỹ năng và kinh nghiệm của bạn.
          </p>
          <div className="d-flex justify-content-center gap-2">
            <Link to="/dang-nhap" className="btn bg-main text-white fw-bold rounded-pill px-4">
              Đăng nhập
            </Link>
            <Link to="/dang-ky" className="btn btn-outline-primary rounded-pill px-4" style={{ borderColor: "#0099cc", color: "#0099cc" }}>
              Đăng ký mới
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const filteredSkills = allSkills.filter((s) =>
    s.name.toLowerCase().includes(skillSearch.toLowerCase())
  );

  return (
    <div style={{ backgroundColor: "#f4f7fa", minHeight: "calc(100vh - 64px)" }} className="py-5 px-3">
      <div className="container" style={{ maxWidth: "820px" }}>
        {/* Header Tiến trình 3 bước */}
        <div className="bg-white rounded-4 shadow-sm border p-4 mb-4">
          <div className="text-center mb-4">
            <span className="badge bg-mlight text-main px-3 py-1 rounded-pill fw-bold mb-2">
              <BsStars className="me-1 text-warning" /> Thiết lập hồ sơ nhanh
            </span>
            <h4 className="fw-bold text-dark mb-1">Hoàn thiện hồ sơ để AI gợi ý việc làm chuẩn xác</h4>
            <p className="text-secondary small mb-0">
              Chỉ mất 2 phút để hoàn thành 3 bước cơ bản.
            </p>
          </div>

          <div className="row g-2 text-center">
            {[
              { num: 1, label: "Thông tin cơ bản", icon: <BsPersonBadge /> },
              { num: 2, label: "Kỹ năng chuyên môn", icon: <BsLightningCharge /> },
              { num: 3, label: "Kinh nghiệm làm việc", icon: <BsBriefcase /> },
            ].map((s) => {
              const isDone = step > s.num;
              const isActive = step === s.num;
              return (
                <div className="col-4" key={s.num}>
                  <div
                    className={`p-2 rounded-3 border ${
                      isActive
                        ? "bg-mlight border-main text-main fw-bold"
                        : isDone
                        ? "bg-success bg-opacity-10 border-success text-success fw-bold"
                        : "bg-light text-muted"
                    }`}
                  >
                    <div className="small">
                      {isDone ? <BsCheckCircleFill className="me-1" /> : s.icon}{" "}
                      Bước {s.num}
                    </div>
                    <div className="small d-none d-sm-block">{s.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* NỘI DUNG TỪNG BƯỚC */}
        <div className="bg-white rounded-4 shadow-sm border p-4 p-md-5">
          {step === 1 && (
            <form onSubmit={handleSaveStep1}>
              <h5 className="fw-bold text-main mb-3">Bước 1: Thông tin cá nhân &amp; Mục tiêu</h5>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Họ</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={lastname}
                    onChange={(e) => setLastname(e.target.value)}
                    placeholder="Nguyễn"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Tên</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={firstname}
                    onChange={(e) => setFirstname(e.target.value)}
                    placeholder="Văn A"
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Số điện thoại</label>
                  <input
                    type="text"
                    className="form-control"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09xx xxx xxx"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Tỉnh / Thành phố sinh sống</label>
                  <input
                    type="text"
                    className="form-control"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Hà Nội, TP. Hồ Chí Minh, Đà Nẵng..."
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label small fw-bold">Mục tiêu nghề nghiệp</label>
                <textarea
                  rows="3"
                  className="form-control"
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  placeholder="Mong muốn ứng tuyển vị trí... và phát triển kỹ năng..."
                />
              </div>

              <div className="d-flex justify-content-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="btn bg-main text-white fw-bold rounded-pill px-4 border-0"
                >
                  {isSaving ? "Đang lưu..." : "Lưu & Tiếp tục"} <BsArrowRight />
                </button>
              </div>
            </form>
          )}

          {step === 2 && (
            <div>
              <h5 className="fw-bold text-main mb-2">Bước 2: Chọn các kỹ năng chuyên môn của bạn</h5>
              <p className="text-secondary small mb-3">
                Hãy chọn những kỹ năng bạn thành thạo để hệ thống so khớp tự động với tin tuyển dụng phù hợp.
              </p>

              <input
                type="text"
                className="form-control mb-3"
                placeholder="Tìm nhanh kỹ năng (ReactJS, Laravel, Kế toán, Marketing, Tiếng Anh...)"
                value={skillSearch}
                onChange={(e) => setSkillSearch(e.target.value)}
              />

              {selectedSkillNames.length > 0 && (
                <div className="p-3 rounded-3 bg-mlight mb-3">
                  <div className="small fw-bold text-main mb-2">
                    Đã chọn ({selectedSkillNames.length} kỹ năng):
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    {selectedSkillNames.map((name) => (
                      <span
                        key={"sel_" + name}
                        className="badge bg-main text-white px-3 py-2 rounded-pill pointer"
                        onClick={() => toggleSkill(name)}
                        title="Bấm để bỏ chọn"
                      >
                        {name} ×
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div
                className="p-3 border rounded-3 bg-light d-flex flex-wrap gap-2 mb-4"
                style={{ maxHeight: "240px", overflowY: "auto" }}
              >
                {filteredSkills.map((sk) => {
                  const active = selectedSkillNames.includes(sk.name);
                  return (
                    <button
                      type="button"
                      key={"sk_" + sk.id}
                      className={`btn btn-sm rounded-pill px-3 ${
                        active ? "bg-main text-white border-0" : "bg-white border text-secondary"
                      }`}
                      onClick={() => toggleSkill(sk.name)}
                    >
                      {active && <BsCheckLg className="me-1" />}
                      {sk.name}
                    </button>
                  );
                })}
              </div>

              <div className="d-flex justify-content-between">
                <button
                  type="button"
                  className="btn btn-light border rounded-pill px-4"
                  onClick={() => setStep(1)}
                >
                  Quay lại
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  className="btn bg-main text-white fw-bold rounded-pill px-4 border-0"
                  onClick={handleSaveStep2}
                >
                  {isSaving ? "Đang lưu kỹ năng..." : "Lưu & Tiếp tục"} <BsArrowRight />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <form onSubmit={handleSaveStep3}>
              <h5 className="fw-bold text-main mb-2">Bước 3: Kinh nghiệm làm việc gần nhất</h5>
              <p className="text-secondary small mb-3">
                Nếu bạn là sinh viên mới tốt nghiệp / chưa có kinh nghiệm, có thể bấm <b>Bỏ qua &amp; Hoàn tất</b>.
              </p>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Vị trí / Chức danh</label>
                  <input
                    type="text"
                    className="form-control"
                    value={expName}
                    onChange={(e) => setExpName(e.target.value)}
                    placeholder="VD: Lập trình viên Backend, Nhân viên Kinh doanh..."
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Tên công ty</label>
                  <input
                    type="text"
                    className="form-control"
                    value={expCompany}
                    onChange={(e) => setExpCompany(e.target.value)}
                    placeholder="VD: Công ty TNHH ABC..."
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Ngày bắt đầu</label>
                  <input
                    type="date"
                    className="form-control"
                    value={expStart}
                    onChange={(e) => setExpStart(e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Ngày kết thúc</label>
                  <input
                    type="date"
                    className="form-control"
                    value={expEnd}
                    onChange={(e) => setExpEnd(e.target.value)}
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label small fw-bold">Mô tả công việc chính</label>
                <textarea
                  rows="3"
                  className="form-control"
                  value={expDesc}
                  onChange={(e) => setExpDesc(e.target.value)}
                  placeholder="Mô tả nhiệm vụ, dự án và thành tích đạt được..."
                />
              </div>

              <div className="d-flex flex-wrap justify-content-between gap-2">
                <button
                  type="button"
                  className="btn btn-light border rounded-pill px-4"
                  onClick={() => setStep(2)}
                >
                  Quay lại
                </button>
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-pill px-4"
                    onClick={() => setStep(4)}
                  >
                    Bỏ qua &amp; Hoàn tất
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="btn bg-main text-white fw-bold rounded-pill px-4 border-0"
                  >
                    {isSaving ? "Đang lưu..." : "Hoàn tất hồ sơ"} <BsCheckCircleFill className="ms-1" />
                  </button>
                </div>
              </div>
            </form>
          )}

          {step === 4 && (
            <div className="text-center py-4">
              <BsCheckCircleFill className="text-success mb-3" style={{ fontSize: "56px" }} />
              <h4 className="fw-bold text-dark mb-2">Chúc mừng! Hồ sơ của bạn đã sẵn sàng</h4>
              <p className="text-secondary small mx-auto mb-4" style={{ maxWidth: "500px" }}>
                Hệ thống AI đã ghi nhận kỹ năng và kinh nghiệm của bạn để đề xuất những việc làm phù hợp nhất.
              </p>
              <div className="d-flex flex-wrap justify-content-center gap-3">
                <button
                  type="button"
                  className="btn bg-main text-white fw-bold rounded-pill px-4 py-2 border-0"
                  onClick={() => nav("/jobs?tab=recommended")}
                >
                  <BsStars className="me-1 text-warning" /> Xem việc làm AI gợi ý ngay
                </button>
                <Link
                  to="/candidate/resumes"
                  className="btn btn-outline-primary rounded-pill px-4 py-2 fw-bold"
                  style={{ borderColor: "#0099cc", color: "#0099cc" }}
                >
                  Tạo CV chuyên nghiệp
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CompleteProfile;

