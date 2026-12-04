import { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { BsBriefcaseFill, BsCheckCircleFill, BsStars } from "react-icons/bs";
import authApi from "../../../api/auth";
import { candAuthActions } from "../../../redux/slices/candAuthSlice";

function LoginPage() {
  const { register, handleSubmit } = useForm();
  const dispatch = useDispatch();
  const nav = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (user) => {
    setErrorMsg("");
    setIsLoading(true);
    try {
      const res = await authApi.login({ ...user, role: 1 });
      localStorage.setItem("candidate_jwt", res.authorization.token);
      dispatch(candAuthActions.setCurrentCandidate(res.user));
      nav("/");
    } catch (error) {
      setErrorMsg("Email hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại!");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="py-5 px-3 d-flex align-items-center justify-content-center"
      style={{ backgroundColor: "#f4f7fa", minHeight: "calc(100vh - 64px)" }}
    >
      <div
        className="bg-white rounded-4 shadow-sm border overflow-hidden row g-0 w-100"
        style={{ maxWidth: "960px" }}
      >
        {/* Cột trái: Form đăng nhập */}
        <div className="col-lg-6 p-4 p-md-5">
          <div className="d-flex align-items-center gap-2 mb-3 text-main fw-bold fs-5">
            <BsBriefcaseFill /> <span>Recruitment</span>
          </div>
          <h4 className="fw-bold text-dark mb-1">Chào mừng bạn quay trở lại</h4>
          <p className="text-secondary small mb-4">
            Đăng nhập để tìm việc làm phù hợp, quản lý CV và nhận gợi ý từ AI Match.
          </p>

          <form onSubmit={handleSubmit(handleLogin)}>
            <div className="mb-3">
              <label className="form-label small fw-bold">Email</label>
              <input
                type="email"
                className="form-control py-2"
                placeholder="Nhập email của bạn"
                required
                {...register("email")}
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-bold">Mật khẩu</label>
              <div className="input-group">
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-control py-2 border-end-0"
                  placeholder="Nhập mật khẩu"
                  required
                  {...register("password")}
                />
                <span
                  className="input-group-text bg-white border-start-0 pointer"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <AiOutlineEye /> : <AiOutlineEyeInvisible />}
                </span>
              </div>
            </div>

            {errorMsg && (
              <div className="alert alert-danger py-2 small">{errorMsg}</div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="btn bg-main text-white fw-bold w-100 py-2 rounded-pill border-0 mt-1"
            >
              {isLoading ? "Đang đăng nhập..." : "Đăng nhập ngay"}
            </button>
          </form>

          <div className="text-center mt-4 small">
            <span className="text-secondary">Bạn chưa có tài khoản? </span>
            <Link to="/dang-ky" className="text-main fw-bold text-decoration-none">
              Đăng ký miễn phí
            </Link>
          </div>

          <div className="text-center mt-2 small">
            <span className="text-secondary">Bạn là Nhà tuyển dụng? </span>
            <a href="/employer/login" className="text-primary fw-bold text-decoration-none">
              Đăng nhập cổng Doanh nghiệp
            </a>
          </div>
        </div>

        {/* Cột phải: Banner giới thiệu màu #0099cc */}
        <div
          className="col-lg-6 p-4 p-md-5 text-white d-none d-lg-flex flex-column justify-content-between"
          style={{
            background: "linear-gradient(135deg, #00465e 0%, #007399 55%, #0099cc 100%)",
          }}
        >
          <div>
            <span className="badge bg-white text-main px-3 py-1 rounded-pill fw-bold mb-3">
              <BsStars className="me-1 text-warning" /> Nền tảng Tuyển dụng AI
            </span>
            <h3 className="fw-bold mb-3">
              Tiếp cận hàng trăm cơ hội việc làm phù hợp với kỹ năng của bạn
            </h3>
            <div className="d-grid gap-3 small opacity-90 mt-4">
              <div className="d-flex align-items-center gap-2">
                <BsCheckCircleFill className="text-warning flex-shrink-0" />
                <span>Chấm điểm độ phù hợp CV với từng tin tuyển dụng</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <BsCheckCircleFill className="text-warning flex-shrink-0" />
                <span>Tạo CV chuyên nghiệp chuẩn ATS và xuất PDF miễn phí</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <BsCheckCircleFill className="text-warning flex-shrink-0" />
                <span>Theo dõi trạng thái hồ sơ ứng tuyển theo thời gian thực</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-3 bg-white bg-opacity-10 border border-white border-opacity-25 small">
            Mẹo: Hoàn thiện đầy đủ kỹ năng và kinh nghiệm tại mục{" "}
            <Link to="/hoan-thien-ho-so" className="text-warning fw-bold text-decoration-none">
              Hoàn thiện hồ sơ
            </Link>{" "}
            để nhà tuyển dụng chủ động mời phỏng vấn!
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;

