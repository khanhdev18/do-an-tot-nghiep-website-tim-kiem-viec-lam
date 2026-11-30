import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { AiOutlineLine } from "react-icons/ai";
import { BsCheckLg, BsX } from "react-icons/bs";
import jobApi from "../../../api/job";
import skillApi from "../../../api/skill";

function JobCreating({ jtypes, jlevels, industries, locations }) {
  const {
    register,
    formState: { errors },
    handleSubmit,
    watch,
  } = useForm();

  const [skillsList, setSkillsList] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [skillSearch, setSkillSearch] = useState("");

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const res = await skillApi.getReqSkills();
        setSkillsList(res || []);
      } catch (err) {
        console.error("Lỗi tải danh sách kỹ năng:", err);
      }
    };
    fetchSkills();
  }, []);

  const toggleSkill = (skillId) => {
    if (selectedSkills.includes(skillId)) {
      setSelectedSkills(selectedSkills.filter((id) => id !== skillId));
    } else {
      setSelectedSkills([...selectedSkills, skillId]);
    }
  };

  const onSubmit = async (job_inf) => {
    try {
      job_inf.industries = job_inf.industries.map(
        (index) => industries[index].id
      );
      job_inf.locations = job_inf.locations.map((index) => locations[index].id);
      job_inf.skills = selectedSkills;

      delete job_inf.salaryOpt;
      if (job_inf.yoe === "") delete job_inf.yoe;
      if (job_inf.min_salary === "") delete job_inf.min_salary;
      if (job_inf.max_salary === "") delete job_inf.max_salary;

      await jobApi.create(job_inf);
      alert("Tạo mới việc làm thành công!");
      window.location.reload();
    } catch (error) {
      alert(
        error.response?.data?.message ||
          error.message ||
          "Không thể tạo việc làm. Vui lòng thử lại."
      );
    }
  };

  const filteredSkills = skillsList.filter((s) =>
    s.name.toLowerCase().includes(skillSearch.toLowerCase())
  );

  return (
    <div className="modal modal-xl fade" id="jobCreating">
      <div className="modal-dialog modal-fullscreen-md-down modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="ms-2">Thêm việc làm mới</h5>
            <button
              type="button"
              className="btn btn-sm btn-close"
              data-bs-dismiss="modal"
            />
          </div>
          <div
            className="modal-body text-start mb-4"
            style={{ fontSize: "16px" }}
          >
            <form className="ms-5" onSubmit={handleSubmit(onSubmit)}>
              <div>
                <strong>Tên việc làm:</strong>
                <input
                  type="text"
                  className="form-control w-50 mt-1"
                  placeholder="Nhập tên việc làm"
                  required
                  {...register("jname")}
                />
              </div>

              {/* ===== Yêu cầu Kỹ năng (Mới bổ sung) ===== */}
              <div className="mt-3">
                <strong>Yêu cầu kỹ năng chuyên môn:</strong>
                <div className="text-muted small mt-1">
                  Chọn các kỹ năng công việc này đòi hỏi để hệ thống tự động so khớp và gợi ý ứng viên phù hợp:
                </div>

                <div className="mt-2 w-75">
                  <input
                    type="text"
                    className="form-control form-control-sm mb-2"
                    placeholder="Tìm nhanh kỹ năng (React, Java, Marketing, Excel...)"
                    value={skillSearch}
                    onChange={(e) => setSkillSearch(e.target.value)}
                  />

                  {/* Danh sách kỹ năng đã chọn */}
                  {selectedSkills.length > 0 && (
                    <div className="p-2 mb-2 bg-light border rounded d-flex flex-wrap gap-1 align-items-center">
                      <span className="small fw-bold text-primary me-2">Đã chọn ({selectedSkills.length}):</span>
                      {selectedSkills.map((sId) => {
                        const item = skillsList.find((s) => s.id === sId);
                        return (
                          <span
                            key={"sel_" + sId}
                            className="badge bg-primary text-white d-inline-flex align-items-center px-2 py-1"
                            style={{ cursor: "pointer", fontSize: "13px" }}
                            onClick={() => toggleSkill(sId)}
                            title="Bấm để xóa"
                          >
                            {item ? item.name : sId} <BsX className="ms-1 fs-6" />
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Danh sách gợi ý chọn kỹ năng */}
                  <div
                    className="p-2 border rounded bg-white d-flex flex-wrap gap-1"
                    style={{ maxHeight: "150px", overflowY: "auto" }}
                  >
                    {filteredSkills.map((item) => {
                      const isSelected = selectedSkills.includes(item.id);
                      return (
                        <button
                          type="button"
                          key={"skill_" + item.id}
                          className={`btn btn-sm ${
                            isSelected
                              ? "btn-primary text-white"
                              : "btn-outline-secondary"
                          } py-0 px-2`}
                          style={{ fontSize: "13px", borderRadius: "16px" }}
                          onClick={() => toggleSkill(item.id)}
                        >
                          {isSelected && <BsCheckLg className="me-1" />}
                          {item.name}
                        </button>
                      );
                    })}
                    {filteredSkills.length === 0 && (
                      <span className="text-muted small">Không tìm thấy kỹ năng phù hợp</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-3">
                <strong>Ngành nghề:</strong>
                <div className="d-flex mt-2">
                  <span>Chọn:</span>
                  <select
                    className="form-select w-25 ms-2"
                    multiple
                    size="4"
                    required
                    {...register("industries")}
                  >
                    {industries.map((item, index) => (
                      <option value={index} key={"industry" + item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
                {watch("industries") && watch("industries").length > 0 ? (
                  <div
                    className="form-control disabled-field mt-2"
                    style={{ width: "50%" }}
                  >
                    {watch("industries").map((item, index) => (
                      <span key={"cur_industry" + item}>
                        {industries[item].name}
                        {index !== watch("industries").length - 1 && ", "}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="mt-2">
                <strong>Hình thức việc làm:</strong>
                <select
                  className="form-select w-50 mt-1"
                  {...register("jtype_id", { required: true })}
                >
                  {jtypes.map((item) => (
                    <option key={item.name} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
              {errors.jtype_id && (
                <span className="text-danger">Vui lòng chọn 1 lựa chọn</span>
              )}

              <div className="mt-2">
                <strong>Cấp bậc:</strong>
                <select
                  className="form-select w-50 mt-1"
                  {...register("jlevel_id", { required: true })}
                >
                  {jlevels.map((item) => (
                    <option key={item.name} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-2">
                <strong>Tỉnh thành:</strong>
                <div className="d-flex mt-2">
                  <span>Chọn:</span>
                  <select
                    className="form-select w-25 ms-2"
                    multiple
                    size="6"
                    required
                    {...register("locations")}
                  >
                    {locations.map((item, index) => (
                      <option value={index} key={"location" + item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
                {watch("locations") && watch("locations").length > 0 ? (
                  <div
                    className="form-control disabled-field mt-2"
                    style={{ width: "50%" }}
                  >
                    {watch("locations").map((item, index) => (
                      <span key={"cur_location" + item}>
                        {locations[item].name}
                        {index !== watch("locations").length - 1 && ", "}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="mt-2">
                <strong>Địa chỉ:</strong>
                <textarea
                  rows="3"
                  className="form-control mt-1 w-75"
                  placeholder="Nhập địa chỉ chi tiết"
                  required
                  {...register("address")}
                />
              </div>

              <div className="mt-2 d-flex align-items-center">
                <strong>Số lượng tuyển:</strong>
                <input
                  type="number"
                  className="form-control ms-2"
                  style={{ width: "70px" }}
                  required
                  {...register("amount", { min: 1 })}
                />
              </div>
              {errors.amount?.type === "min" && (
                <span className="text-danger">Hãy nhập 1 số lớn hơn 0</span>
              )}

              <div className="mt-2">
                <div className="d-flex align-items-center">
                  <strong>Lương:</strong>
                </div>
                <div className="form-check mt-1">
                  <input
                    type="radio"
                    className="form-check-input"
                    name="salaryOpt"
                    value="0"
                    {...register("salaryOpt")}
                  />
                  Theo thỏa thuận <br />
                  <input
                    type="radio"
                    className="form-check-input"
                    name="salaryOpt"
                    value="1"
                    {...register("salaryOpt")}
                  />
                  Cụ thể <br />
                  <span className="text-danger">
                    {!watch("salaryOpt") && "Mời chọn 1 trong 2 lựa chọn trên"}
                  </span>
                  {watch("salaryOpt") === "1" && (
                    <div className="d-flex mt-1 align-items-center">
                      <input
                        type="number"
                        className="form-control"
                        style={{ width: "70px" }}
                        required
                        {...register("min_salary")}
                      />
                      <AiOutlineLine
                        className="mx-1"
                        style={{ fontSize: "14px" }}
                      />
                      <input
                        type="number"
                        className="form-control"
                        style={{ width: "70px" }}
                        required
                        {...register("max_salary")}
                      />
                      &nbsp; triệu VND
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-3 d-flex align-items-center">
                <strong>Yêu cầu kinh nghiệm:</strong>
                <select
                  className="form-select ms-2"
                  style={{ width: "130px" }}
                  {...register("yoe")}
                >
                  <option value="">Không yêu cầu</option>
                  {Array.from({ length: 20 }, (e, index) => (
                    <option value={index + 1} key={"yoe" + index}>
                      {index + 1 + " năm"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-2 d-flex align-items-center">
                <strong>Hạn nộp hồ sơ:</strong>
                <input
                  type="date"
                  className="form-control ms-2"
                  style={{ width: "180px" }}
                  required
                  {...register("expire_at")}
                />
              </div>

              <div className="mt-2">
                <strong>Mô tả việc làm:</strong>
                <textarea
                  rows="10"
                  className="form-control mt-1"
                  style={{ width: "98%" }}
                  placeholder="Nhập mô tả việc làm, trách nhiệm và quyền lợi"
                  required
                  {...register("description")}
                />
              </div>

              <div className="mt-3 float-end">
                <button type="submit" className="btn btn-primary">
                  Tạo mới
                </button>
                <button
                  type="button"
                  className="btn btn-danger me-2 ms-3"
                  data-bs-dismiss="modal"
                >
                  Đóng
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default JobCreating;
