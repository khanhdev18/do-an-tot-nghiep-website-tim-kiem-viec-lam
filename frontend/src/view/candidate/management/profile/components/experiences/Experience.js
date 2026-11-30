import Button from "react-bootstrap/Button";
import Stack from "react-bootstrap/Stack";
import Form from "react-bootstrap/Form";
import { useContext, useState } from "react";
import experienceApi from "../../../../../../api/experience";
import FrameLayout from "../frameLayout";
import dayjs from "dayjs";
import ExperienceFormDialog from "./ExperienceFormDialog";
import { CandidateContext } from "../../../layouts/CandidateLayout";
import { AiOutlinePlus, AiOutlineDelete } from "react-icons/ai";

export default function Experience() {
  const { experiences, setExperiences, getExperiences } =
    useContext(CandidateContext);
  const [actType, setActType] = useState("VIEW");
  const [current, setCurrent] = useState({});

  // State danh sách các mục kinh nghiệm đang tạo / sửa trực tiếp
  const [draftExperiences, setDraftExperiences] = useState([
    {
      id: Date.now(),
      name: "",
      company: "",
      start_date: "",
      end_date: "",
      description: ""
    }
  ]);

  // Hàm thêm một dòng Kinh nghiệm mới vào danh sách
  const handleAddMoreExperience = () => {
    setDraftExperiences([
      ...draftExperiences,
      {
        id: Date.now() + Math.random(),
        name: "",
        company: "",
        start_date: "",
        end_date: "",
        description: ""
      }
    ]);
  };

  // Hàm xóa một dòng khỏi danh sách đang tạo
  const handleRemoveDraft = (id) => {
    if (draftExperiences.length === 1) {
      setDraftExperiences([
        {
          id: Date.now(),
          name: "",
          company: "",
          start_date: "",
          end_date: "",
          description: ""
        }
      ]);
      return;
    }
    setDraftExperiences(draftExperiences.filter((item) => item.id !== id));
  };

  // Cập nhật giá trị khi nhập trên từng dòng kinh nghiệm
  const handleDraftChange = (index, field, value) => {
    const updated = [...draftExperiences];
    updated[index][field] = value;
    setDraftExperiences(updated);
  };

  // Hàm lưu toàn bộ các kinh nghiệm vừa thêm lên CSDL
  const handleSaveAllDrafts = async () => {
    const validItems = draftExperiences.filter(
      (item) => item.name.trim() !== "" || item.company.trim() !== ""
    );

    if (validItems.length === 0) {
      alert("Vui lòng nhập ít nhất thông tin tên công ty hoặc vị trí công việc!");
      return;
    }

    try {
      for (let item of validItems) {
        await experienceApi.create(item);
      }

      if (getExperiences) {
        getExperiences();
      }

      setDraftExperiences([
        {
          id: Date.now(),
          name: "",
          company: "",
          start_date: "",
          end_date: "",
          description: ""
        }
      ]);
      alert("Lưu danh sách kinh nghiệm thành công!");
    } catch (error) {
      console.error("Lỗi khi lưu kinh nghiệm:", error);
      alert("Có lỗi xảy ra khi lưu kinh nghiệm, vui lòng thử lại!");
    }
  };

  const handleDelete = async (id) => {
    let choice = window.confirm("Bạn có chắc muốn xóa Kinh nghiệm việc làm này?");
    if (choice) {
      await experienceApi.destroy(id);
      let temp = experiences.filter((item) => item.id !== id);
      setExperiences(temp);
    }
  };

  const handleEdit = (item) => {
    setActType("EDIT");
    setCurrent(item);
  };

  return (
    <FrameLayout
      title="Kinh nghiệm việc làm"
      hasaddbtn={false}
      className="mt-4"
      setActType={setActType}
    >
      {/* KHUNG SOẠN THẢO THÊM NHIỀU KINH NGHIỆM */}
      <div className="card p-4 bg-white border shadow-sm mb-4 rounded-3">
        <div className="d-flex justify-content-between align-items-center pb-2 mb-3 border-bottom border-dark border-2">
          <h6 className="fw-bold text-uppercase m-0 text-dark" style={{ letterSpacing: "0.5px" }}>
            KINH NGHIỆM LÀM VIỆC
          </h6>
          <Stack direction="horizontal" gap={2}>
            <Button
              variant="primary"
              size="sm"
              className="fw-bold px-3 d-flex align-items-center gap-1 bg-main border-0"
              onClick={handleAddMoreExperience}
            >
              <AiOutlinePlus /> Thêm
            </Button>
          </Stack>
        </div>

        {/* Danh sách các thẻ nhập kinh nghiệm */}
        <div className="d-flex flex-column gap-3">
          {draftExperiences.map((item, index) => (
            <div key={item.id} className="p-3 border rounded bg-light position-relative">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="badge bg-secondary">Mục #{index + 1}</span>
                <Button
                  variant="outline-danger"
                  size="sm"
                  className="py-0 px-2 fs-7"
                  onClick={() => handleRemoveDraft(item.id)}
                >
                  <AiOutlineDelete /> Xóa
                </Button>
              </div>

              <div className="row g-2">
                <div className="col-md-6">
                  <Form.Control
                    type="text"
                    size="sm"
                    placeholder="Tên công ty (VD: CÔNG TY TNHH ABC)..."
                    value={item.company}
                    onChange={(e) => handleDraftChange(index, "company", e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <Form.Control
                    type="text"
                    size="sm"
                    placeholder="Vị trí công việc (VD: Developer, Tester)..."
                    value={item.name}
                    onChange={(e) => handleDraftChange(index, "name", e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <Form.Control
                    type="date"
                    size="sm"
                    value={item.start_date}
                    onChange={(e) => handleDraftChange(index, "start_date", e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <Form.Control
                    type="date"
                    size="sm"
                    value={item.end_date}
                    onChange={(e) => handleDraftChange(index, "end_date", e.target.value)}
                  />
                </div>
                <div className="col-12">
                  <Form.Control
                    as="textarea"
                    rows={2}
                    size="sm"
                    placeholder="Mô tả kinh nghiệm làm việc của bạn (Nhiệm vụ chính, kết quả đạt được)..."
                    value={item.description}
                    onChange={(e) => handleDraftChange(index, "description", e.target.value)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 text-end">
          <Button variant="primary" className="fw-bold px-4 bg-main border-0" onClick={handleSaveAllDrafts}>
            Lưu danh sách kinh nghiệm
          </Button>
        </div>
      </div>

      {/* DANH SÁCH KINH NGHIỆM ĐÃ LƯU TRONG DATABASE */}
      <h6 className="fw-bold text-secondary mb-2">Kinh nghiệm làm việc đã lưu</h6>

      {experiences?.map((item, index) => (
        <div key={index} className="mb-3">
          <hr />
          <div className="border-0 border-primary border-start ps-3 d-inline-block">
            <div className="fw-bold text-main">{item.name}</div>
            <div className="text-secondary ts-smd fw-500">{item.company}</div>
            {item.start_date || item.end_date ? (
              <div>
                <span className="text-secondary ts-xs">
                  {item.start_date ? dayjs(item.start_date).format("MM/YYYY") : ""} -{" "}
                  {item.end_date ? dayjs(item.end_date).format("MM/YYYY") : "Hiện tại"}
                </span>
              </div>
            ) : null}
            <div className="ts-smd mt-1">
              <span>Mô tả:</span>
              <span className="text-secondary whitespace-preline">{" " + item.description}</span>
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

      {/* Dialog Sửa (Đã fix chuẩn cú pháp JSX) */}
      {actType === "EDIT" && (
        <ExperienceFormDialog
          actType={actType}
          setActType={setActType}
          current={current}
          getAll={getExperiences}
        />
      )}
    </FrameLayout>
  );
}