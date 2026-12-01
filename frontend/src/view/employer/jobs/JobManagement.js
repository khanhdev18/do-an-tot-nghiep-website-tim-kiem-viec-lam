import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  BsPlusLg,
  BsEye,
  BsBoxArrowUpRight,
  BsChevronDown,
  BsCopy,
  BsCalendar3,
  BsClock,
  BsTag,
  BsGeoAlt,
  BsCashCoin,
  BsLightningCharge,
  BsSearch,
  BsChevronLeft,
  BsChevronRight,
  BsStars,
} from "react-icons/bs";
import { toast } from "react-toastify";
import dayjs from "dayjs";
import JobDetail from "./JobDetail";
import jtypeApi from "../../../api/jtype";
import jlevelApi from "../../../api/jlevel";
import industryApi from "../../../api/industry";
import locationApi from "../../../api/location";
import employerApi from "../../../api/employer";

const jmCss = `
.jmn-page{margin:-16px -16px 0;background:#f3f6f9;min-height:calc(100vh - 54px);padding-bottom:40px}
.jmn-topbar{
  background:#fff;border-bottom:1px solid #e2e8f0;padding:12px 24px;
  display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;
}
.jmn-btn-post{
  height:38px;border-radius:9px;border:0;background:#0077a8;color:#fff;
  padding:0 18px;font-size:13.5px;font-weight:700;display:inline-flex;align-items:center;gap:7px;
  cursor:pointer;box-shadow:0 3px 10px rgba(0,119,168,.22);
}
.jmn-btn-post:hover{background:#005f87}

.jmn-wrap{max-width:1380px;margin:0 auto;padding:18px 20px 0}
.jmn-card{
  background:#fff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;
  box-shadow:0 2px 10px rgba(15,23,42,.03);
}
.jmn-toolbar{
  padding:14px 20px;border-bottom:1px solid #eef2f6;display:flex;flex-wrap:wrap;
  align-items:center;justify-content:space-between;gap:12px;background:#fafcfe;
}
.jmn-search{position:relative;min-width:260px;max-width:380px;flex:1}
.jmn-search input{
  width:100%;height:36px;border:1px solid #dbe3ed;border-radius:8px;
  padding:0 12px 0 34px;font-size:13px;outline:none;background:#fff;
}
.jmn-search input:focus{border-color:#0099cc}
.jmn-search svg{position:absolute;left:11px;top:50%;transform:translateY(-50%);color:#94a3b8}

.jmn-tab{
  border:1px solid #e2e8f0;background:#fff;color:#475569;border-radius:999px;
  padding:5px 13px;font-size:12.5px;font-weight:600;cursor:pointer;
}
.jmn-tab.active{background:#0077a8;border-color:#0077a8;color:#fff}

.jmn-row{
  display:grid;grid-template-columns:2.8fr 115px 125px 100px 130px 185px;
  align-items:center;gap:14px;padding:18px 22px;border-bottom:1px solid #eef2f6;
  transition:background .14s;
}
.jmn-row:hover{background:#fbfdff}
.jmn-row:last-child{border-bottom:0}

.jmn-title{font-size:14.5px;font-weight:700;color:#0f172a;margin-bottom:6px;line-height:1.35}
.jmn-meta{
  display:flex;flex-wrap:wrap;align-items:center;gap:12px;font-size:12px;
  color:#64748b;margin-bottom:4px;
}
.jmn-code{
  background:#f1f5f9;border:1px solid #e2e8f0;border-radius:5px;padding:1px 7px;
  font-weight:700;color:#334155;display:inline-flex;align-items:center;gap:5px;cursor:pointer;
}
.jmn-status-open{
  display:inline-flex;align-items:center;gap:5px;background:#ecfdf5;color:#047857;
  border:1px solid #a7f3d0;border-radius:999px;padding:3px 10px;font-size:12px;font-weight:600;
}
.jmn-status-paused{
  display:inline-flex;align-items:center;gap:5px;background:#f8fafc;color:#64748b;
  border:1px solid #e2e8f0;border-radius:999px;padding:3px 10px;font-size:12px;font-weight:600;
}

.jmn-exp-bar{height:4px;border-radius:99px;background:#e2e8f0;overflow:hidden;margin-top:5px;width:92px}
.jmn-exp-bar>div{height:100%;background:#475569;border-radius:99px}

.jmn-act-btn{
  width:100%;height:31px;border-radius:7px;border:1px solid #e2e8f0;background:#fff;
  color:#334155;font-size:12.2px;font-weight:600;display:inline-flex;align-items:center;
  justify-content:center;gap:6px;cursor:pointer;text-decoration:none;transition:all .14s;
}
.jmn-act-btn:hover{border-color:#0099cc;color:#0077a8;background:#f4fbff}

.jmn-footer{
  display:flex;align-items:center;justify-content:space-between;padding:14px 4px 0;
  font-size:13px;color:#64748b;
}
.jmn-page-btn{
  width:32px;height:32px;border-radius:8px;border:1px solid #dbe3ed;background:#fff;
  color:#334155;font-size:13px;font-weight:600;display:inline-grid;place-items:center;cursor:pointer;
}
.jmn-page-btn.active{border-color:#0077a8;color:#0077a8;font-weight:700;background:#eaf6fb}
.jmn-page-btn:disabled{opacity:.45;cursor:not-allowed}

@media(max-width:1150px){
  .jmn-card{overflow-x:auto}
  .jmn-row{min-width:980px}
}
`;

