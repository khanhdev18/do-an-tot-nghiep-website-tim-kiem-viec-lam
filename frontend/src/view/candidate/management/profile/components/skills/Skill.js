import Button from "react-bootstrap/Button";
import Stack from "react-bootstrap/Stack";
import Form from "react-bootstrap/Form";
import { useContext, useState } from "react";
import skillApi from "../../../../../../api/skill";
import SkillFormDialog from "./SkillFormDialog";
import { CandidateContext } from "../../../layouts/CandidateLayout";

export default function Skill() {
  const { skills, setSkills, getSkills } = useContext(CandidateContext);
  const [actType, setActType] = useState("VIEW");
  const [current, setCurrent] = useState({});

  // State quản lý danh sách các dòng kỹ năng chuẩn bị thêm mới (cho phép thêm nhiều dòng)
  const [skillFields, setSkillFields] = useState([
    { name: "", description: "", proficiency: 5 }
  ]);

  const handleDelete = async (id) => {
    let choice = window.confirm("Bạn có chắc muốn xóa Kỹ năng này?");
    if (choice) {
      await skillApi.destroy(id);
      let temp = skills.filter((item) => {
        return item.id !== id;
      });
      setSkills(temp);
    }
  };

  const handleEdit = (item) => {
    setActType("EDIT");
    setCurrent(item);
  };

  // Thay đổi giá trị của một dòng cụ thể trong danh sách form thêm
  const handleFieldChange = (index, e) => {
    const { name, value } = e.target;
    const list = [...skillFields];
    list[index][name] = value;
    setSkillFields(list);
  };

  // Thêm một dòng nhập mới
  const handleAddRow = () => {
    setSkillFields([...skillFields, { name: "", description: "", proficiency: 5 }]);
  };

  // Xóa một dòng nhập trong danh sách chuẩn bị
  const handleRemoveRow = (index) => {
    const list = [...skillFields];
    list.splice(index, 1);
    setSkillFields(list);
  };

  // Hàm lưu toàn bộ các kỹ năng mới lên CSDL
  const handleSaveAll = async (e) => {
    e.preventDefault();
    
    // Kiểm tra xem có dòng nào chưa nhập tên không
    for (let item of skillFields) {
      if (!item.name.trim()) {
        alert("Vui lòng nhập tên cho tất cả các kỹ năng trong danh sách thêm mới!");
        return;
      }
    }

    try {
      // Gửi lần lượt hoặc qua API batch tùy theo backend của bạn (ở đây dùng vòng lặp gọi create)
      for (let item of skillFields) {
        await skillApi.create(item);
      }

      if (getSkills) {
        getSkills();
      } else {
        // Fallback cập nhật state trực tiếp nếu không có hàm getSkills
        // Lấy lại danh sách từ server hoặc append vào
        window.location.reload(); 
      }

      // Reset form về 1 dòng mặc định sau khi lưu thành công
      setSkillFields([{ name: "", description: "", proficiency: 5 }]);
      alert("Thêm danh sách kỹ năng thành công!");
    } catch (error) {
      console.error("Lỗi khi thêm kỹ năng:", error);
      alert("Thêm thất bại, vui lòng thử lại.");
    }
  };

  return (
    <div className="card shadow-sm border p-4 mt-4 bg-white">
      {/* Tiêu đề mục */}
      <h4 className="fw-bold text-dark mb-3 border-bottom pb-2">Kỹ năng</h4>

      {/* 1. KHUNG THÊM MỚI NHIỀU KỸ NĂNG */}
      <div className="card p-3 bg-light border mb-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold text-main m-0">Thêm mới thông tin kỹ năng</h6>
          <Button
            type="button"
            variant="outline-success"
            size="sm"
            className="fw-bold"
            onClick={handleAddRow}
          >
            + Thêm dòng kỹ năng
          </Button>
        </div>

        <Form onSubmit={handleSaveAll}>
          {skillFields.map((field, index) => (
            <div key={index} className="row g-2 align-items-center mb-3 p-2 border rounded bg-white position-relative">
              <div className="col-md-4">
                <Form.Group>
                  <Form.Label className="small text-muted mb-1">Tên kỹ năng</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    placeholder="VD: Tiếng Anh, Tin học văn phòng..."
                    value={field.name}
                    onChange={(e) => handleFieldChange(index, e)}
                    required
                  />
                </Form.Group>
              </div>

              <div className="col-md-7">
                <Form.Group>
                  <Form.Label className="small text-muted mb-1">Mô tả chi tiết</Form.Label>
                  <Form.Control
                    type="text"
                    name="description"
                    placeholder="VD: - Sử dụng thành thạo Word, Excel..."
                    value={field.description}
                    onChange={(e) => handleFieldChange(index, e)}
                  />
                </Form.Group>
              </div>

              <div className="col-md-1 text-end mt-4">
                {skillFields.length > 1 && (
                  <Button
                    type="button"
                    variant="outline-danger"
                    size="sm"
                    onClick={() => handleRemoveRow(index)}
                    title="Xóa dòng này"
                  >
                    X
                  </Button>
                )}
              </div>
            </div>
          ))}

          {/* Nút lưu căn lề sang góc phải */}
          <div className="mt-3 text-end">
            <Button type="submit" variant="primary" size="sm" className="fw-bold px-4 bg-main border-0">
              Lưu tất cả kỹ năng mới
            </Button>
          </div>
        </Form>
      </div>

      <h6 className="fw-bold text-secondary mb-3">Danh sách kỹ năng đã lưu</h6>

      {/* 2. HIỂN THỊ DANH SÁCH KỸ NĂNG ĐÃ LƯU DẠNG 2 CỘT */}
      {skills?.map((item, index) => (
        <div key={index} className="mb-3">
          <hr />
          <div className="row align-items-start">
            {/* Cột trái: Tên kỹ năng */}
            <div className="col-md-4 fw-bold text-dark">
              {item.name}
            </div>
            
            {/* Cột phải: Mô tả chi tiết kỹ năng */}
            <div className="col-md-6 text-secondary">
              {item.description ? (
                <div className="whitespace-preline">{item.description}</div>
              ) : (
                <span className="text-muted fst-italic">Chưa có mô tả chi tiết</span>
              )}
            </div>

            {/* Cột nút Sửa / Xóa */}
            <div className="col-md-2 text-end">
              <Stack direction="horizontal" gap={2} className="justify-content-end">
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
        </div>
      ))}

      {/* Dialog Sửa (Dùng khi bấm nút Sửa) */}
      {actType !== "VIEW" && (
        <SkillFormDialog
          actType={actType}
          setActType={setActType}
          current={current}
          getAll={getSkills}
        />
      )}
    </div>
  );
}