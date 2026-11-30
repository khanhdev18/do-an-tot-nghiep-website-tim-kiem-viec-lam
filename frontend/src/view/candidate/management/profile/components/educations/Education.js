import Button from "react-bootstrap/Button";
import Stack from "react-bootstrap/Stack";
import Form from "react-bootstrap/Form";
import { useContext, useState } from "react";
import educationApi from "../../../../../../api/education";
import FrameLayout from "../frameLayout";
import dayjs from "dayjs";
import EducationFormDialog from "./EducationFormDialog";
import { CandidateContext } from "../../../layouts/CandidateLayout";

export default function Education() {
  const { educations, setEducations, getEducations } =
    useContext(CandidateContext);
  const [actType, setActType] = useState("VIEW");
  const [current, setCurrent] = useState({});

  // State quản lý form thêm trực tiếp
  const [newEdu, setNewEdu] = useState({
    school: "",
    major: "",
    start_date: "",
    end_date: "",
    description: ""
  });

  const handleDelete = async (id) => {
    let choice = window.confirm("Bạn có chắc muốn xóa Thông tin học vấn này?");
    if (choice) {
      await educationApi.destroy(id);
      let temp = educations.filter((item) => {
        return item.id !== id;
      });
      setEducations(temp);
    }
  };

  const handleEdit = (item) => {
    setActType("EDIT");
    setCurrent(item);
  };

  const handleInlineChange = (e) => {
    const { name, value } = e.target;
    setNewEdu({ ...newEdu, [name]: value });
  };

  // Hàm lưu trực tiếp dữ liệu học vấn mới lên CSDL
  const handleSaveInline = async (e) => {
    e.preventDefault();
    if (!newEdu.school) {
      alert("Vui lòng nhập tên trường học!");
      return;
    }
    try {
      const response = await educationApi.create(newEdu);
      
      if (getEducations) {
        getEducations();
      } else {
        setEducations([...educations, response.data || newEdu]);
      }

      // Reset form sau khi lưu thành công
      setNewEdu({ school: "", major: "", start_date: "", end_date: "", description: "" });
      alert("Thêm thông tin học vấn thành công!");
    } catch (error) {
      console.error("Lỗi khi thêm học vấn:", error);
      alert("Thêm thất bại, vui lòng thử lại.");
    }
  };

  return (
    <FrameLayout
      title="Thông tin học vấn"
      hasaddbtn={false}
      className="mt-4"
      setActType={setActType}
    >
      {/* KHUNG THÊM MỚI HỌC VẤN */}
      <div className="card p-3 bg-light border mb-4">
        <h6 className="fw-bold text-main mb-3">Thêm mới thông tin học vấn</h6>
        <Form onSubmit={handleSaveInline}>
          <div className="row g-2 mb-2">
            <div className="col-md-6">
              <Form.Control
                type="text"
                name="school"
                placeholder="Tên trường (VD: Đại học Kiến trúc Đà Nẵng)"
                value={newEdu.school}
                onChange={handleInlineChange}
                required
              />
            </div>
            <div className="col-md-6">
              <Form.Control
                type="text"
                name="major"
                placeholder="Chuyên ngành (VD: Công nghệ thông tin)"
                value={newEdu.major}
                onChange={handleInlineChange}
              />
            </div>
            <div className="col-md-6">
              <Form.Control
                type="date"
                name="start_date"
                value={newEdu.start_date}
                onChange={handleInlineChange}
              />
            </div>
            <div className="col-md-6">
              <Form.Control
                type="date"
                name="end_date"
                value={newEdu.end_date}
                onChange={handleInlineChange}
              />
            </div>
            <div className="col-12">
              <Form.Control
                as="textarea"
                rows={2}
                name="description"
                placeholder="Mô tả (Môn học, thành tích...)"
                value={newEdu.description}
                onChange={handleInlineChange}
              />
            </div>
          </div>
          
          {/* Đã căn nút sang góc phải (text-end / justify-content-end) */}
          <div className="mt-3 text-end">
            <Button type="submit" variant="primary" size="sm" className="fw-bold px-4 bg-main border-0">
              Lưu học vấn mới
            </Button>
          </div>
        </Form>
      </div>

      <h6 className="fw-bold text-secondary mb-2">Danh sách học vấn đã lưu</h6>

      {/* HIỂN THỊ DANH SÁCH HỌC VẤN HIỆN CÓ */}
      {educations?.map((item, index) => (
        <div key={index} className="mb-3">
          <hr />
          <div className="border-0 border-primary border-start ps-3 d-inline-block">
            <div className="fw-bold text-main">{item.school}</div>
            {item.start_date || item.end_date ? (
              <div>
                <span className="text-secondary" style={{ fontSize: "13px" }}>
                  {item.start_date ? dayjs(item.start_date).format("DD/MM/YYYY") : ""} -{" "}
                  {item.end_date ? dayjs(item.end_date).format("DD/MM/YYYY") : ""}
                </span>
              </div>
            ) : null}
            {item.major && (
              <div style={{ fontSize: "15px" }}>
                Chuyên ngành:
                <span className="text-secondary">{" " + item.major}</span>
              </div>
            )}
            <div style={{ fontSize: "15px" }}>
              Mô tả:
              <span className="text-secondary">{" " + item.description}</span>
            </div>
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
        <EducationFormDialog
          actType={actType}
          setActType={setActType}
          current={current}
          getAllEducations={getEducations}
        />
      )}
    </FrameLayout>
  );
}