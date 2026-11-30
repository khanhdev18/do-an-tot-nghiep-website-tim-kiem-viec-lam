import Button from "react-bootstrap/Button";
import Stack from "react-bootstrap/Stack";
import Form from "react-bootstrap/Form";
import { useContext, useState } from "react";
import activityApi from "../../../../../../api/activity";
import dayjs from "dayjs";
import ActivityFormDialog from "./ActivityFormDialog";
import { CandidateContext } from "../../../layouts/CandidateLayout";

export default function Activity() {
  const { activities, setActivities, getActivities } =
    useContext(CandidateContext);
  const [actType, setActType] = useState("VIEW");
  const [current, setCurrent] = useState({});

  // State quản lý form thêm mới hoạt động trực tiếp ra ngoài
  const [newAct, setNewAct] = useState({
    organization: "",
    role: "",
    start_date: "",
    end_date: "",
    is_present: false,
    link: "",
    description: ""
  });

  const handleDelete = async (id) => {
    let choice = window.confirm("Bạn có chắc muốn xóa Hoạt động này?");
    if (choice) {
      await activityApi.destroy(id);
      let temp = activities.filter((item) => {
        return item.id !== id;
      });
      setActivities(temp);
    }
  };

  const handleEdit = (item) => {
    setActType("EDIT");
    setCurrent(item);
  };

  const handleInlineChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewAct({
      ...newAct,
      [name]: type === "checkbox" ? checked : value
    });
  };

  // Hàm lưu trực tiếp hoạt động mới lên CSDL
  const handleSaveInline = async (e) => {
    e.preventDefault();
    if (!newAct.organization) {
      alert("Vui lòng nhập tên tổ chức hoặc tên hoạt động!");
      return;
    }
    try {
      const response = await activityApi.create(newAct);

      if (getActivities) {
        getActivities();
      } else {
        setActivities([...activities, response.data || newAct]);
      }

      // Reset form về mặc định sau khi lưu thành công
      setNewAct({
        organization: "",
        role: "",
        start_date: "",
        end_date: "",
        is_present: false,
        link: "",
        description: ""
      });
      alert("Thêm thông tin hoạt động thành công!");
    } catch (error) {
      console.error("Lỗi khi thêm hoạt động:", error);
      alert("Thêm thất bại, vui lòng thử lại.");
    }
  };

  return (
    <div className="card shadow-sm border p-4 mt-4 bg-white">
      {/* Tiêu đề mục hoàn toàn sạch bóng nút Thêm dư thừa */}
      <h4 className="fw-bold text-dark mb-3 border-bottom pb-2">Hoạt động</h4>

      {/* 1. KHUNG THÊM MỚI HOẠT ĐỘNG HIỂN THỊ TRỰC TIẾP RA NGOÀI */}
      <div className="card p-3 bg-light border mb-4">
        <h6 className="fw-bold text-main mb-3">Thêm mới thông tin hoạt động</h6>
        <Form onSubmit={handleSaveInline}>
          <div className="row g-2 mb-2">
            <div className="col-md-6">
              <Form.Group>
                <Form.Label className="small fw-500">Tên tổ chức / Hoạt động</Form.Label>
                <Form.Control
                  type="text"
                  name="organization"
                  placeholder="VD: CLB Tin Học, Tiếp Sức Mùa Thi..."
                  value={newAct.organization}
                  onChange={handleInlineChange}
                  required
                />
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group>
                <Form.Label className="small fw-500">Vai trò</Form.Label>
                <Form.Control
                  type="text"
                  name="role"
                  placeholder="VD: Thành viên, Trưởng ban tổ chức..."
                  value={newAct.role}
                  onChange={handleInlineChange}
                />
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group>
                <Form.Label className="small fw-500">Ngày bắt đầu</Form.Label>
                <Form.Control
                  type="date"
                  name="start_date"
                  value={newAct.start_date}
                  onChange={handleInlineChange}
                />
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group>
                <Form.Label className="small fw-500">Ngày kết thúc</Form.Label>
                <Form.Control
                  type="date"
                  name="end_date"
                  value={newAct.end_date}
                  onChange={handleInlineChange}
                  disabled={newAct.is_present}
                />
                <Form.Check
                  type="checkbox"
                  label="Đang tham gia (Hiện tại)"
                  name="is_present"
                  className="mt-1 small"
                  checked={newAct.is_present}
                  onChange={handleInlineChange}
                />
              </Form.Group>
            </div>
            <div className="col-12">
              <Form.Group>
                <Form.Label className="small fw-500">Liên kết (Link/URL nếu có)</Form.Label>
                <Form.Control
                  type="text"
                  name="link"
                  placeholder="https://facebook.com/clb..."
                  value={newAct.link}
                  onChange={handleInlineChange}
                />
              </Form.Group>
            </div>
            <div className="col-12">
              <Form.Group>
                <Form.Label className="small fw-500">Mô tả hoạt động</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  name="description"
                  placeholder="Nhiệm vụ, đóng góp và kết quả đạt được..."
                  value={newAct.description}
                  onChange={handleInlineChange}
                />
              </Form.Group>
            </div>
          </div>

          {/* Nút lưu căn lề góc bên phải */}
          <div className="mt-3 text-end">
            <Button type="submit" variant="primary" size="sm" className="fw-bold px-4 bg-main border-0">
              Lưu hoạt động mới
            </Button>
          </div>
        </Form>
      </div>

      <h6 className="fw-bold text-secondary mb-2">Danh sách hoạt động đã lưu</h6>

      {/* 2. HIỂN THỊ DANH SÁCH HOẠT ĐỘNG ĐÃ CÓ TRONG DATABASE */}
      {activities?.map((item, index) => (
        <div key={index} className="mb-3">
          <hr />
          <div className="border-0 border-primary border-start ps-3 d-inline-block">
            <div className="fw-bold text-main">{item.organization}</div>
            {item.role && <div className="ts-smd text-secondary fw-500">{item.role}</div>}
            {item.start_date && (
              <div>
                <span className="text-secondary ts-xs">
                  {dayjs(item.start_date).format("DD/MM/YYYY")} -{" "}
                  {!item.is_present
                    ? item.end_date
                      ? dayjs(item.end_date).format("DD/MM/YYYY")
                      : ""
                    : "Hiện tại"}
                </span>
              </div>
            )}
            <div className="ts-smd mt-1">
              {item.link && (
                <div>
                  <b>Link:</b>{" "}
                  <a href={item.link} target="_blank" rel="noreferrer" className="text-decoration-none">
                    {item.link}
                  </a>
                </div>
              )}
              {item.description && (
                <div>
                  <b>Mô tả:</b>
                  <span className="text-secondary whitespace-preline"> {" " + item.description}</span>
                </div>
              )}
            </div>
          </div>
          <div className="mt-2 float-lg-end">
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
        <ActivityFormDialog
          actType={actType}
          setActType={setActType}
          current={current}
          getAll={getActivities}
        />
      )}
    </div>
  );
}