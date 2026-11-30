import Button from "react-bootstrap/Button";
import Stack from "react-bootstrap/Stack";
import Form from "react-bootstrap/Form";
import { useContext, useState } from "react";
import certificateApi from "../../../../../../api/certificate";
import dayjs from "dayjs";
import CertificateFormDialog from "./CertificateFormDialog";
import { CandidateContext } from "../../../layouts/CandidateLayout";

export default function Certificate() {
  const { certificates, setCertificates, getCertificates } =
    useContext(CandidateContext);
  const [actType, setActType] = useState("VIEW");
  const [current, setCurrent] = useState({});

  // State quản lý form thêm chứng chỉ trực tiếp ra ngoài
  const [newCert, setNewCert] = useState({
    name: "",
    receive_date: "",
    expire_date: "",
    image: ""
  });

  const handleDelete = async (id) => {
    let choice = window.confirm("Bạn có chắc muốn xóa Chứng chỉ này?");
    if (choice) {
      await certificateApi.destroy(id);
      let temp = certificates.filter((item) => {
        return item.id !== id;
      });
      setCertificates(temp);
    }
  };

  const handleEdit = (item) => {
    setActType("EDIT");
    setCurrent(item);
  };

  const handleInlineChange = (e) => {
    const { name, value } = e.target;
    setNewCert({ ...newCert, [name]: value });
  };

  // Hàm lưu trực tiếp chứng chỉ mới lên CSDL
  const handleSaveInline = async (e) => {
    e.preventDefault();
    if (!newCert.name) {
      alert("Vui lòng nhập tên chứng chỉ!");
      return;
    }
    try {
      const response = await certificateApi.create(newCert);
      
      if (getCertificates) {
        getCertificates();
      } else {
        setCertificates([...certificates, response.data || newCert]);
      }

      // Reset form về mặc định sau khi lưu thành công
      setNewCert({
        name: "",
        receive_date: "",
        expire_date: "",
        image: ""
      });
      alert("Thêm thông tin chứng chỉ thành công!");
    } catch (error) {
      console.error("Lỗi khi thêm chứng chỉ:", error);
      alert("Thêm thất bại, vui lòng thử lại.");
    }
  };

  return (
    <div className="card shadow-sm border p-4 mt-4 bg-white">
      {/* Tiêu đề mục hoàn toàn sạch bóng nút Thêm */}
      <h4 className="fw-bold text-dark mb-3 border-bottom pb-2">Chứng chỉ</h4>

      {/* 1. KHUNG THÊM MỚI CHỨNG CHỈ HIỂN THỊ TRỰC TIẾP RA NGOÀI */}
      <div className="card p-3 bg-light border mb-4">
        <h6 className="fw-bold text-main mb-3">Thêm mới thông tin chứng chỉ</h6>
        <Form onSubmit={handleSaveInline}>
          <div className="row g-2 mb-2">
            <div className="col-md-6">
              <Form.Group>
                <Form.Label className="small fw-500">Tên chứng chỉ</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  placeholder="VD: TOEIC 750, VSTEP B2, AWS Certified..."
                  value={newCert.name}
                  onChange={handleInlineChange}
                  required
                />
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group>
                <Form.Label className="small fw-500">Đường dẫn ảnh chứng chỉ (Link/URL)</Form.Label>
                <Form.Control
                  type="text"
                  name="image"
                  placeholder="https://example.com/image.jpg..."
                  value={newCert.image}
                  onChange={handleInlineChange}
                />
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group>
                <Form.Label className="small fw-500">Ngày cấp</Form.Label>
                <Form.Control
                  type="date"
                  name="receive_date"
                  value={newCert.receive_date}
                  onChange={handleInlineChange}
                />
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group>
                <Form.Label className="small fw-500">Ngày hết hạn (Nếu có)</Form.Label>
                <Form.Control
                  type="date"
                  name="expire_date"
                  value={newCert.expire_date}
                  onChange={handleInlineChange}
                />
              </Form.Group>
            </div>
          </div>

          {/* Nút lưu căn lề góc bên phải */}
          <div className="mt-3 text-end">
            <Button type="submit" variant="primary" size="sm" className="fw-bold px-4 bg-main border-0">
              Lưu chứng chỉ mới
            </Button>
          </div>
        </Form>
      </div>

      <h6 className="fw-bold text-secondary mb-2">Danh sách chứng chỉ đã lưu</h6>

      {/* 2. HIỂN THỊ DANH SÁCH CHỨNG CHỈ ĐÃ CÓ TRONG DATABASE */}
      {certificates?.map((item, index) => (
        <div key={index} className="mb-3">
          <hr />
          <div className="border-0 border-primary border-start ps-3 d-inline-block">
            <div className="fw-bold text-main">{item.name}</div>
            {item.receive_date && (
              <div>
                <span className="text-secondary ts-xs">
                  {dayjs(item.receive_date).format("DD/MM/YYYY")}
                  {item.expire_date &&
                    " - " + dayjs(item.expire_date).format("DD/MM/YYYY")}
                </span>
              </div>
            )}
            {item.image && (
              <a
                className="nav-link text-primary mt-1"
                href={item.image}
                target="_blank"
                rel="noreferrer"
              >
                <span className="ts-smd fw-500">Xem ảnh chứng chỉ</span>
              </a>
            )}
          </div>
          <div className="mt-2 float-md-end">
            <Stack direction="horizontal" gap={2}>
              <Button
                size="sm"
                variant="outline-primary"
                onClick={() => handleEdit(item)}
              >
                Sửa
              </Button>
              <Button
                size="sm"
                variant="outline-danger"
                onClick={() => handleDelete(item.id)}
              >
                Xóa
              </Button>
            </Stack>
          </div>
        </div>
      ))}

      {/* Dialog Sửa (Dùng khi bấm nút Sửa) */}
      {actType === "EDIT" && (
        <CertificateFormDialog
          actType={actType}
          setActType={setActType}
          current={current}
          getAll={getCertificates}
        />
      )}
    </div>
  );
}