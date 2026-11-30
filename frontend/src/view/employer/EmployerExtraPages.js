import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  BsLightningCharge,
  BsPlusLg,
  BsSearch,
  BsPeopleFill,
  BsBriefcaseFill,
  BsCheckCircleFill,
  BsPauseCircle,
  BsPlayCircle,
  BsBookmarkStarFill,
  BsSlashCircle,
  BsClockHistory,
  BsShieldCheck,
  BsKey,
  BsBellFill,
  BsEnvelopeCheck,
  BsTrash,
  BsEye,
  BsPersonPlusFill,
  BsCheck2All,
  BsArrowUpRight,
} from "react-icons/bs";
import { toast } from "react-toastify";
import employerApi from "../../api/employer";

const pageCss = `
.ep-wrap{max-width:1260px;margin:0 auto;display:grid;gap:18px}
.ep-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px}
.ep-head h4{margin:0;font-size:21px;font-weight:700;color:#111827}
.ep-head p{margin:3px 0 0;font-size:13.5px;color:#64748b}
.ep-card{background:#fff;border:1px solid #e6edf5;border-radius:16px;padding:20px 22px;box-shadow:0 2px 10px rgba(15,23,42,.04)}
.ep-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.ep-kpi{background:#fff;border:1px solid #e6edf5;border-radius:14px;padding:16px 18px;display:flex;align-items:center;gap:14px;box-shadow:0 2px 8px rgba(15,23,42,.03)}
.ep-kpi-ico{width:46px;height:46px;border-radius:12px;display:grid;place-items:center;font-size:20px;flex-shrink:0}
.ep-kpi b{display:block;font-size:22px;color:#0f172a;line-height:1.15}
.ep-kpi span{font-size:12.5px;color:#64748b;font-weight:500}
.ep-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.ep-search{position:relative;flex:1;min-width:220px;max-width:360px}
.ep-search input{width:100%;height:38px;border:1px solid #dbe3ed;border-radius:10px;padding:0 12px 0 36px;font-size:13.5px;outline:none}
.ep-search input:focus{border-color:#0099cc;box-shadow:0 0 0 3px rgba(0,153,204,.12)}
.ep-search svg{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:#94a3b8}
.ep-btn{height:38px;border-radius:10px;padding:0 16px;font-size:13.5px;font-weight:600;border:1px solid #dbe3ed;background:#fff;color:#334155;display:inline-flex;align-items:center;gap:7px;cursor:pointer;transition:all .15s}
.ep-btn:hover{background:#f8fafc;border-color:#cbd5e1}
.ep-btn.primary{background:#0099cc;border-color:#0099cc;color:#fff}
.ep-btn.primary:hover{background:#007ea8}
.ep-btn.soft{background:#e7f4fb;border-color:#bfe3f5;color:#007ea8}
.ep-btn.danger{background:#fef2f2;border-color:#fecaca;color:#dc2626}
.ep-tabs{display:flex;flex-wrap:wrap;gap:8px;border-bottom:1px solid #eef2f7;padding-bottom:12px;margin-bottom:16px}
.ep-tab{border:1px solid #e2e8f0;background:#f8fafc;color:#475569;border-radius:999px;padding:6px 14px;font-size:13px;font-weight:600;cursor:pointer;transition:all .15s}
.ep-tab.active{background:#0099cc;border-color:#0099cc;color:#fff}
.ep-table{width:100%;border-collapse:collapse}
.ep-table th{font-size:12.5px;text-transform:uppercase;letter-spacing:.3px;color:#64748b;font-weight:700;padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:left;background:#f8fafc}
.ep-table td{padding:13px 12px;border-bottom:1px solid #f1f5f9;font-size:13.5px;color:#1e293b;vertical-align:middle}
.ep-table tr:hover td{background:#fbfdff}
.ep-badge{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:600}
.ep-badge.green{background:#ecfdf5;color:#047857}
.ep-badge.blue{background:#e7f4fb;color:#007ea8}
.ep-badge.amber{background:#fffbeb;color:#b45309}
.ep-badge.red{background:#fef2f2;color:#dc2626}
.ep-badge.gray{background:#f1f5f9;color:#475569}
.ep-ava{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#0099cc,#0d6efd);color:#fff;font-weight:700;display:grid;place-items:center;font-size:14px;flex-shrink:0}
@media(max-width:900px){.ep-kpis{grid-template-columns:repeat(2,1fr)}}
@media(max-width:560px){.ep-kpis{grid-template-columns:1fr}}
`;

