import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { AiFillWarning, AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { BsBriefcaseFill, BsCheckCircleFill, BsStars } from "react-icons/bs";
import { useNavigate, Link } from "react-router-dom";
import authApi from "../../../api/auth";
import { candAuthActions } from "../../../redux/slices/candAuthSlice";

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [showRePassword, setShowRePassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    formState: { errors },
    handleSubmit,
    watch,
  } = useForm();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const AlertMsg = ({ msg }) => (
    <div className="d-flex justify-content-start mt-1 mb-2">
      <span className="text-danger text-start d-flex align-items-center" style={{ fontSize: "12.5px" }}>
        <AiFillWarning className="me-1" />
        <span>{msg}</span>
      </span>
    </div>
  );

  const onSubmit = async (userInf) => {
    if (userInf.password !== userInf.re_password) return;
    setIsLoading(true);
    try {
      await authApi.register(userInf);
      // Tự động đăng nhập ngay sau khi đăng ký để chuyển sang /hoan-thien-ho-so
      try {
        const loginRes = await authApi.login({
          email: userInf.email,
          password: userInf.password,
          role: 1,
        });
        localStorage.setItem("candidate_jwt", loginRes.authorization.token);
        dispatch(candAuthActions.setCurrentCandidate(loginRes.user));
        navigate("/hoan-thien-ho-so");
      } catch {
        alert("Đăng ký thành công! Vui lòng đăng nhập để hoàn thiện hồ sơ.");
        navigate("/dang-nhap");
      }
    } catch (error) {
      alert("Email đã tồn tại trong hệ thống hoặc thông tin không hợp lệ!");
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
        {/* Cột trái: Form đăng ký */}
        <div className="col-lg-6 p-4 p-md-5">
          <div className="d-flex align-items-center gap-2 mb-3 text-main fw-bold fs-5">
            <BsBriefcaseFill /> <span>Recruitment</span>
          </div>
          <h4 className="fw-bold text-dark mb-1">Đăng ký tài khoản Ứng viên</h4>
          <p className="text-secondary small mb-4">
            Tạo tài khoản miễn phí để xây dựng CV chuẩn ATS và nhận gợi ý việc làm phù hợp.
          </p>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="row g-2 mb-2">
              <div className="col-6">
                <label htmlFor="lastname" className="form-label fw-bold small">Họ</label>
                <input
                  type="text"
                  className="form-control"
                  {...register("lastname", { required: true })}
                  id="lastname"
                  placeholder="Nguyễn"
                />
              </div>
              <div className="col-6">
                <label htmlFor="firstname" className="form-label fw-bold small">Tên</label>
                <input
                  type="text"
                  className="form-control"
                  {...register("firstname", { required: true })}
                  id="firstname"
                  placeholder="Văn A"
                />
              </div>
            </div>
            {(errors.lastname || errors.firstname) && <AlertMsg msg="Hãy nhập đầy đủ họ, tên" />}

            <div className="mb-2">
              <label htmlFor="su_email" className="form-label fw-bold small">Email</label>
              <input
                type="email"
                className="form-control"
                {...register("email", {
                  required: true,
                  pattern: /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/,
                })}
                id="su_email"
                placeholder="email@example.com"
              />
            </div>
            {errors.email?.type === "required" && <AlertMsg msg="Hãy nhập email" />}
            {errors.email?.type === "pattern" && <AlertMsg msg="Email không đúng định dạng" />}

            <div className="mb-2">
              <label htmlFor="su_pswd" className="form-label fw-bold small">Mật khẩu</label>
              <div className="input-group">
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-control border-end-0"
                  {...register("password", {
                    required: true,
                    pattern: /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])[0-9a-zA-Z]{8,}$/,
                  })}
                  id="su_pswd"
                  placeholder="Tối thiểu 8 ký tự (chữ hoa, thường, số)"
                />
                <span
                  className="input-group-text bg-white border-start-0 pointer"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <AiOutlineEye /> : <AiOutlineEyeInvisible />}
                </span>
              </div>
            </div>
            {errors.password?.type === "required" && <AlertMsg msg="Hãy nhập mật khẩu" />}
            {errors.password?.type === "pattern" && (
              <AlertMsg msg="Mật khẩu ít nhất 8 ký tự, gồm chữ hoa, chữ thường và số" />
            )}

            <div className="mb-3">
              <label htmlFor="re_pswd" className="form-label fw-bold small">Nhập lại mật khẩu</label>
              <div className="input-group">
                <input
                  type={showRePassword ? "text" : "password"}
                  className="form-control border-end-0"
                  {...register("re_password", { required: true })}
                  id="re_pswd"
                  placeholder="Nhập lại mật khẩu..."
                />
                <span
                  className="input-group-text bg-white border-start-0 pointer"
                  onClick={() => setShowRePassword(!showRePassword)}
                >
                  {showRePassword ? <AiOutlineEye /> : <AiOutlineEyeInvisible />}
                </span>
              </div>
            </div>
            {!errors.password && errors.re_password?.type === "required" && (
              <AlertMsg msg="Không được để trống" />
            )}
            {!errors.password && watch("re_password") && watch("password") !== watch("re_password") && (
              <AlertMsg msg="Mật khẩu nhập lại không khớp" />
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="btn bg-main text-white fw-bold w-100 py-2 rounded-pill border-0 mt-2"
            >
              {isLoading ? "Đang tạo tài khoản..." : "Đăng ký & Tiếp tục"}
            </button>
          </form>

          <div className="text-center mt-4 small">
            <span className="text-secondary">Bạn đã có tài khoản? </span>
            <Link to="/dang-nhap" className="text-main fw-bold text-decoration-none">
              Đăng nhập ngay
            </Link>
          </div>
        </div>

        {/* Cột phải: Banner giới thiệu */}
        <div
          className="col-lg-6 p-4 p-md-5 text-white d-none d-lg-flex flex-column justify-content-between"
          style={{
            background: "linear-gradient(135deg, #00465e 0%, #007399 55%, #0099cc 100%)",
          }}
        >
          <div>
            <span className="badge bg-white text-main px-3 py-1 rounded-pill fw-bold mb-3">
              <BsStars className="me-1 text-warning" /> Khởi đầu sự nghiệp
            </span>
            <h3 className="fw-bold mb-3">
              Hoàn thiện hồ sơ 1 lần — Nhận gợi ý việc làm phù hợp mãi mãi
            </h3>
            <div className="d-grid gap-3 small opacity-90 mt-4">
              <div className="d-flex align-items-center gap-2">
                <BsCheckCircleFill className="text-warning flex-shrink-0" />
                <span>Bước 1: Đăng ký tài khoản nhanh chóng</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <BsCheckCircleFill className="text-warning flex-shrink-0" />
                <span>Bước 2: Chọn kỹ năng chuyên môn &amp; kinh nghiệm của bạn</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <BsCheckCircleFill className="text-warning flex-shrink-0" />
                <span>Bước 3: AI Match tự động kết nối với nhà tuyển dụng hàng đầu</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-3 bg-white bg-opacity-10 border border-white border-opacity-25 small">
            Hơn <b>40+</b> doanh nghiệp và <b>190+</b> vị trí đang tuyển dụng sẵn sàng chào đón bạn!
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;
