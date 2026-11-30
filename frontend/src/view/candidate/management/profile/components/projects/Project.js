import Button from "react-bootstrap/Button";
import Stack from "react-bootstrap/Stack";
import Form from "react-bootstrap/Form";
import { useContext, useState } from "react";
import dayjs from "dayjs";
import projectApi from "../../../../../../api/project";
import ProjectFormDialog from "./ProjectFormDialog";
import { CandidateContext } from "../../../layouts/CandidateLayout";

export default function Project() {
  const { projects, setProjects, getProjects } = useContext(CandidateContext);
  const [actType, setActType] = useState("VIEW");
  const [current, setCurrent] = useState({});

  // State quản lý form thêm mới dự án hiển thị trực tiếp ra ngoài
  const [newPrj, setNewPrj] = useState({
    name: "",
    company: "",
    prj_type: "cá nhân",
    start_date: "",
    end_date: "",
    role: "",
    technologies: "",
    link: "",
    description: ""
  });

  const handleDelete = async (id) => {
    let choice = window.confirm("Bạn có chắc muốn xóa Dự án này?");
    if (choice) {
      await projectApi.destroy(id);
      let temp = projects.filter((item) => {
        return item.id !== id;
      });
      setProjects(temp);
    }
  };

  const handleEdit = (item) => {
    setActType("EDIT");
    setCurrent(item);
  };

  const handleInlineChange = (e) => {
    const { name, value } = e.target;
    setNewPrj({ ...newPrj, [name]: value });
  };

  // Hàm lưu trực tiếp thông tin dự án mới lên CSDL
  const handleSaveInline = async (e) => {
    e.preventDefault();
    if (!newPrj.name) {
      alert("Vui lòng nhập tên dự án!");
      return;
    }
    try {
      const response = await projectApi.create(newPrj);

      if (getProjects) {
        getProjects();
      } else {
        setProjects([...projects, response.data || newPrj]);
      }

      // Reset form về mặc định sau khi lưu thành công
      setNewPrj({
        name: "",
        company: "",
        prj_type: "cá nhân",
        start_date: "",
        end_date: "",
        role: "",
        technologies: "",
        link: "",
        description: ""
      });
      alert("Thêm thông tin dự án thành công!");
    } catch (error) {
      console.error("Lỗi khi thêm dự án:", error);
      alert("Thêm thất bại, vui lòng thử lại.");
    }
  };

  return (
    <div className="card shadow-sm border p-4 mt-4 bg-white">
      {/* Tiêu đề mục sạch bóng nút Thêm */}
      <h4 className="fw-bold text-dark mb-3 border-bottom pb-2">Dự án</h4>

      {/* 1. KHUNG THÊM MỚI DỰ ÁN HIỂN THỊ TRỰC TIẾP RA NGOÀI */}
      <div className="card p-3 bg-light border mb-4">
        <h6 className="fw-bold text-main mb-3">Thêm mới thông tin dự án</h6>
        <Form onSubmit={handleSaveInline}>
          <div className="row g-2 mb-2">
            <div className="col-md-6">
              <Form.Group>
                <Form.Label className="small fw-500">Tên dự án</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  placeholder="VD: Website Tuyển dụng, App Bán sách..."
                  value={newPrj.name}
                  onChange={handleInlineChange}
                  required
                />
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group>
                <Form.Label className="small fw-500">Loại dự án</Form.Label>
                <Form.Select
                  name="prj_type"
                  value={newPrj.prj_type}
                  onChange={handleInlineChange}
                >
                  <option value="cá nhân">Cá nhân</option>
                  <option value="nhóm">Nhóm</option>
                </Form.Select>
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group>
                <Form.Label className="small fw-500">Thời gian bắt đầu</Form.Label>
                <Form.Control
                  type="date"
                  name="start_date"
                  value={newPrj.start_date}
                  onChange={handleInlineChange}
                />
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group>
                <Form.Label className="small fw-500">Thời gian kết thúc</Form.Label>
                <Form.Control
                  type="date"
                  name="end_date"
                  value={newPrj.end_date}
                  onChange={handleInlineChange}
                />
              </Form.Group>
            </div>
            <div className="col-md-4">
              <Form.Group>
                <Form.Label className="small fw-500">Vai trò</Form.Label>
                <Form.Control
                  type="text"
                  name="role"
                  placeholder="VD: Leader, Frontend Dev..."
                  value={newPrj.role}
                  onChange={handleInlineChange}
                />
              </Form.Group>
            </div>
            <div className="col-md-4">
              <Form.Group>
                <Form.Label className="small fw-500">Công nghệ sử dụng</Form.Label>
                <Form.Control
                  type="text"
                  name="technologies"
                  placeholder="VD: ReactJS, Laravel, MySQL..."
                  value={newPrj.technologies}
                  onChange={handleInlineChange}
                />
              </Form.Group>
            </div>
            <div className="col-md-4">
              <Form.Group>
                <Form.Label className="small fw-500">Liên kết tới dự án</Form.Label>
                <Form.Control
                  type="text"
                  name="link"
                  placeholder="https://github.com/..."
                  value={newPrj.link}
                  onChange={handleInlineChange}
                />
              </Form.Group>
            </div>
            <div className="col-12">
              <Form.Group>
                <Form.Label className="small fw-500">Mô tả dự án</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="description"
                  placeholder="Nhập mô tả chi tiết về dự án..."
                  value={newPrj.description}
                  onChange={handleInlineChange}
                />
              </Form.Group>
            </div>
          </div>

          {/* Nút lưu căn lề góc bên phải đồng bộ */}
          <div className="mt-3 text-end">
            <Button type="submit" variant="primary" size="sm" className="fw-bold px-4 bg-main border-0">
              Lưu dự án mới
            </Button>
          </div>
        </Form>
      </div>

      <h6 className="fw-bold text-secondary mb-2">Danh sách dự án đã lưu</h6>

      {/* 2. HIỂN THỊ DANH SÁCH DỰ ÁN ĐÃ CÓ (GIỮ NGUYÊN BỐ CỤC NỀN GỐC) */}
      {projects?.map((item, index) => (
        <div key={index} className="mb-3">
          <hr />
          <div className="border-0 border-success border-start ps-3 d-inline-block">
            <div className="fw-bold">{item.name}</div>
            {item.company && <div className="text-secondary ts-smd">{item.company}</div>}
            {(item.start_date || item.end_date) && (
              <div>
                <span className="text-secondary ts-xs">
                  {item.start_date ? dayjs(item.start_date).format("DD/MM/YYYY") : ""} -{" "}
                  {item.end_date ? dayjs(item.end_date).format("DD/MM/YYYY") : ""}
                </span>
              </div>
            )}
            <div className="ts-smd">
              <div className="text-secondary">{"Project " + (item.prj_type || "cá nhân")}</div>
              {item.role && (
                <div>
                  Vai trò: <span className="text-secondary">{item.role}</span>
                </div>
              )}
              {item.link && (
                <div>
                  Link:{" "}
                  <a href={item.link} target="_blank" rel="noreferrer" className="text-decoration-none">
                    {item.link}
                  </a>
                </div>
              )}
              {item.technologies && (
                <div>
                  Công nghệ: <span className="text-secondary">{item.technologies}</span>
                </div>
              )}
            </div>
            {item.description && (
              <div className="ts-smd mt-1">
                <span>Mô tả:</span>
                <span className="text-secondary whitespace-preline">{" " + item.description}</span>
              </div>
            )}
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
      {actType !== "VIEW" && (
        <ProjectFormDialog
          actType={actType}
          setActType={setActType}
          current={current}
          getAll={getProjects}
        />
      )}
    </div>
  );
}