function useEmployerData() {
  const company = useSelector((state) => state.employerAuth.current.employer);
  const isAuth = useSelector((state) => state.employerAuth.isAuth);
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!isAuth || !company?.id) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const [jobRes, candRes] = await Promise.all([
          employerApi.getJobList(company.id, "").catch(() => []),
          employerApi.getCandidateList("", "", "").catch(() => []),
        ]);
        if (!active) return;
        setJobs(Array.isArray(jobRes) ? jobRes : []);
        setCandidates(Array.isArray(candRes) ? candRes : []);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [isAuth, company?.id]);

  return { company, jobs, setJobs, candidates, setCandidates, loading };
}

/* ============================================================================
   1. CHIẾN DỊCH TUYỂN DỤNG (/employer/app/chien-dich)
   ============================================================================ */
export function CampaignsPage() {
  const nav = useNavigate();
  const { jobs, setJobs, candidates, loading } = useEmployerData();
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [customCampaigns, setCustomCampaigns] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("emp_custom_campaigns") || "[]");
    } catch {
      return [];
    }
  });

  const campaigns = useMemo(() => {
    const jobCampaigns = jobs.map((j) => {
      const appCount = candidates.filter((c) => c.job_id === j.id || c.jname === j.jname).length;
      const interviewCount = candidates.filter(
        (c) => (c.job_id === j.id || c.jname === j.jname) && (c.status === "BROWSING_INTERVIEW" || c.status === "PASSED")
      ).length;
      return {
        id: `job-${j.id}`,
        jobId: j.id,
        code: `CD-${String(j.id).padStart(4, "0")}`,
        name: `Chiến dịch tuyển ${j.jname}`,
        jobTitle: j.jname,
        isActive: j.is_active === 1 || j.is_active === true,
        applicants: appCount,
        interviews: interviewCount,
        deadline: j.expire_at ? String(j.expire_at).slice(0, 10) : "Đang mở",
        isJobBacked: true,
      };
    });
    return [...customCampaigns, ...jobCampaigns];
  }, [jobs, candidates, customCampaigns]);

  const filtered = campaigns.filter((c) => {
    const matchKw =
      !keyword.trim() ||
      c.name.toLowerCase().includes(keyword.toLowerCase()) ||
      c.code.toLowerCase().includes(keyword.toLowerCase());
    const matchStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && c.isActive) ||
      (statusFilter === "PAUSED" && !c.isActive);
    return matchKw && matchStatus;
  });

  const activeCount = campaigns.filter((c) => c.isActive).length;
  const totalApplicants = campaigns.reduce((s, c) => s + (c.applicants || 0), 0);
  const totalInterviews = campaigns.reduce((s, c) => s + (c.interviews || 0), 0);

  const toggleCampaign = async (camp) => {
    if (camp.isJobBacked) {
      const next = camp.isActive ? 0 : 1;
      try {
        await employerApi.changeJobStatus(camp.jobId, { status: next });
        setJobs((prev) => prev.map((j) => (j.id === camp.jobId ? { ...j, is_active: next } : j)));
        toast.success(next ? "Đã kích hoạt chiến dịch" : "Đã tạm dừng chiến dịch");
      } catch {
        toast.error("Không thể cập nhật trạng thái chiến dịch");
      }
    } else {
      const updated = customCampaigns.map((c) =>
        c.id === camp.id ? { ...c, isActive: !c.isActive } : c
      );
      setCustomCampaigns(updated);
      localStorage.setItem("emp_custom_campaigns", JSON.stringify(updated));
    }
  };

  const handleCreateCampaign = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const item = {
      id: `custom-${Date.now()}`,
      code: `CD-${Math.floor(1000 + Math.random() * 9000)}`,
      name: newName.trim(),
      jobTitle: "Chiến dịch tổng hợp",
      isActive: true,
      applicants: 0,
      interviews: 0,
      deadline: "30 ngày",
      isJobBacked: false,
    };
    const next = [item, ...customCampaigns];
    setCustomCampaigns(next);
    localStorage.setItem("emp_custom_campaigns", JSON.stringify(next));
    setNewName("");
    setShowCreate(false);
    toast.success("Đã tạo chiến dịch tuyển dụng mới!");
  };

  return (
    <div className="ep-wrap">
      <style>{pageCss}</style>
      <div className="ep-head">
        <div>
          <h4>Chiến dịch tuyển dụng</h4>
          <p>Quản lý tiến độ tuyển dụng, tối ưu nguồn ứng viên theo từng chiến dịch</p>
        </div>
        <div className="d-flex gap-2">
          <button className="ep-btn soft" onClick={() => nav("/employer/app/tin-tuyen-dung")}>
            <BsBriefcaseFill /> Quản lý tin đăng
          </button>
          <button className="ep-btn primary" onClick={() => setShowCreate(true)}>
            <BsPlusLg /> Tạo chiến dịch mới
          </button>
        </div>
      </div>

      <div className="ep-kpis">
        <div className="ep-kpi">
          <div className="ep-kpi-ico" style={{ background: "#e7f4fb", color: "#0099cc" }}>
            <BsLightningCharge />
          </div>
          <div>
            <b>{campaigns.length}</b>
            <span>Tổng chiến dịch</span>
          </div>
        </div>
        <div className="ep-kpi">
          <div className="ep-kpi-ico" style={{ background: "#ecfdf5", color: "#059669" }}>
            <BsCheckCircleFill />
          </div>
          <div>
            <b>{activeCount}</b>
            <span>Chiến dịch đang chạy</span>
          </div>
        </div>
        <div className="ep-kpi">
          <div className="ep-kpi-ico" style={{ background: "#eef2ff", color: "#4f46e5" }}>
            <BsPeopleFill />
          </div>
          <div>
            <b>{totalApplicants}</b>
            <span>CV đã tiếp nhận</span>
          </div>
        </div>
        <div className="ep-kpi">
          <div className="ep-kpi-ico" style={{ background: "#fffbeb", color: "#d97706" }}>
            <BsBookmarkStarFill />
          </div>
          <div>
            <b>{totalInterviews}</b>
            <span>Vào vòng phỏng vấn</span>
          </div>
        </div>
      </div>

      {showCreate && (
        <form className="ep-card" onSubmit={handleCreateCampaign}>
          <div className="d-flex flex-wrap align-items-center gap-2">
            <input
              type="text"
              className="form-control"
              style={{ maxWidth: 420 }}
              placeholder="Nhập tên chiến dịch tuyển dụng (VD: Tuyển dụng IT Quý 4)..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <button type="submit" className="ep-btn primary">
              Lưu chiến dịch
            </button>
            <button type="button" className="ep-btn" onClick={() => setShowCreate(false)}>
              Hủy
            </button>
          </div>
        </form>
      )}

      <div className="ep-card">
        <div className="ep-toolbar mb-3">
          <div className="ep-search">
            <BsSearch />
            <input
              placeholder="Tìm theo tên chiến dịch hoặc mã CD..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
          <div className="d-flex gap-2">
            {[
              ["ALL", "Tất cả"],
              ["ACTIVE", "Đang chạy"],
              ["PAUSED", "Tạm dừng"],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                className={`ep-tab ${statusFilter === val ? "active" : ""}`}
                onClick={() => setStatusFilter(val)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="table-responsive">
          <table className="ep-table">
            <thead>
              <tr>
                <th>Mã</th>
                <th>Tên chiến dịch</th>
                <th>Trạng thái</th>
                <th>CV ứng tuyển</th>
                <th>Phỏng vấn / Đạt</th>
                <th>Hạn</th>
                <th className="text-end">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-4 text-muted">
                    Đang tải dữ liệu chiến dịch...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-4 text-muted">
                    Chưa có chiến dịch phù hợp.
                  </td>
                </tr>
              ) : (
                filtered.map((camp) => (
                  <tr key={camp.id}>
                    <td>
                      <span className="ep-badge gray">{camp.code}</span>
                    </td>
                    <td>
                      <div className="fw-semibold">{camp.name}</div>
                      <small className="text-muted">{camp.jobTitle}</small>
                    </td>
                    <td>
                      {camp.isActive ? (
                        <span className="ep-badge green">● Đang chạy</span>
                      ) : (
                        <span className="ep-badge amber">● Tạm dừng</span>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-link btn-sm p-0 fw-bold text-decoration-none"
                        onClick={() => nav("/employer/app/ho-so-ung-tuyen")}
                      >
                        {camp.applicants} hồ sơ <BsArrowUpRight />
                      </button>
                    </td>
                    <td>{camp.interviews} ứng viên</td>
                    <td>{camp.deadline}</td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="ep-btn"
                        style={{ height: 32, fontSize: 12.5 }}
                        onClick={() => toggleCampaign(camp)}
                      >
                        {camp.isActive ? (
                          <>
                            <BsPauseCircle /> Tạm dừng
                          </>
                        ) : (
                          <>
                            <BsPlayCircle /> Kích hoạt
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. KHO ỨNG VIÊN TIỀM NĂNG (/employer/app/kho-ung-vien)
   ============================================================================ */
export function TalentPoolPage() {
  const nav = useNavigate();
  const { candidates, loading } = useEmployerData();
  const [keyword, setKeyword] = useState("");
  const [tagFilter, setTagFilter] = useState("ALL");
  const [notes, setNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("emp_talent_notes") || "{}");
    } catch {
      return {};
    }
  });
  const [removedIds, setRemovedIds] = useState([]);

  // Kết hợp ứng viên có trạng thái tốt từ CSDL làm kho ứng viên tiềm năng mặc định
  const poolCandidates = useMemo(() => {
    return candidates
      .filter((c) => !removedIds.includes(c.candidate_id))
      .map((c) => {
        const tag =
          c.status === "PASSED"
            ? "Đã đạt"
            : c.status === "BROWSING_INTERVIEW"
            ? "Phỏng vấn"
            : "Tiềm năng";
        return {
          id: `${c.job_id}-${c.candidate_id}`,
          candidateId: c.candidate_id,
          name: `${c.firstname || ""} ${c.lastname || ""}`.trim() || "Ứng viên",
          email: c.email,
          phone: c.phone,
          position: c.jname || "Vị trí ứng tuyển",
          tag,
          note: notes[c.candidate_id] || "Hồ sơ phù hợp với tiêu chí tuyển dụng",
        };
      });
  }, [candidates, notes, removedIds]);

  const filtered = poolCandidates.filter((c) => {
    const matchKw =
      !keyword.trim() ||
      c.name.toLowerCase().includes(keyword.toLowerCase()) ||
      (c.position || "").toLowerCase().includes(keyword.toLowerCase()) ||
      (c.email || "").toLowerCase().includes(keyword.toLowerCase());
    const matchTag = tagFilter === "ALL" || c.tag === tagFilter;
    return matchKw && matchTag;
  });

  const handleEditNote = (candId) => {
    const current = notes[candId] || "";
    const next = window.prompt("Nhập ghi chú đánh giá ứng viên:", current);
    if (next !== null) {
      const updated = { ...notes, [candId]: next };
      setNotes(updated);
      localStorage.setItem("emp_talent_notes", JSON.stringify(updated));
      toast.success("Đã cập nhật ghi chú ứng viên");
    }
  };

  return (
    <div className="ep-wrap">
      <style>{pageCss}</style>
      <div className="ep-head">
        <div>
          <h4>Kho ứng viên tiềm năng</h4>
          <p>Lưu trữ, phân loại và theo dõi các ứng viên chất lượng cao cho các đợt tuyển dụng</p>
        </div>
        <button className="ep-btn primary" onClick={() => nav("/employer/app/tim-ung-vien")}>
          <BsPersonPlusFill /> Tìm thêm ứng viên
        </button>
      </div>

      <div className="ep-card">
        <div className="ep-toolbar mb-3">
          <div className="ep-search">
            <BsSearch />
            <input
              placeholder="Tìm theo tên, email, vị trí..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
          <div className="d-flex gap-2">
            {["ALL", "Tiềm năng", "Phỏng vấn", "Đã đạt"].map((t) => (
              <button
                key={t}
                type="button"
                className={`ep-tab ${tagFilter === t ? "active" : ""}`}
                onClick={() => setTagFilter(t)}
              >
                {t === "ALL" ? `Tất cả (${poolCandidates.length})` : t}
              </button>
            ))}
          </div>
        </div>

        <div className="table-responsive">
          <table className="ep-table">
            <thead>
              <tr>
                <th>Ứng viên</th>
                <th>Vị trí quan tâm</th>
                <th>Phân loại</th>
                <th>Ghi chú NTD</th>
                <th className="text-end">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-4 text-muted">
                    Đang tải danh sách ứng viên từ CSDL...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-4 text-muted">
                    Không có ứng viên nào trong kho tiềm năng.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div className="ep-ava">{c.name.charAt(0).toUpperCase()}</div>
                        <div>
                          <div className="fw-semibold">{c.name}</div>
                          <small className="text-muted">
                            {c.email} {c.phone ? `• ${c.phone}` : ""}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>{c.position}</td>
                    <td>
                      <span
                        className={`ep-badge ${
                          c.tag === "Đã đạt" ? "green" : c.tag === "Phỏng vấn" ? "blue" : "amber"
                        }`}
                      >
                        {c.tag}
                      </span>
                    </td>
                    <td>
                      <span className="text-muted" style={{ fontSize: 13 }}>
                        {c.note}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="d-inline-flex gap-2">
                        <button
                          type="button"
                          className="ep-btn"
                          style={{ height: 32, fontSize: 12.5 }}
                          onClick={() => handleEditNote(c.candidateId)}
                        >
                          Ghi chú
                        </button>
                        <button
                          type="button"
                          className="ep-btn soft"
                          style={{ height: 32, fontSize: 12.5 }}
                          onClick={() => nav("/employer/app/ho-so-ung-tuyen")}
                        >
                          <BsEye /> Xem CV
                        </button>
                        <button
                          type="button"
                          className="ep-btn danger"
                          style={{ height: 32, fontSize: 12.5 }}
                          onClick={() => {
                            setRemovedIds((prev) => [...prev, c.candidateId]);
                            toast.info(`Đã bỏ ${c.name} khỏi kho tiềm năng`);
                          }}
                        >
                          <BsTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. ỨNG VIÊN BỊ CHẶN / DANH SÁCH ĐEN (/employer/app/ung-vien-bi-chan)
   ============================================================================ */
export function BlacklistPage() {
  const { candidates } = useEmployerData();
  const [keyword, setKeyword] = useState("");
  const [blocked, setBlocked] = useState(() => {
    try {
      const saved = localStorage.getItem("emp_blacklist");
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: "blk-1",
        name: "Nguyễn Văn Demo",
        email: "demo.blocked@procv.vn",
        reason: "Không tham gia phỏng vấn theo lịch đã xác nhận",
        blockedAt: "28/11/2026",
      },
    ];
  });
  const [selectedCand, setSelectedCand] = useState("");
  const [reason, setReason] = useState("");

  const saveBlocked = (list) => {
    setBlocked(list);
    localStorage.setItem("emp_blacklist", JSON.stringify(list));
  };

  const handleAddBlock = (e) => {
    e.preventDefault();
    const cand = candidates.find((c) => String(c.candidate_id) === String(selectedCand));
    if (!cand) {
      toast.warning("Vui lòng chọn ứng viên cần chặn");
      return;
    }
    if (blocked.some((b) => b.email === cand.email)) {
      toast.info("Ứng viên này đã có trong danh sách bị chặn");
      return;
    }
    const item = {
      id: `blk-${cand.candidate_id}`,
      name: `${cand.firstname || ""} ${cand.lastname || ""}`.trim(),
      email: cand.email,
      reason: reason.trim() || "Không phù hợp quy định tuyển dụng",
      blockedAt: new Date().toLocaleDateString("vi-VN"),
    };
    saveBlocked([item, ...blocked]);
    setSelectedCand("");
    setReason("");
    toast.success(`Đã thêm ${item.name} vào danh sách ứng viên bị chặn`);
  };

  const filtered = blocked.filter(
    (b) =>
      !keyword.trim() ||
      b.name.toLowerCase().includes(keyword.toLowerCase()) ||
      b.email.toLowerCase().includes(keyword.toLowerCase())
  );

  return (
    <div className="ep-wrap">
      <style>{pageCss}</style>
      <div className="ep-head">
        <div>
          <h4>Ứng viên bị chặn (Danh sách đen)</h4>
          <p>Các ứng viên trong danh sách này sẽ bị ẩn khỏi kết quả gợi ý và không thể ứng tuyển lại</p>
        </div>
      </div>

      <form className="ep-card" onSubmit={handleAddBlock}>
        <div className="fw-semibold mb-2">Thêm ứng viên vào danh sách chặn</div>
        <div className="d-flex flex-wrap gap-2">
          <select
            className="form-select"
            style={{ maxWidth: 280 }}
            value={selectedCand}
            onChange={(e) => setSelectedCand(e.target.value)}
          >
            <option value="">-- Chọn ứng viên từ hệ thống --</option>
            {candidates.map((c) => (
              <option key={`${c.job_id}-${c.candidate_id}`} value={c.candidate_id}>
                {c.firstname} {c.lastname} ({c.email})
              </option>
            ))}
          </select>
          <input
            type="text"
            className="form-control"
            style={{ flex: 1, minWidth: 220 }}
            placeholder="Lý do chặn (VD: Hủy lịch phỏng vấn không báo trước)..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <button type="submit" className="ep-btn danger">
            <BsSlashCircle /> Chặn ứng viên
          </button>
        </div>
      </form>

      <div className="ep-card">
        <div className="ep-toolbar mb-3">
          <div className="ep-search">
            <BsSearch />
            <input
              placeholder="Tìm ứng viên bị chặn..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
          <span className="ep-badge red">Đang chặn: {filtered.length} ứng viên</span>
        </div>

        <div className="table-responsive">
          <table className="ep-table">
            <thead>
              <tr>
                <th>Ứng viên</th>
                <th>Lý do chặn</th>
                <th>Ngày chặn</th>
                <th className="text-end">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-4 text-muted">
                    Danh sách ứng viên bị chặn đang trống.
                  </td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <div className="fw-semibold">{b.name}</div>
                      <small className="text-muted">{b.email}</small>
                    </td>
                    <td>{b.reason}</td>
                    <td>{b.blockedAt}</td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="ep-btn"
                        style={{ height: 32, fontSize: 12.5 }}
                        onClick={() => {
                          saveBlocked(blocked.filter((x) => x.id !== b.id));
                          toast.success(`Đã gỡ chặn ${b.name}`);
                        }}
                      >
                        Gỡ chặn
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   4. LỊCH SỬ HOẠT ĐỘNG (/employer/app/lich-su-hoat-dong)
   ============================================================================ */
export function ActivityHistoryPage() {
  const { jobs, candidates, loading } = useEmployerData();
  const [filterType, setFilterType] = useState("ALL");

  const logs = useMemo(() => {
    const jobLogs = jobs.slice(0, 8).map((j) => ({
      id: `j-${j.id}`,
      type: "JOB",
      title: `Đăng tin tuyển dụng: ${j.jname}`,
      detail: `Mã tin #${j.id} • Trạng thái: ${j.is_active ? "Đang hiển thị" : "Đã ẩn"}`,
      time: j.created_at ? String(j.created_at).slice(0, 16).replace("T", " ") : "Gần đây",
    }));
    const candLogs = candidates.slice(0, 12).map((c) => ({
      id: `c-${c.job_id}-${c.candidate_id}`,
      type: "CV",
      title: `Tiếp nhận hồ sơ từ ${c.firstname} ${c.lastname}`,
      detail: `Ứng tuyển vị trí ${c.jname || "tuyển dụng"} • Trạng thái: ${c.status}`,
      time: c.created_at ? String(c.created_at).slice(0, 16).replace("T", " ") : "Gần đây",
    }));
    return [...candLogs, ...jobLogs];
  }, [jobs, candidates]);

  const filtered = logs.filter((l) => filterType === "ALL" || l.type === filterType);

  return (
    <div className="ep-wrap">
      <style>{pageCss}</style>
      <div className="ep-head">
        <div>
          <h4>Lịch sử hoạt động</h4>
          <p>Nhật ký đăng tin, tiếp nhận hồ sơ và thao tác tuyển dụng của tài khoản</p>
        </div>
      </div>

      <div className="ep-card">
        <div className="ep-tabs">
          {[
            ["ALL", `Tất cả (${logs.length})`],
            ["CV", "Hồ sơ ứng tuyển"],
            ["JOB", "Tin tuyển dụng"],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              className={`ep-tab ${filterType === k ? "active" : ""}`}
              onClick={() => setFilterType(k)}
            >
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-4 text-muted">Đang tải nhật ký hoạt động...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-4 text-muted">Chưa có hoạt động nào.</div>
        ) : (
          <div className="d-grid gap-2">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="d-flex align-items-start justify-content-between gap-3 p-3 rounded-3"
                style={{ border: "1px solid #eef2f7", background: "#fbfdff" }}
              >
                <div className="d-flex align-items-start gap-3">
                  <div
                    className="ep-kpi-ico"
                    style={{
                      width: 38,
                      height: 38,
                      fontSize: 16,
                      background: item.type === "CV" ? "#e7f4fb" : "#ecfdf5",
                      color: item.type === "CV" ? "#0099cc" : "#059669",
                    }}
                  >
                    {item.type === "CV" ? <BsPeopleFill /> : <BsClockHistory />}
                  </div>
                  <div>
                    <div className="fw-semibold">{item.title}</div>
                    <small className="text-muted">{item.detail}</small>
                  </div>
                </div>
                <small className="text-muted text-nowrap">{item.time}</small>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   5. CÀI ĐẶT THÔNG TIN TÀI KHOẢN (/employer/app/cai-dat/thong-tin-tai-khoan)
   ============================================================================ */
export function EmployerSettingsPage() {
  const company = useSelector((state) => state.employerAuth.current.employer);
  const user = useSelector((state) => state.employerAuth.current);
  const [tab, setTab] = useState("account");
  const [contactName, setContactName] = useState(company?.contact_name || company?.name || "");
  const [phone, setPhone] = useState(company?.phone || "");
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [weeklyReport, setWeeklyReport] = useState(true);

  return (
    <div className="ep-wrap">
      <style>{pageCss}</style>
      <div className="ep-head">
        <div>
          <h4>Cài đặt tài khoản Nhà tuyển dụng</h4>
          <p>Quản lý thông tin đăng nhập, xác thực doanh nghiệp và thiết lập thông báo</p>
        </div>
        <span className="ep-badge green">
          <BsShieldCheck /> Tài khoản xác thực: Cấp 3/3
        </span>
      </div>

      <div className="ep-card">
        <div className="ep-tabs">
          <button
            type="button"
            className={`ep-tab ${tab === "account" ? "active" : ""}`}
            onClick={() => setTab("account")}
          >
            Thông tin tài khoản
          </button>
          <button
            type="button"
            className={`ep-tab ${tab === "security" ? "active" : ""}`}
            onClick={() => setTab("security")}
          >
            <BsKey /> Đổi mật khẩu
          </button>
          <button
            type="button"
            className={`ep-tab ${tab === "notify" ? "active" : ""}`}
            onClick={() => setTab("notify")}
          >
            <BsEnvelopeCheck /> Cài đặt thông báo
          </button>
        </div>

        {tab === "account" && (
          <div className="row g-3" style={{ maxWidth: 720 }}>
            <div className="col-md-6">
              <label className="form-label fw-semibold">Mã Nhà tuyển dụng</label>
              <input className="form-control" value={`NTD-${String(company?.id || 1).padStart(5, "0")}`} disabled />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold">Email đăng nhập</label>
              <input className="form-control" value={user?.email || "employer@procv.site"} disabled />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold">Người liên hệ</label>
              <input
                className="form-control"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold">Số điện thoại liên hệ</label>
              <input
                className="form-control"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="col-12">
              <button
                type="button"
                className="ep-btn primary"
                onClick={() => toast.success("Đã lưu thông tin tài khoản")}
              >
                Lưu thay đổi
              </button>
            </div>
          </div>
        )}

        {tab === "security" && (
          <div className="row g-3" style={{ maxWidth: 460 }}>
            <div className="col-12">
              <label className="form-label fw-semibold">Mật khẩu hiện tại</label>
              <input type="password" className="form-control" placeholder="••••••••" />
            </div>
            <div className="col-12">
              <label className="form-label fw-semibold">Mật khẩu mới</label>
              <input type="password" className="form-control" placeholder="Tối thiểu 6 ký tự" />
            </div>
            <div className="col-12">
              <label className="form-label fw-semibold">Xác nhận mật khẩu mới</label>
              <input type="password" className="form-control" placeholder="Nhập lại mật khẩu mới" />
            </div>
            <div className="col-12">
              <button
                type="button"
                className="ep-btn primary"
                onClick={() => toast.success("Đã cập nhật mật khẩu bảo mật")}
              >
                Cập nhật mật khẩu
              </button>
            </div>
          </div>
        )}

        {tab === "notify" && (
          <div className="d-grid gap-3" style={{ maxWidth: 620 }}>
            <label className="d-flex align-items-center justify-content-between p-3 rounded-3 border">
              <div>
                <div className="fw-semibold">Nhận email khi có ứng viên mới ứng tuyển</div>
                <small className="text-muted">Gửi thông báo ngay khi ứng viên nộp CV vào tin tuyển dụng</small>
              </div>
              <input
                type="checkbox"
                className="form-check-input"
                checked={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.checked)}
              />
            </label>
            <label className="d-flex align-items-center justify-content-between p-3 rounded-3 border">
              <div>
                <div className="fw-semibold">Báo cáo hiệu quả chiến dịch hàng tuần</div>
                <small className="text-muted">Tổng hợp lượt xem tin và số CV tiếp nhận vào sáng thứ 2</small>
              </div>
              <input
                type="checkbox"
                className="form-check-input"
                checked={weeklyReport}
                onChange={(e) => setWeeklyReport(e.target.checked)}
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   6. THÔNG BÁO HỆ THỐNG (/employer/app/thong-bao)
   ============================================================================ */
export function SystemNotificationsPage() {
  const nav = useNavigate();
  const { candidates } = useEmployerData();
  const [readAll, setReadAll] = useState(false);

  const notifications = useMemo(() => {
    const cvNotifs = candidates.slice(0, 8).map((c, idx) => ({
      id: `cv-${c.job_id}-${c.candidate_id}`,
      title: `Ứng viên mới: ${c.firstname} ${c.lastname}`,
      body: `Đã nộp hồ sơ ứng tuyển vào vị trí "${c.jname || "Tin tuyển dụng"}"`,
      time: c.created_at ? String(c.created_at).slice(0, 16).replace("T", " ") : "Mới đây",
      unread: !readAll && idx < 3,
      link: "/employer/app/ho-so-ung-tuyen",
    }));
    const sysNotifs = [
      {
        id: "sys-1",
        title: "Tài khoản doanh nghiệp đã đạt xác thực Cấp 3/3",
        body: "Doanh nghiệp của bạn được ưu tiên hiển thị huy hiệu xác thực và gợi ý AI Match.",
        time: "Hôm nay",
        unread: !readAll,
        link: "/employer/app/trang-cong-ty",
      },
      {
        id: "sys-2",
        title: "Tính năng Tìm ứng viên AI Match đã sẵn sàng",
        body: "Hệ thống tự động chấm điểm mức độ phù hợp giữa CV ứng viên và tin tuyển dụng của bạn.",
        time: "Hôm qua",
        unread: false,
        link: "/employer/app/tim-ung-vien",
      },
    ];
    return [...cvNotifs, ...sysNotifs];
  }, [candidates, readAll]);

  return (
    <div className="ep-wrap">
      <style>{pageCss}</style>
      <div className="ep-head">
        <div>
          <h4>Thông báo hệ thống</h4>
          <p>Cập nhật hồ sơ ứng tuyển mới nhất và thông báo từ ban quản trị</p>
        </div>
        <button
          type="button"
          className="ep-btn soft"
          onClick={() => {
            setReadAll(true);
            toast.success("Đã đánh dấu tất cả thông báo là đã đọc");
          }}
        >
          <BsCheck2All /> Đánh dấu đã đọc tất cả
        </button>
      </div>

      <div className="ep-card d-grid gap-2">
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => nav(n.link)}
            className="d-flex align-items-start justify-content-between gap-3 p-3 rounded-3"
            style={{
              cursor: "pointer",
              border: n.unread ? "1px solid #bae6fd" : "1px solid #eef2f7",
              background: n.unread ? "#f0f9ff" : "#fff",
            }}
          >
            <div className="d-flex align-items-start gap-3">
              <div
                className="ep-kpi-ico"
                style={{
                  width: 38,
                  height: 38,
                  fontSize: 16,
                  background: n.unread ? "#0099cc" : "#f1f5f9",
                  color: n.unread ? "#fff" : "#64748b",
                }}
              >
                <BsBellFill />
              </div>
              <div>
                <div className="fw-semibold">
                  {n.title}{" "}
                  {n.unread && (
                    <span className="ep-badge blue ms-1" style={{ fontSize: 11 }}>
                      Mới
                    </span>
                  )}
                </div>
                <div className="text-muted" style={{ fontSize: 13.5 }}>
                  {n.body}
                </div>
              </div>
            </div>
            <small className="text-muted text-nowrap">{n.time}</small>
          </div>
        ))}
      </div>
    </div>
  );
}
