import Button from "react-bootstrap/Button";
import Stack from "react-bootstrap/Stack";
import Form from "react-bootstrap/Form";
import { useContext, useState } from "react";
import prizeApi from "../../../../../../api/prize";
import dayjs from "dayjs";
import PrizeFormDialog from "./PrizeFormDialog";
import { CandidateContext } from "../../../layouts/CandidateLayout";

export default function Prize() {
  const { prizes, setPrizes, getPrizes } = useContext(CandidateContext);
  const [actType, setActType] = useState("VIEW");
  const [current, setCurrent] = useState({});

  // State quản lý form thêm mới giải thưởng trực tiếp ra ngoài
  const [newPrize, setNewPrize] = useState({
    name: "",
    receive_date: "",
    image: ""
  });

  const handleDelete = async (id) => {
    let choice = window.confirm("Bạn có chắc muốn xóa Giải thưởng này?");
    if (choice) {
      await prizeApi.destroy(id);
      let temp = prizes.filter((item) => {
        return item.id !== id;
      });
      setPrizes(temp);
    }
  };

  const handleEdit = (item) => {
    setActType("EDIT");
    setCurrent(item);
  };

  const handleInlineChange = (e) => {
    const { name, value } = e.target;
    setNewPrize({ ...newPrize, [name]: value });
  };

  // Hàm lưu trực tiếp giải thưởng mới lên CSDL
  const handleSaveInline = async (e) => {
    e.preventDefault();
    if (!newPrize.name) {
      alert("Vui lòng nhập tên giải thưởng!");
      return;
    }
    try {
      const response = await prizeApi.create(newPrize);

      if (getPrizes) {
        getPrizes();
      } else {
        setPrizes([...prizes, response.data || newPrize]);
      }

      // Reset form về mặc định sau khi lưu thành công
      setNewPrize({
        name: "",
        receive_date: "",
        image: ""
      });
      alert("Thêm thông tin giải thưởng thành công!");
    } catch (error) {
      console.error("Lỗi khi thêm giải thưởng:", error);
      alert("Thêm thất bại, vui lòng thử lại.");
    }
  };

  return (
    <div className="card shadow-sm border p-4 mt-4 bg-white">
      {/* Tiêu đề mục sạch bóng nút Thêm */}
      <h4 className="fw-bold text-dark mb-3 border-bottom pb-2">Giải thưởng</h4>

      {/* 1. KHUNG THÊM MỚI GIẢI THƯỞNG HIỂN THỊ TRỰC TIẾP RA NGOÀI */}
      <div className="card p-3 bg-light border mb-4">
        <h6 className="fw-bold text-main mb-3">Thêm mới thông tin giải thưởng</h6>
        <Form onSubmit={handleSaveInline}>
          <div className="row g-2 mb-2">
            <div className="col-md-6">
              <Form.Group>
                <Form.Label className="small fw-500">Tên giải thưởng</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  placeholder="VD: Giải nhất Hackathon 2026, Sinh viên 5 tốt..."
                  value={newPrize.name}
                  onChange={handleInlineChange}
                  required
                />
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group>
                <Form.Label className="small fw-500">Đường dẫn ảnh (Link/URL)</Form.Label>
                <Form.Control
                  type="text"
                  name="image"
                  placeholder="https://example.com/prize.jpg..."
                  value={newPrize.image}
                  onChange={handleInlineChange}
                />
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group>
                <Form.Label className="small fw-500">Ngày nhận</Form.Label>
                <Form.Control
                  type="date"
                  name="receive_date"
                  value={newPrize.receive_date}
                  onChange={handleInlineChange}
                />
              </Form.Group>
            </div>
          </div>

          {/* Nút lưu căn lề góc bên phải */}
          <div className="mt-3 text-end">
            <Button type="submit" variant="primary" size="sm" className="fw-bold px-4 bg-main border-0">
              Lưu giải thưởng mới
            </Button>
          </div>
        </Form>
      </div>

      <h6 className="fw-bold text-secondary mb-2">Danh sách giải thưởng đã lưu</h6>

      {/* 2. HIỂN THỊ DANH SÁCH GIẢI THƯỞNG ĐÃ CÓ TRONG DATABASE */}
      {prizes?.map((item, index) => (
        <div key={index} className="mb-3">
          <hr />
          <div className="border-0 border-primary border-start ps-3 d-inline-block">
            <div className="fw-bold text-main">{item.name}</div>
            {item.receive_date && (
              <div>
                <span className="text-secondary ts-xs">
                  {dayjs(item.receive_date).format("DD/MM/YYYY")}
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
                <span className="ts-smd fw-500">Xem ảnh giải thưởng</span>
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
        <PrizeFormDialog
          actType={actType}
          setActType={setActType}
          current={current}
          getAll={getPrizes}
        />
      )}
    </div>
  );
}