import { useContext, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import dayjs from "dayjs";
import { BsCamera, BsQuestionCircle, BsX } from "react-icons/bs";
import { toast } from "react-toastify";
import candidateApi from "../../../../../../api/candidate";
import { CandidateContext } from "../../../layouts/CandidateLayout";
import { candAuthActions } from "../../../../../../redux/slices/candAuthSlice";

export default function PersonalInfor() {
  const { personal, setPersonal, getPersonal } = useContext(CandidateContext);
  const candAuthUser = useSelector((state) => state.candAuth.current);
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);

  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [aboutMe, setAboutMe] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const joinedName = `${personal?.lastname || ""} ${personal?.firstname || ""}`.trim();
    const authName = candAuthUser?.name
      ? `${candAuthUser.name.lastname || ""} ${candAuthUser.name.firstname || ""}`.trim()
      : "";
    setFullName(joinedName || authName || "");
    setDob(personal?.dob ? dayjs(personal.dob).format("YYYY-MM-DD") : "");
    setPhone(personal?.phone || "");
    setEmail(personal?.email || candAuthUser?.email || "");
    setAboutMe(personal?.objective || "");
    setAvatarUrl(personal?.avatar || "");
    setAvatarFile(null);
  }, [personal, candAuthUser?.email]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.warning("Vui lòng chọn ảnh có dung lượng tối đa 5 MB");
      return;
    }
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setAvatarUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const cleaned = fullName.trim();
    if (!cleaned) {
      toast.warning("Vui lòng nhập Họ và tên!");
      return;
    }

    const parts = cleaned.split(/\s+/);
    const firstname = parts.length > 1 ? parts.pop() : parts[0];
    const lastname = parts.length > 0 ? parts.join(" ") : "";

    setSaving(true);
    try {
      const candidateId = personal?.id || personal?.candidate_id || personal?.user_id || "";
      const payload = {
        id: candidateId,
        candidate_id: candidateId,
        lastname,
        firstname,
        gender: personal?.gender ?? 0,
        dob: dob || null,
        phone: phone.trim(),
        email: email || candAuthUser?.email || "",
        address: personal?.address || "",
        link: personal?.link || "",
        objective: aboutMe.slice(0, 1000),
      };

      let dataToSend = payload;
      if (avatarFile) {
        const fd = new FormData();
        Object.entries(payload).forEach(([k, v]) => {
          if (v !== null && v !== undefined) fd.append(k, v);
        });
        fd.append("avatar_file", avatarFile);
        fd.append("image", avatarFile);
        fd.append("_method", "PUT");
        dataToSend = fd;
      }

      if (candidateApi?.updatePersonal) {
        await candidateApi.updatePersonal(dataToSend);
      } else if (candidateApi?.update) {
        await candidateApi.update(candidateId, dataToSend);
      }

      if (getPersonal) await getPersonal();
      else if (setPersonal) setPersonal((prev) => ({ ...prev, ...payload }));

      if (candAuthUser) {
        dispatch(
          candAuthActions.setCurrentCandidate({
            ...candAuthUser,
            name: { firstname, lastname },
          })
        );
      }
      setAvatarFile(null);
      toast.success("Đã lưu thông tin cá nhân!");
    } catch {
      toast.error("Không thể lưu thông tin cá nhân, vui lòng thử lại!");
    } finally {
      setSaving(false);
    }
  };

  const initialChar = (fullName || email || "U").trim().split(/\s+/).pop().charAt(0).toUpperCase();

  return (
    <form
      onSubmit={handleSave}
      className="bg-white rounded-4 border shadow-sm p-4 p-md-4"
      style={{ borderColor: "#e2e8f0" }}
    >
      {/* Header Avatar + Personal information */}
      <div className="d-flex align-items-center gap-3 mb-4">
        <div
          className="rounded-circle d-flex align-items-center justify-content-center overflow-hidden flex-shrink-0 fw-bold text-white"
          style={{
            width: 68,
            height: 68,
            backgroundColor: "#0077a8",
            fontSize: 28,
          }}
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt="Avatar"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            initialChar
          )}
        </div>

        <div>
          <h5 className="fw-bold text-dark mb-1" style={{ fontSize: 18 }}>
            Personal information
          </h5>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/jpeg,image/png,image/webp"
            style={{ display: "none" }}
          />
          <div className="d-flex flex-wrap align-items-center gap-2">
            <button
              type="button"
              className="btn btn-link p-0 text-decoration-none fw-semibold d-inline-flex align-items-center gap-1"
              style={{ fontSize: 13.5, color: "#0077a8" }}
              onClick={() => fileInputRef.current?.click()}
            >
              <BsCamera /> Đổi ảnh đại diện
            </button>
            <span className="text-muted" style={{ fontSize: 12 }}>
              JPG, PNG, WebP ≤ 5 MB
            </span>
          </div>
        </div>
      </div>

      {/* Lưới 2 cột: Họ và tên, Date of birth, Số điện thoại, Email */}
      <div className="row g-3 mb-3">
        <div className="col-md-6">
          <label className="form-label fw-bold text-dark small mb-1">
            Họ và tên <span className="text-danger">*</span>
          </label>
          <div className="position-relative">
            <input
              type="text"
              className="form-control pe-4"
              style={{ height: 42, fontSize: 14, borderRadius: 9 }}
              placeholder="Nhập họ và tên"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            {fullName && (
              <button
                type="button"
                aria-label="Xóa họ tên"
                className="btn btn-link p-0 position-absolute top-50 end-0 translate-middle-y me-2 text-muted"
                onClick={() => setFullName("")}
              >
                <BsX size={18} />
              </button>
            )}
          </div>
        </div>

        <div className="col-md-6">
          <label className="form-label fw-bold text-dark small mb-1">
            Date of birth
          </label>
          <input
            type="date"
            className="form-control"
            style={{ height: 42, fontSize: 14, borderRadius: 9 }}
            value={dob}
            onChange={(e) => setDob(e.target.value)}
          />
        </div>

        <div className="col-md-6">
          <label className="form-label fw-bold text-dark small mb-1">
            Số điện thoại
          </label>
          <input
            type="text"
            className="form-control"
            style={{ height: 42, fontSize: 14, borderRadius: 9 }}
            placeholder="Nhập số điện thoại"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div className="col-md-6">
          <label className="form-label fw-bold text-dark small mb-1 d-flex align-items-center gap-1">
            <span>Email</span>
            <BsQuestionCircle
              className="text-muted"
              size={13}
              title="Email đăng nhập tài khoản"
            />
          </label>
          <input
            type="email"
            className="form-control"
            disabled
            style={{
              height: 42,
              fontSize: 14,
              borderRadius: 9,
              backgroundColor: "#f1f5f9",
              color: "#64748b",
            }}
            value={email}
          />
        </div>
      </div>

      {/* About me */}
      <div className="mb-3">
        <label className="form-label fw-bold text-dark small mb-1">
          About me
        </label>
        <textarea
          rows={3}
          maxLength={1000}
          className="form-control"
          style={{ fontSize: 14, borderRadius: 9, resize: "vertical" }}
          placeholder="A few lines about you: your field, strengths and what you are looking for."
          value={aboutMe}
          onChange={(e) => setAboutMe(e.target.value)}
        />
        <div className="text-end text-muted mt-1" style={{ fontSize: 11.5 }}>
          {aboutMe.length}/1000
        </div>
      </div>

      {/* Nút Lưu thông tin */}
      <div className="d-flex justify-content-end pt-1">
        <button
          type="submit"
          disabled={saving}
          className="btn fw-bold text-white px-4"
          style={{
            backgroundColor: "#0077a8",
            borderRadius: 9,
            height: 40,
            fontSize: 14,
          }}
        >
          {saving ? "Đang lưu..." : "Lưu thông tin"}
        </button>
      </div>
    </form>
  );
}
