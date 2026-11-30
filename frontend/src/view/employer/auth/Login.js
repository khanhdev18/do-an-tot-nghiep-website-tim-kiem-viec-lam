import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { AiFillEye, AiFillEyeInvisible } from "react-icons/ai";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import authApi from "../../../api/auth";
import { employerAuthActions } from "../../../redux/slices/employerAuthSlice";
import { toast } from "react-toastify";

function Login() {
  const required_mark = <span className="text-danger"> *</span>;
  const required_error = (
    <div className="text-danger text-start small">Vui lòng nhập thông tin!</div>
  );
  
  const {
    register,
    formState: { errors },
    handleSubmit,
  } = useForm();
  
  const [isView, setIsView] = useState(false);
  const [msg, setMsg] = useState("");
  const nav = useNavigate();
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (inf) => {
    setIsLoading(true);
    setMsg("");
    try {
      const res = await authApi.login({ ...inf, role: 2 });
      localStorage.setItem("employer_jwt", res.authorization.token);
      const user = await authApi.getMe(2);
      dispatch(employerAuthActions.setUser(user));
      toast.success("Đăng nhập thành công!");
      nav("/employer");
    } catch (error) {
      localStorage.removeItem("employer_jwt");
      setMsg(
        error.response?.status === 401
          ? "Email hoặc mật khẩu không chính xác!"
          : error.response?.data?.message ||
              "Đăng nhập thất bại. Vui lòng thử lại."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (localStorage.getItem("employer_jwt")) {
      nav("/employer");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div className="mx-auto" style={{ marginTop: "150px", width: "30%" }}>
        <form
          className="border px-4 py-3 rounded shadow bg-white"
          onSubmit={handleSubmit(onSubmit)}
        >
          <h4 className="mb-3 text-center">Nhà tuyển dụng đăng nhập</h4>
          
          {/* Ô nhập Email */}
          <div className="mb-2">
            <label htmlFor="email" className="mb-1">
              Email{required_mark}
            </label>
            <input
              type="email"
              className="form-control"
              id="email"
              placeholder="Nhập email..."
              {...register("email", { 
                required: true,
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Email không hợp lệ!"
                }
              })}
            />
            {errors.email?.type === 'required' && required_error}
            {errors.email?.type === 'pattern' && (
              <div className="text-danger text-start small">Email không đúng định dạng!</div>
            )}
          </div>

          {/* Ô nhập Password */}
          <div className="mb-2">
            <label htmlFor="passwd" className="mb-1">
              Password{required_mark}
            </label>
            <div className="input-group">
              <input
                type={isView ? "text" : "password"}
                className="form-control border-end-0"
                id="passwd"
                placeholder="Nhập password..."
                {...register("password", { required: true })}
              />
              <span
                className="input-group-text border-start-0 bg-white text-secondary"
                style={{ fontSize: "20px", cursor: "pointer" }}
                onClick={() => setIsView(!isView)}
              >
                {isView ? <AiFillEye /> : <AiFillEyeInvisible />}
              </span>
            </div>
            {errors.password && required_error}
          </div>

          {/* Hiển thị lỗi từ API */}
          {msg && <div className="text-danger text-center mt-2">{msg}</div>}

          {/* Nút Đăng nhập (Thêm disabled khi đang loading để tránh bấm nhiều lần) */}
          <button 
            type="submit" 
            className="btn btn-primary w-100 mt-3"
            disabled={isLoading}
          >
            Đăng nhập
            {isLoading && <span className="spinner-border spinner-border-sm ms-2"></span>}
          </button>

          <div className="mt-2 text-center">
            <Link to={`#`} className="text-decoration-none">
              Quên mật khẩu
            </Link>
          </div>
          
          <hr />
          
          <div className="text-center">
            Bạn là nhà tuyển dụng mới?&nbsp;
            <Link to={`#`} className="text-decoration-none">
              Đăng ký tài khoản
            </Link>
          </div>
        </form>
      </div>
    </>
  );
}

export default Login;