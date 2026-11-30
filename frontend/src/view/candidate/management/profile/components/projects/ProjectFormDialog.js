import Button from "react-bootstrap/Button";
import Stack from "react-bootstrap/Stack";
import Form from "react-bootstrap/Form";
import { useContext, useState } from "react";
import projectApi from "../../../../../../api/project";
import dayjs from "dayjs";
import ProjectFormDialog from "./ProjectFormDialog";
import { CandidateContext } from "../../../layouts/CandidateLayout";

export default function Project() {
  const { projects, setProjects, getProjects } =
    useContext(CandidateContext);
  const [actType, setActType] = useState("VIEW");
  const [current, setCurrent] = useState({});

  // State quản lý form thêm mới dự án hiển thị trực tiếp ra ngoài
  const [newPrj, setNewPrj] = useState({
    name: "",
    prj_type: "cá nhân",
    start_date: "",
    end_date: "",
    role: "",
    technologies: "",
    link: "",
    description: ""
  });

  const handleDelete = async (id) => {
    let choice = window.confirm("Bạn có chắc muốn xóa Thông tin dự án này?");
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
      {/* Tiêu đề mục giống FrameLayout nhưng hoàn toàn sạch bóng nút Thêm */}
      <h4 className="fw-bold text-dark mb-3 border-bottom pb-2">Dự án</h4>

      {/* 1. KHUNG THÊM MỚI DỰ ÁN HIỂN THỊ TRỰC TIẾP RA NGOÀI */}
      <div className="card p-3 bg-light border mb-4">
        <h6 className="fw-bold text-main mb-3">Thêm mới thông tin dự án</h6>
        <Form onSubmit={handleSaveInline}>
          <div className="row g-2 mb-2">
            <div className="col-md-6">
              <Form.Control
                type="text"
                name="name"
                placeholder="Tên dự án (VD: Website Tuyển dụng, App Bán sách...)"
                value={newPrj.name}
                onChange={handleInlineChange}
                required
              />
            </div>
            <div className="col-md-6">
              <Form.Select
                name="prj_type"
                value={newPrj.prj_type}
                onChange={handleInlineChange}
              >
                <option value="cá nhân">Cá nhân</option>
                <option value="nhóm">Nhóm</option>
              </Form.Select>
            </div>
            <div className="col-md-6">
              <Form.Control
                type="date"
                name="start_date"
                value={newPrj.start_date}
                onChange={handleInlineChange}
              />
            </div>
            <div className="col-md-6">
              <Form.Control
                type="date"
                name="end_date"
                value={newPrj.end_date}
                onChange={handleInlineChange}
              />
            </div>
            <div className="col-md-4">
              <Form.Control
                type="text"
                name="role"
                placeholder="Vai trò (VD: Leader, Developer...)"
                value={newPrj.role}
                onChange={handleInlineChange}
              />
            </div>
            <div className="col-md-4">
              <Form.Control
                type="text"
                name="technologies"
                placeholder="Công nghệ (VD: ReactJS, Laravel, Flutter...)"
                value={newPrj.technologies}
                onChange={handleInlineChange}
              />
            </div>
            <div className="col-md-4">
              <Form.Control
                type="text"
                name="link"
                placeholder="Liên kết dự án / Github link..."
                value={newPrj.link}
                onChange={handleInlineChange}
              />
            </div>
            <div className="col-12">
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                placeholder="Mô tả chi tiết dự án và các chức năng chính đã phát triển..."
                value={newPrj.description}
                onChange={handleInlineChange}
              />
            </div>
          </div>

          {/* Nút lưu căn lề góc bên phải */}
          <div className="mt-3 text-end">
            <Button type="submit" variant="primary" size="sm" className="fw-bold px-4 bg-main border-0">
              Lưu dự án mới
            </Button>
          </div>
        </Form>
      </div>

      <h6 className="fw-bold text-secondary mb-2">Danh sách dự án đã lưu</h6>

      {/* 2. HIỂN THỊ DANH SÁCH DỰ ÁN ĐÃ CÓ TRONG DATABASE */}
      {projects?.map((item, index) => (
        <div key={index} className="mb-3">
          <hr />
          <div className="border-0 border-primary border-start ps-3 d-inline-block">
            <div className="fw-bold text-main">
              {item.name} <span className="badge bg-secondary ms-2">{item.prj_type}</span>
            </div>
            {item.start_date || item.end_date ? (
              <div>
                <span className="text-secondary" style={{ fontSize: "13px" }}>
                  {item.start_date ? dayjs(item.start_date).format("DD/MM/YYYY") : ""} -{" "}
                  {item.end_date ? dayjs(item.end_date).format("DD/MM/YYYY") : ""}
                </span>
              </div>
            ) : null}
            {item.role && (
              <div style={{ fontSize: "14px" }}>
                <b>Vai trò:</b> <span className="text-secondary">{item.role}</span>
              </div>
            )}
            {item.technologies && (
              <div style={{ fontSize: "14px" }}>
                <b>Công nghệ:</b> <span className="text-secondary">{item.technologies}</span>
              </div>
            )}
            {item.link && (
              <div style={{ fontSize: "14px" }}>
                <b>Link:</b>{" "}
                <a href={item.link} target="_blank" rel="noreferrer" className="text-decoration-none">
                  {item.link}
                </a>
              </div>
            )}
            <div style={{ fontSize: "14px" }} className="mt-1">
              <b>Mô tả:</b> <span className="text-secondary whitespace-preline">{" " + item.description}</span>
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