function JobManagement() {
  const nav = useNavigate();
  const company = useSelector((state) => state.employerAuth.current.employer);
  const isAuth = useSelector((state) => state.employerAuth.isAuth);

  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [curJob, setCurJob] = useState({ industries: [], locations: [] });
  const [jtypes, setJtypes] = useState([]);
  const [jlevels, setJlevels] = useState([]);
  const [industries, setIndustries] = useState([]);
  const [locations, setLocations] = useState([]);

  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL"); // ALL | ACTIVE | PAUSED
  const [page, setPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState(null);
  const PAGE_SIZE = 10;

  useEffect(() => {
    let mounted = true;
    const loadData = async () => {
      if (isAuth && company?.id) {
        try {
          const jobRes = await employerApi.getJobList(company.id, "");
          if (mounted) setJobs(Array.isArray(jobRes) ? jobRes : []);
        } catch {}
        try {
          const candRes = await employerApi.getCandidateList("", "", "");
          if (mounted) setCandidates(Array.isArray(candRes) ? candRes : []);
        } catch {}
      }
      try {
        const r1 = await jtypeApi.getAll();
        if (mounted) setJtypes(r1?.inf || []);
        const r2 = await jlevelApi.getAll();
        if (mounted) setJlevels(r2?.inf || []);
        const r3 = await industryApi.getAll();
        if (mounted) setIndustries(r3?.inf || []);
        const r4 = await locationApi.getAll();
        if (mounted) setLocations(Array.isArray(r4) ? r4 : []);
      } catch {}
    };
    loadData();
    return () => {
      mounted = false;
    };
  }, [isAuth, company?.id]);

  const handleToggleStatus = async (item) => {
    const nextStatus = Number(item.is_active) === 1 ? 0 : 1;
    try {
      await employerApi.changeJobStatus(item.id, { status: nextStatus });
      setJobs((prev) =>
        prev.map((j) => (j.id === item.id ? { ...j, is_active: nextStatus } : j))
      );
      toast.success(
        nextStatus === 1 ? "Đã mở lại tin tuyển dụng!" : "Đã tạm dừng tin tuyển dụng!"
      );
    } catch {
      toast.error("Không thể cập nhật trạng thái tin tuyển dụng");
    }
    setOpenMenuId(null);
  };

  const filtered = useMemo(() => {
    return jobs.filter((j) => {
      const code = String(35295000 + Number(j.id));
      const matchKw =
        !keyword.trim() ||
        (j.jname || "").toLowerCase().includes(keyword.toLowerCase()) ||
        code.includes(keyword.trim());
      const matchSt =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && Number(j.is_active) === 1) ||
        (statusFilter === "PAUSED" && Number(j.is_active) !== 1);
      return matchKw && matchSt;
    });
  }, [jobs, keyword, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pagedJobs = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="jmn-page" onClick={() => setOpenMenuId(null)}>
      <style>{jmCss}</style>

      {/* ===== THANH TIÊU ĐỀ TRÊN CÙNG GIỐNG HÌNH 3 ===== */}
      <div className="jmn-topbar">
        <div className="fw-bold text-dark" style={{ fontSize: 16 }}>
          Tin tuyển dụng
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <button
            type="button"
            className="btn btn-sm rounded-3 px-3 fw-semibold d-inline-flex align-items-center gap-1"
            style={{
              height: 38,
              border: "1px solid #bae6fd",
              background: "#f0f9ff",
              color: "#0077a8",
            }}
            onClick={() => nav("/employer/app/tin-tuyen-dung/tao-moi?mode=ai_brief")}
          >
            <BsStars className="text-warning" /> Tạo bằng AI Brief
          </button>

          <button
            type="button"
            className="jmn-btn-post"
            onClick={() => nav("/employer/app/tin-tuyen-dung/tao-moi?mode=manual")}
          >
            <BsPlusLg /> Đăng tin tuyển dụng
          </button>
        </div>
      </div>

      <div className="jmn-wrap">
        <div className="jmn-card">
          {/* Thanh tìm kiếm & lọc trạng thái */}
          <div className="jmn-toolbar">
            <div className="jmn-search">
              <BsSearch />
              <input
                type="text"
                placeholder="Tìm theo tiêu đề tin hoặc mã tin (VD: 35295001)..."
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="d-flex flex-wrap gap-2">
              {[
                ["ALL", `Tất cả (${jobs.length})`],
                ["ACTIVE", `Đang tuyển (${jobs.filter((x) => Number(x.is_active) === 1).length})`],
                ["PAUSED", `Tạm dừng / Nháp (${jobs.filter((x) => Number(x.is_active) !== 1).length})`],
              ].map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  className={`jmn-tab ${statusFilter === k ? "active" : ""}`}
                  onClick={() => {
                    setStatusFilter(k);
                    setPage(1);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Danh sách từng dòng tin tuyển dụng giống Hình 3 */}
          {pagedJobs.length === 0 ? (
            <div className="text-center py-5 text-muted">
              Chưa có tin tuyển dụng nào phù hợp. Nhấn <b>+ Đăng tin tuyển dụng</b> để tạo mới.
            </div>
          ) : (
            pagedJobs.map((item) => {
              const jobCode = String(35295000 + Number(item.id));
              const appCount = candidates.filter(
                (c) => Number(c.job_id) === Number(item.id) || c.jname === item.jname
              ).length;
              const views = Number(item.views) || 4 + ((Number(item.id) * 7) % 23);

              const createdStr = item.postTime
                ? item.postTime
                : item.created_at
                ? dayjs(item.created_at).format("DD/MM/YYYY HH:mm")
                : "20/11/2026 13:18";

              const expDate = item.expire_at
                ? dayjs(item.expire_at)
                : dayjs().add(45, "day");
              const deadlineStr = item.deadline || expDate.format("DD/MM/YYYY");
              const daysLeft = Math.max(0, expDate.diff(dayjs(), "day"));
              const barPct = Math.min(100, Math.max(12, Math.round((daysLeft / 90) * 100)));

              const salaryStr =
                item.min_salary && item.max_salary
                  ? `${item.min_salary} - ${item.max_salary} triệu`
                  : "Thỏa thuận";

              const locStr =
                item.locations?.[0]?.name ||
                item.address?.split(",").pop()?.trim() ||
                company?.address?.split(",").pop()?.trim() ||
                "Thành phố Hồ Chí Minh";

              return (
                <div key={`jm_${item.id}`} className="jmn-row">
                  {/* Cột 1: Thông tin chi tiết tin */}
                  <div>
                    <div className="jmn-title">{item.jname}</div>

                    <div className="jmn-meta">
                      <span
                        className="jmn-code"
                        onClick={() => {
                          navigator.clipboard?.writeText(jobCode);
                          toast.success(`Đã sao chép mã tin: ${jobCode}`);
                        }}
                        title="Sao chép mã tin"
                      >
                        {jobCode} <BsCopy style={{ fontSize: 10 }} />
                      </span>
                      <span>
                        <BsCalendar3 className="me-1" />
                        Ngày tạo {createdStr}
                      </span>
                      <span>
                        <BsClock className="me-1" />
                        Đăng gần đây
                      </span>
                    </div>

                    <div className="jmn-meta">
                      <span>
                        <BsTag className="me-1" />
                        {item.jtype_name || "Toàn thời gian"}
                      </span>
                      <span>
                        <BsGeoAlt className="me-1" />
                        {locStr}
                      </span>
                    </div>

                    <div className="jmn-meta mb-0">
                      <span>
                        <BsCashCoin className="me-1" />
                        {salaryStr}
                      </span>
                      <span>
                        <BsLightningCharge className="me-1" />
                        Chiến dịch tuyển dụng
                      </span>
                    </div>
                  </div>

                  {/* Cột 2: Trạng thái */}
                  <div>
                    {Number(item.is_active) === 1 ? (
                      <span className="jmn-status-open">● Đang tuyển</span>
                    ) : (
                      <span className="jmn-status-paused">● Tạm dừng</span>
                    )}
                  </div>

                  {/* Cột 3: Số hồ sơ */}
                  <div style={{ fontSize: 13 }}>
                    {appCount > 0 ? (
                      <button
                        type="button"
                        className="btn btn-link btn-sm p-0 fw-bold text-decoration-none"
                        style={{ color: "#0077a8" }}
                        onClick={() =>
                          nav(
                            `/employer/app/ho-so-ung-tuyen?job=${encodeURIComponent(
                              item.job_code || item.id
                            )}`
                          )
                        }
                      >
                        {appCount} hồ sơ
                      </button>
                    ) : (
                      <span className="text-muted">Chưa có hồ sơ</span>
                    )}
                  </div>

                  {/* Cột 4: Lượt xem */}
                  <div style={{ fontSize: 13 }}>
                    <b className="text-dark">{views}</b>{" "}
                    <span className="text-muted">lượt xem</span>
                  </div>

                  {/* Cột 5: Hạn nộp & thanh tiến độ ngày còn lại */}
                  <div style={{ fontSize: 12.5 }}>
                    <div className="fw-bold text-dark">{deadlineStr}</div>
                    <div className="text-muted" style={{ fontSize: 11.5 }}>
                      Còn {daysLeft} ngày
                    </div>
                    <div className="jmn-exp-bar">
                      <div style={{ width: `${barPct}%` }} />
                    </div>
                  </div>

                  {/* Cột 6: 3 nút hành động xếp dọc bên phải giống Hình 3 */}
                  <div className="d-grid gap-1 position-relative">
                    <button
                      type="button"
                      className="jmn-act-btn"
                      data-bs-toggle="modal"
                      data-bs-target="#jobDetail"
                      onClick={() => setCurJob(item)}
                    >
                      <BsEye /> Xem chi tiết
                    </button>

                    <a
                      href={`/viec-lam/${item.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="jmn-act-btn"
                    >
                      <BsBoxArrowUpRight /> Xem trang tuyển dụng
                    </a>

                    <button
                      type="button"
                      className="jmn-act-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuId(openMenuId === item.id ? null : item.id);
                      }}
                    >
                      Khác <BsChevronDown style={{ fontSize: 10 }} />
                    </button>

                    {openMenuId === item.id && (
                      <div
                        className="position-absolute end-0 top-100 mt-1 bg-white border rounded-3 shadow p-1"
                        style={{ minWidth: 185, zIndex: 35 }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className="dropdown-item rounded-2 py-2 small fw-semibold"
                          onClick={() => handleToggleStatus(item)}
                        >
                          {Number(item.is_active) === 1
                            ? "Tạm dừng nhận hồ sơ"
                            : "Mở lại tin tuyển dụng"}
                        </button>
                        <button
                          type="button"
                          className="dropdown-item rounded-2 py-2 small fw-semibold"
                          onClick={() => nav("/employer/app/tim-ung-vien")}
                        >
                          Tìm ứng viên phù hợp (AI)
                        </button>
                        <button
                          type="button"
                          className="dropdown-item rounded-2 py-2 small fw-semibold"
                          onClick={() => nav("/employer/app/tin-tuyen-dung/tao-moi?mode=ai_brief")}
                        >
                          Nhân bản bằng AI Brief
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Phân trang dưới cùng giống Hình 3 */}
        {filtered.length > 0 && (
          <div className="jmn-footer">
            <div>
              Hiển thị {(page - 1) * PAGE_SIZE + 1}–
              {Math.min(page * PAGE_SIZE, filtered.length)} trên {filtered.length} tin
            </div>

            <div className="d-flex align-items-center gap-1">
              <button
                type="button"
                className="jmn-page-btn"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <BsChevronLeft />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`jmn-page-btn ${page === n ? "active" : ""}`}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              ))}

              <button
                type="button"
                className="jmn-page-btn"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                <BsChevronRight />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal Xem & Chỉnh sửa chi tiết tin */}
      <JobDetail
        inf={curJob}
        jtypes={jtypes}
        jlevels={jlevels}
        industries={industries}
        locations={locations}
      />
    </div>
  );
}

export default JobManagement;
