import Form from "react-bootstrap/Form";
import { useContext, useState, useEffect, useRef } from "react";
import dayjs from "dayjs";
import { FaUser, FaCamera } from "react-icons/fa";
import candidateApi from "../../../../../../api/candidate";
import { CandidateContext } from "../../../layouts/CandidateLayout";

export default function PersonalInfor() {
  const { personal, setPersonal, getPersonal } = useContext(CandidateContext);
  const fileInputRef = useRef(null);

  // State quản lý form chỉnh sửa trực tiếp thông tin cá nhân
  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    gender: 0,
    dob: "",
    phone: "",
    email: "",
    address: "",
    link: "",
    avatar: "",
    objective: ""
  });

  // Đồng bộ dữ liệu từ context vào form khi trang tải lên
  useEffect(() => {
    if (personal) {
      setFormData({
        firstname: personal.firstname || "",
        lastname: personal.lastname || "",
        gender: personal.gender ?? 0,
        dob: personal.dob ? dayjs(personal.dob).format("YYYY-MM-DD") : "",
        phone: personal.phone || "",
        email: personal.email || "",
        address: personal.address || "",
        link: personal.link || "",
        avatar: personal.avatar || "",
        objective: personal.objective || ""
      });
    }
  }, [personal]);

  // Hàm gọi API cập nhật dữ liệu tự động (Auto-save)
  const saveToBackend = async (updatedFields, fileToUpload = null) => {
    try {
      const candidateId = personal?.id || personal?.candidate_id || personal?.user_id || "";
      
      const payload = {
        id: candidateId,
        candidate_id: candidateId,
        ...formData,
        ...updatedFields,
        gender: Number(updatedFields.gender ?? formData.gender),
        dob: (updatedFields.dob !== undefined ? updatedFields.dob : formData.dob) || null,
      };

      let dataToSend;

      if (fileToUpload) {
        dataToSend = new FormData();
        Object.keys(payload).forEach((key) => {
          if (payload[key] !== null && payload[key] !== undefined) {
            dataToSend.append(key, payload[key]);
          }
        });
        dataToSend.append("avatar_file", fileToUpload);
        dataToSend.append("image", fileToUpload);
        dataToSend.append("_method", "PUT");
      } else {
        dataToSend = payload;
      }

      if (candidateApi && candidateApi.updatePersonal) {
        await candidateApi.updatePersonal(dataToSend);
      } else if (candidateApi && candidateApi.update) {
        await candidateApi.update(candidateId, dataToSend);
      }

      if (getPersonal) {
        getPersonal();
      } else if (setPersonal) {
        setPersonal((prev) => ({ ...prev, ...payload }));
      }
    } catch (error) {
      console.error("Lỗi tự động lưu thông tin:", error.response?.data || error);
    }
  };

  // Xử lý khi input thay đổi (Blur hoặc onChange cho Select/Date)
  const handleChange = (e) => {
    const { name, value } = e.target;
    const updatedValue = name === "gender" ? parseInt(value, 10) : value;
    
    const newFormData = { ...formData, [name]: updatedValue };
    setFormData(newFormData);

    // Với select hoặc date, tự động lưu ngay khi đổi giá trị
    if (name === "gender" || name === "dob") {
      saveToBackend({ [name]: updatedValue });
    }
  };

  // Xử lý tự động lưu khi người dùng rời khỏi ô input (onBlur)
  const handleBlur = (e) => {
    const { name, value } = e.target;
    saveToBackend({ [name]: value });
  };

  // Kích hoạt ô chọn file ẩn khi bấm nút "Chọn ảnh"
  const handleTriggerFileSelect = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Xử lý khi người dùng chọn ảnh từ thiết bị và tự động upload luôn
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Image = reader.result;
        setFormData((prev) => ({
          ...prev,
          avatar: base64Image
        }));
        // Tự động lưu ảnh lên server ngay lập tức
        saveToBackend({}, file);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="card shadow-sm border p-4 mt-4 bg-white">
      {/* Tiêu đề mục */}
      <h4 className="fw-bold text-dark mb-3 border-bottom pb-2">
        Thông tin cá nhân
      </h4>

      <Form onSubmit={(e) => e.preventDefault()}>
        {/* KHUNG ẢNH ĐẠI DIỆN & MỤC TIÊU NGHỀ NGHIỆP */}
        <div className="d-flex gap-4 flex-wrap align-items-center mb-4 p-3 bg-light rounded border">
          <div className="text-center" style={{ width: "140px" }}>
            <div style={{ width: "120px", height: "120px" }} className="mx-auto mb-2 position-relative">
              {formData.avatar ? (
                <img
                  src={formData.avatar}
                  alt="Avatar"
                  width="100%"
                  height="100%"
                  className="rounded-pill avatar-img border border-primary"
                  style={{ objectFit: "cover" }}
                />
              ) : (
                <FaUser
                  className="rounded-pill text-bg-secondary p-2"
                  style={{ fontSize: "120px" }}
                />
              )}
            </div>

            {/* Input file ẩn */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              style={{ display: "none" }}
            />

            {/* Nút Chọn Ảnh từ máy tính */}
            <button
              type="button"
              className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1 mx-auto mt-2"
              onClick={handleTriggerFileSelect}
            >
              <FaCamera /> Chọn ảnh
            </button>
          </div>

          <div className="flex-grow-1">
            <Form.Group>
              <Form.Label className="fw-600 text-main">Mục tiêu nghề nghiệp</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                name="objective"
                placeholder="Nhập mục tiêu nghề nghiệp của bạn..."
                value={formData.objective}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            </Form.Group>
          </div>
        </div>

        {/* CÁC TRƯỜNG THÔNG TIN CHI TIẾT */}
        <div className="row g-3">
          <div className="col-md-6">
            <Form.Group>
              <Form.Label className="fw-600 text-secondary">Họ và đệm</Form.Label>
              <Form.Control
                type="text"
                name="lastname"
                placeholder="VD: Nguyễn Văn"
                value={formData.lastname}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            </Form.Group>
          </div>

          <div className="col-md-6">
            <Form.Group>
              <Form.Label className="fw-600 text-secondary">Tên</Form.Label>
              <Form.Control
                type="text"
                name="firstname"
                placeholder="VD: An"
                value={formData.firstname}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            </Form.Group>
          </div>

          <div className="col-md-6">
            <Form.Group>
              <Form.Label className="fw-600 text-secondary">Giới tính</Form.Label>
              <Form.Select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
              >
                <option value={0}>Nam</option>
                <option value={1}>Nữ</option>
              </Form.Select>
            </Form.Group>
          </div>

          <div className="col-md-6">
            <Form.Group>
              <Form.Label className="fw-600 text-secondary">Ngày sinh</Form.Label>
              <Form.Control
                type="date"
                name="dob"
                value={formData.dob}
                onChange={handleChange}
              />
            </Form.Group>
          </div>

          <div className="col-md-6">
            <Form.Group>
              <Form.Label className="fw-600 text-secondary">Số điện thoại</Form.Label>
              <Form.Control
                type="text"
                name="phone"
                placeholder="VD: 0912345678"
                value={formData.phone}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            </Form.Group>
          </div>

          <div className="col-md-6">
            <Form.Group>
              <Form.Label className="fw-600 text-secondary">Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                placeholder="VD: example@gmail.com"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            </Form.Group>
          </div>

          <div className="col-md-6">
            <Form.Group>
              <Form.Label className="fw-600 text-secondary">Địa chỉ</Form.Label>
              <Form.Control
                type="text"
                name="address"
                placeholder="VD: Quận Hải Châu, Đà Nẵng"
                value={formData.address}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            </Form.Group>
          </div>

          <div className="col-md-6">
            <Form.Group>
              <Form.Label className="fw-600 text-secondary">Liên kết (LinkedIn, Portfolio...)</Form.Label>
              <Form.Control
                type="text"
                name="link"
                placeholder="https://linkedin.com/in/..."
                value={formData.link}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            </Form.Group>
          </div>
        </div>
      </Form>
    </div>
  );
}