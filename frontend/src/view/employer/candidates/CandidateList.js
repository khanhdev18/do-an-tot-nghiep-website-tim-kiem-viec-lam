import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  BsSearch,
  BsInbox,
  BsCheckCircleFill,
  BsCalendarCheck,
  BsXCircle,
  BsBookmarkStar,
  BsSlashCircle,
  BsBoxArrowUpRight,
  BsInfoCircle,
  BsBriefcase,
  BsMortarboard,
  BsGeoAlt,
  BsEnvelopePaper,
  BsPersonCheckFill,
  BsAward,
  BsStar,
  BsStarFill,
  BsTrash,
  BsChevronRight,
  BsChevronDown,
  BsPrinter,
  BsZoomIn,
  BsZoomOut,
  BsArrowCounterclockwise,
} from "react-icons/bs";
import { toast } from "react-toastify";
import employerApi from "../../../api/employer";
import jobApi from "../../../api/job";
import locationApi from "../../../api/location";
import industryApi from "../../../api/industry";
import jlevelApi from "../../../api/jlevel";

const STATUS_META = {
  WAITING: { label: "Hồ sơ mới", bg: "#e7f4fb", color: "#0077a8", dot: "#0099cc", final: false },
  BROWSING_RESUME: { label: "Đã tiếp nhận", bg: "#eff6ff", color: "#2563eb", dot: "#2563eb", final: false },
  BROWSING_INTERVIEW: { label: "Mời phỏng vấn", bg: "#fffbeb", color: "#d97706", dot: "#f59e0b", final: false },
  PASSED: { label: "Trúng tuyển", bg: "#e6f7f2", color: "#0077a8", dot: "#0099cc", final: true },
  RESUME_FAILED: { label: "Không phù hợp", bg: "#fef2f2", color: "#dc2626", dot: "#ef4444", final: true },
  INTERVIEW_FAILED: { label: "Trượt phỏng vấn", bg: "#fef2f2", color: "#dc2626", dot: "#ef4444", final: true },
};

const AI_TONE_STYLE = {
  high: { bg: "#e7f4fb", border: "#bae6fd", numColor: "#0077a8", textColor: "#0369a1" },
  good: { bg: "#f0fdf4", border: "#bbf7d0", numColor: "#059669", textColor: "#047857" },
  medium: { bg: "#fffbeb", border: "#fde68a", numColor: "#d97706", textColor: "#b45309" },
  low: { bg: "#ffffff", border: "#e2e8f0", numColor: "#0f172a", textColor: "#475569" },
};

const cvCss = `
.cvm-page{margin:-16px -16px 0;background:#f3f6f9;min-height:calc(100vh - 54px);padding-bottom:28px}
.cvm-subbar{
  background:#fff;border-bottom:1px solid #e2e8f0;padding:11px 24px;
  display:flex;align-items:center;justify-content:space-between;
}
.cvm-subbar h5{margin:0;font-size:15.5px;font-weight:700;color:#0f172a}

/* ===== 1. CV ỨNG TUYỂN (3 CỘT CHUẨN PROCV) ===== */
.cva-grid{
  max-width:1480px;margin:0 auto;padding:16px 18px 0;
  display:grid;grid-template-columns:315px minmax(0,1fr) 365px;gap:16px;align-items:start;
}
.cva-pane{
  background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;
  height:calc(100vh - 132px);min-height:620px;display:flex;flex-direction:column;
  box-shadow:0 2px 8px rgba(15,23,42,.03);overflow:hidden;
}
.cva-pane-right{
  background:#fff;border:1px solid #e2e8f0;border-radius:14px;
  height:calc(100vh - 132px);min-height:620px;display:flex;flex-direction:column;
  box-shadow:0 2px 8px rgba(15,23,42,.03);overflow:hidden;
}
.cva-right-head{
  padding:14px 18px;border-bottom:1px solid #f1f5f9;
  display:flex;align-items:center;justify-content:space-between;gap:8px;flex-shrink:0;background:#fff;
}
.cva-right-head h6{margin:0;font-size:15.5px;font-weight:800;color:#0f172a}
.cva-right-scroll{flex:1;overflow-y:auto;padding:14px 18px 22px}
.cva-sec{padding:14px 0;border-top:1px solid #eef2f7}
.cva-sec:first-child{padding-top:2px;border-top:0}
.cva-sec-title{font-size:14px;font-weight:700;color:#0f172a;margin:0 0 10px}
.cva-kv{display:grid;grid-template-columns:108px minmax(0,1fr);row-gap:9px;column-gap:10px;font-size:13px;align-items:start}
.cva-kv-k{color:#64748b;line-height:1.45}
.cva-kv-v{color:#0f172a;font-weight:500;line-height:1.45;word-break:break-word}

.cva-status-pill{
  display:inline-flex;align-items:center;gap:6px;padding:4px 11px;border-radius:999px;
  font-size:12px;font-weight:700;line-height:1.2;
}
.cva-status-dot{width:7px;height:7px;border-radius:50%;display:inline-block}

.cva-outline-btn{
  height:36px;border-radius:9px;border:1px solid #d5dde7;background:#fff;color:#1e293b;
  font-size:13px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;
  gap:6px;cursor:pointer;transition:all .14s;padding:0 10px;
}
.cva-outline-btn:hover{border-color:#0099cc;color:#0077a8;background:#f4fbff}
.cva-outline-btn.saved{border-color:#7dd3fc;background:#eaf6fb;color:#0077a8}
.cva-outline-btn.block{border-color:#fca5a5;color:#ef4444;background:#fff}
.cva-outline-btn.block:hover{background:#fef2f2;border-color:#ef4444}
.cva-del-link{
  border:0;background:transparent;color:#ef4444;font-size:13px;font-weight:500;
  display:inline-flex;align-items:center;gap:6px;cursor:pointer;padding:4px 8px;border-radius:6px;
}
.cva-del-link:hover{background:#fef2f2;color:#dc2626}

.cva-ai-pill{
  display:inline-flex;align-items:center;gap:5px;padding:3px 11px;border-radius:999px;
  font-size:12.5px;border:1px solid #e2e8f0;background:#fff;
}
.cva-why-btn{
  border:0;background:none;padding:0;color:#0077a8;font-size:13px;font-weight:600;
  display:inline-flex;align-items:center;gap:3px;cursor:pointer;margin-top:4px;
}
.cva-why-btn:hover{color:#005f87;text-decoration:underline}

.cva-star-btn{
  border:0;background:none;padding:2px 4px 2px 0;font-size:21px;line-height:1;
  cursor:pointer;transition:transform .12s;
}
.cva-star-btn:hover{transform:scale(1.14)}

.cva-pane-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;flex-shrink:0}
.cva-pane-head h6{margin:0;font-size:15px;font-weight:800;color:#0f172a}
.cva-search{position:relative;margin-bottom:8px;flex-shrink:0}
.cva-search input{
  width:100%;height:36px;border:1px solid #dbe3ed;border-radius:8px;
  padding:0 10px 0 32px;font-size:13px;outline:none;
}
.cva-search input:focus{border-color:#0099cc}
.cva-search svg{position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#94a3b8;font-size:13px}

.cva-item{
  border:1px solid #eef2f6;border-radius:11px;padding:11px 12px;cursor:pointer;
  transition:all .14s;background:#fff;margin-bottom:8px;
}
.cva-item:hover{border-color:#7dd3fc;background:#f8fdff}
.cva-item.active{border-color:#0077a8;background:#eaf6fb}

.cva-preview-well{
  flex:1;background:#f1f5f9;border:1px dashed #cbd5e1;border-radius:12px;
  padding:18px;overflow-y:auto;display:flex;flex-direction:column;align-items:center;
}
.cva-a4{
  width:100%;max-width:740px;background:#fff;border:1px solid #e2e8f0;border-radius:10px;
  padding:28px 32px;box-shadow:0 4px 18px rgba(15,23,42,.06);transform-origin:top center;
}
.cva-act-btn{
  width:100%;height:35px;border-radius:9px;border:1px solid #dbe3ed;background:#fff;
  color:#1e293b;font-size:12.8px;font-weight:600;display:inline-flex;align-items:center;
  justify-content:center;gap:6px;cursor:pointer;transition:all .14s;
}
.cva-act-btn:hover{border-color:#0099cc;color:#0077a8;background:#f4fbff}
.cva-act-btn.primary{background:#0077a8;border-color:#0077a8;color:#fff}
.cva-act-btn.primary:hover{background:#005f87}
.cva-act-btn.danger:hover{border-color:#fecaca;background:#fef2f2;color:#dc2626}

/* ===== 2. TÌM CV (2 CỘT BỘ LỌC + ỨNG VIÊN PHÙ HỢP GIỐNG HÌNH 2) ===== */
.cvs-wrap{max-width:1420px;margin:0 auto;padding:18px 22px 0}
.cvs-grid{display:grid;grid-template-columns:285px minmax(0,1fr);gap:18px;align-items:start;margin-top:14px}
.cvs-filter{
  background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;
  max-height:calc(100vh - 170px);overflow-y:auto;position:sticky;top:70px;
  box-shadow:0 2px 8px rgba(15,23,42,.03);
}
.cvs-flabel{font-size:12.5px;font-weight:700;color:#1e293b;margin-bottom:5px;display:flex;align-items:center;gap:5px}
.cvs-finput{
  width:100%;height:35px;border:1px solid #dbe3ed;border-radius:8px;padding:0 10px;
  font-size:12.5px;outline:none;background:#fff;
}
.cvs-finput:focus{border-color:#0099cc}
.cvs-main{
  background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:20px 22px;
  min-height:540px;box-shadow:0 2px 8px rgba(15,23,42,.03);
}
.cvs-cand-card{
  border:1px solid #e6edf5;border-radius:14px;padding:16px 18px;margin-bottom:12px;
  transition:all .15s;background:#fff;
}
.cvs-cand-card:hover{border-color:#0099cc;box-shadow:0 6px 18px rgba(0,153,204,.08)}

@media(max-width:1150px){
  .cva-grid,.cvs-grid{grid-template-columns:1fr}
  .cva-pane{min-height:auto}
  .cvs-filter{position:static;max-height:none}
}
`;

function saveToTalentPoolStorage(cand, noteText = "") {
  try {
    const list = JSON.parse(localStorage.getItem("emp_talent_pool") || "[]");
    const cid = cand.candidate_id || cand.id;
    const fullName = `${cand.firstname || ""} ${cand.lastname || ""}`.trim() || "Ứng viên";
    const entry = {
      id: `pool-${cid}`,
      candidateId: cid,
      name: fullName,
      email: cand.email || "",
      phone: cand.phone || "",
      jobApplied: cand.jname || "Hồ sơ tìm kiếm CV",
      skills: (cand.skills || []).map((s) => (typeof s === "string" ? s : s.name)).filter(Boolean),
      note: noteText || "Ứng viên tiềm năng đáng giữ liên lạc",
      savedAt: new Date().toISOString(),
      expiresIn: "12 tháng",
    };
    const idx = list.findIndex((x) => Number(x.candidateId) === Number(cid));
    if (idx >= 0) list[idx] = { ...list[idx], ...entry };
    else list.unshift(entry);
    localStorage.setItem("emp_talent_pool", JSON.stringify(list));
  } catch {}
}

/* ============================================================================
   PHẦN A: TRANG CV ỨNG TUYỂN 3 CỘT (/employer/app/ho-so-ung-tuyen?job=...&application=...)
   ============================================================================ */
function AppliedCvWorkspace() {
  const company = useSelector((state) => state.employerAuth.current.employer);
  const isAuth = useSelector((state) => state.employerAuth.isAuth);
  const [searchParams, setSearchParams] = useSearchParams();

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [keyword, setKeyword] = useState("");
  const [jobFilter, setJobFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortOrder, setSortOrder] = useState("NEWEST");
  const [selectedKey, setSelectedKey] = useState("");

  // Trạng thái xử lý, đánh giá nội bộ & xem trước CV
  const [updating, setUpdating] = useState(false);
  const [reopenOverrideKey, setReopenOverrideKey] = useState("");
  const [showAiWhy, setShowAiWhy] = useState(false);
  const [zoom, setZoom] = useState(100);

  const [ratingInput, setRatingInput] = useState(0);
  const [hoverStar, setHoverStar] = useState(0);
  const [evalNote, setEvalNote] = useState("");
  const [savingEval, setSavingEval] = useState(false);

  const [savedPoolIds, setSavedPoolIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("emp_talent_pool") || "[]").map((x) =>
        Number(x.candidateId)
      );
    } catch {
      return [];
    }
  });
  const [blockedIds, setBlockedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("emp_blacklist") || "[]").map((x) =>
        String(x.id || "")
      );
    } catch {
      return [];
    }
  });

  // Đồng bộ URL query ?job=jb_...&application=app_...
  const syncUrlParams = (appItem, explicitJobFilter = null) => {
    if (!appItem) return;
    const jCode = appItem.job_code || `jb_${appItem.job_id}`;
    const aCode = appItem.app_code || `app_${appItem.job_id}_${appItem.candidate_id}`;
    const next = { job: jCode, application: aCode };
    if (explicitJobFilter && explicitJobFilter !== "ALL") {
      const foundJob = jobs.find((j) => String(j.id) === String(explicitJobFilter));
      if (foundJob?.job_code) next.job = foundJob.job_code;
    }
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!isAuth || !company?.id) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const jobRes = await employerApi.getJobList(company.id, "").catch(() => []);
        const jArr = Array.isArray(jobRes) ? jobRes : [];
        if (mounted) setJobs(jArr);

        const candRes = await employerApi.getCandidateList("", "", "").catch(() => []);
        if (!mounted) return;
        const arr = Array.isArray(candRes) ? candRes : [];
        setApplications(arr);

        const qJob = searchParams.get("job") || "";
        const qApp = searchParams.get("application") || "";

        let matchedApp = null;
        if (qApp) {
          matchedApp = arr.find(
            (a) =>
              a.app_code === qApp || `${a.job_id}_${a.candidate_id}` === qApp
          );
        }

        // Nếu chỉ truyền ?job=... (ví dụ điều hướng từ Tin tuyển dụng / Chiến dịch)
        if (!matchedApp && qJob) {
          const targetJob = jArr.find(
            (j) => j.job_code === qJob || String(j.id) === qJob
          );
          if (targetJob) {
            setJobFilter(String(targetJob.id));
            matchedApp = arr.find((a) => Number(a.job_id) === Number(targetJob.id)) || null;
          }
        }

        const initial = matchedApp || arr[0] || null;
        if (initial) {
          setSelectedKey(`${initial.job_id}_${initial.candidate_id}`);
          setSearchParams(
            {
              job: initial.job_code || `jb_${initial.job_id}`,
              application: initial.app_code || `app_${initial.job_id}_${initial.candidate_id}`,
            },
            { replace: true }
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuth, company?.id]);

  // Đếm số lượng CV thực tế theo từng tin tuyển dụng từ danh sách đang có
  const appCountByJob = useMemo(() => {
    const map = {};
    applications.forEach((a) => {
      const jid = Number(a.job_id);
      map[jid] = (map[jid] || 0) + 1;
    });
    return map;
  }, [applications]);

  const filtered = useMemo(() => {
    const out = applications.filter((c) => {
      const fullName = `${c.firstname || ""} ${c.lastname || ""}`.toLowerCase();
      const matchKw =
        !keyword.trim() ||
        fullName.includes(keyword.toLowerCase()) ||
        (c.email || "").toLowerCase().includes(keyword.toLowerCase()) ||
        (c.jname || "").toLowerCase().includes(keyword.toLowerCase());
      const matchJob = jobFilter === "ALL" || Number(c.job_id) === Number(jobFilter);
      const matchStatus =
        statusFilter === "ALL" ||
        (statusFilter === "REJECTED_ANY"
          ? c.status === "RESUME_FAILED" || c.status === "INTERVIEW_FAILED"
          : c.status === statusFilter);
      return matchKw && matchStatus && matchJob;
    });

    if (sortOrder === "OLDEST") {
      return [...out].reverse();
    }
    if (sortOrder === "AI_DESC") {
      return [...out].sort((a, b) => Number(b.ai_score || 0) - Number(a.ai_score || 0));
    }
    return out;
  }, [applications, keyword, jobFilter, statusFilter, sortOrder]);

  const uniquePeople = useMemo(
    () => new Set(filtered.map((x) => x.candidate_id)).size,
    [filtered]
  );

  const selectedApp = useMemo(
    () =>
      filtered.find((x) => `${x.job_id}_${x.candidate_id}` === selectedKey) ||
      filtered[0] ||
      null,
    [filtered, selectedKey]
  );

  // Khi chuyển sang CV khác, nạp lại điểm sao & ghi chú nội bộ từ CSDL
  useEffect(() => {
    if (!selectedApp) {
      setRatingInput(0);
      setEvalNote("");
      setShowAiWhy(false);
      return;
    }
    setRatingInput(Number(selectedApp.rating || 0));
    setEvalNote(selectedApp.employer_note || "");
    setShowAiWhy(false);
  }, [selectedApp?.job_id, selectedApp?.candidate_id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSelectItem = (item) => {
    const k = `${item.job_id}_${item.candidate_id}`;
    setSelectedKey(k);
    syncUrlParams(item, jobFilter);
  };

  const handleJobFilterChange = (val) => {
    setJobFilter(val);
    const nextList =
      val === "ALL"
        ? applications
        : applications.filter((a) => Number(a.job_id) === Number(val));
    if (nextList.length > 0) {
      const first = nextList[0];
      setSelectedKey(`${first.job_id}_${first.candidate_id}`);
      syncUrlParams(first, val);
    } else if (val !== "ALL") {
      const targetJob = jobs.find((j) => Number(j.id) === Number(val));
      if (targetJob) {
        setSearchParams({ job: targetJob.job_code || `jb_${targetJob.id}` }, { replace: true });
      }
    }
  };

  const handleDecision = async (actType, step = "step1", labelText = "") => {
    if (!selectedApp) return;
    setUpdating(true);
    try {
      const res = await employerApi.processApplying({
        job_id: selectedApp.job_id,
        candidate_id: selectedApp.candidate_id,
        jname: selectedApp.jname,
        actType,
        step,
        title: `Phản hồi hồ sơ ứng tuyển vị trí ${selectedApp.jname}`,
        content:
          evalNote.trim() ||
          `Nhà tuyển dụng ${company?.name || ""} đã cập nhật trạng thái hồ sơ của bạn: ${labelText}.`,
      });
      const nextSt =
        res?.status ||
        (actType === "VIEWED"
          ? "BROWSING_RESUME"
          : actType === "ACCEPT" && step === "step1"
          ? "BROWSING_INTERVIEW"
          : actType === "ACCEPT"
          ? "PASSED"
          : step === "step2"
          ? "INTERVIEW_FAILED"
          : "RESUME_FAILED");

      setApplications((prev) =>
        prev.map((item) =>
          item.job_id === selectedApp.job_id && item.candidate_id === selectedApp.candidate_id
            ? { ...item, status: nextSt }
            : item
        )
      );
      setReopenOverrideKey("");
      toast.success(`Đã cập nhật trạng thái: ${STATUS_META[nextSt]?.label || nextSt}`);
    } catch {
      toast.error("Không thể cập nhật trạng thái hồ sơ");
    } finally {
      setUpdating(false);
    }
  };

  const handleSaveEvaluation = async (nextRating = ratingInput, nextNote = evalNote, silent = false) => {
    if (!selectedApp) return;
    setSavingEval(true);
    try {
      await employerApi.evaluateApplying({
        job_id: selectedApp.job_id,
        candidate_id: selectedApp.candidate_id,
        rating: nextRating,
        employer_note: nextNote,
      });
      setApplications((prev) =>
        prev.map((item) =>
          item.job_id === selectedApp.job_id && item.candidate_id === selectedApp.candidate_id
            ? { ...item, rating: nextRating, employer_note: nextNote }
            : item
        )
      );
      if (!silent) toast.success("Đã lưu đánh giá nội bộ!");
    } catch {
      if (!silent) toast.error("Không thể lưu đánh giá nội bộ");
    } finally {
      setSavingEval(false);
    }
  };

  const handleStarClick = (starVal) => {
    const next = ratingInput === starVal ? 0 : starVal;
    setRatingInput(next);
    handleSaveEvaluation(next, evalNote, false);
  };

  const handleSaveToPool = () => {
    if (!selectedApp) return;
    saveToTalentPoolStorage(selectedApp, evalNote);
    setSavedPoolIds((prev) => Array.from(new Set([...prev, Number(selectedApp.candidate_id)])));
    toast.success("Đã lưu hồ sơ vào Kho ứng viên tiềm năng!");
  };

  const handleBlockCandidate = () => {
    if (!selectedApp) return;
    const fullName = `${selectedApp.firstname || ""} ${selectedApp.lastname || ""}`.trim();
    const ok = window.confirm(
      `Chặn ứng viên "${fullName}"? Ứng viên bị chặn sẽ chuyển vào Danh sách đen và không thể nộp lại CV.`
    );
    if (!ok) return;
    try {
      const blk = JSON.parse(localStorage.getItem("emp_blacklist") || "[]");
      const bid = `blk-${selectedApp.candidate_id}`;
      if (!blk.some((x) => x.id === bid)) {
        blk.unshift({
          id: bid,
          name: fullName,
          email: selectedApp.email,
          reason: evalNote.trim() || "Chặn từ trang xử lý hồ sơ ứng tuyển",
          blockedAt: new Date().toLocaleDateString("vi-VN"),
        });
        localStorage.setItem("emp_blacklist", JSON.stringify(blk));
      }
      setBlockedIds((prev) => Array.from(new Set([...prev, bid])));
      toast.info(`Đã chặn ứng viên ${fullName}`);
    } catch {}
  };

  const handleDeleteApplication = async () => {
    if (!selectedApp) return;
    const fullName = `${selectedApp.firstname || ""} ${selectedApp.lastname || ""}`.trim();
    const ok = window.confirm(
      `Xóa hồ sơ ứng tuyển của "${fullName}" ở vị trí "${selectedApp.jname}" khỏi hệ thống?`
    );
    if (!ok) return;
    try {
      await employerApi.deleteApplying({
        job_id: selectedApp.job_id,
        candidate_id: selectedApp.candidate_id,
      });
      const remaining = applications.filter(
        (item) =>
          !(item.job_id === selectedApp.job_id && item.candidate_id === selectedApp.candidate_id)
      );
      setApplications(remaining);
      if (remaining.length > 0) {
        const nextFirst = remaining[0];
        setSelectedKey(`${nextFirst.job_id}_${nextFirst.candidate_id}`);
        syncUrlParams(nextFirst, jobFilter);
      } else {
        setSelectedKey("");
        setSearchParams({}, { replace: true });
      }
      toast.success("Đã xóa hồ sơ ứng tuyển!");
    } catch {
      toast.error("Không thể xóa hồ sơ ứng tuyển");
    }
  };

  const currentSt = selectedApp
    ? STATUS_META[selectedApp.status] || STATUS_META.WAITING
    : STATUS_META.WAITING;
  const currentKey = selectedApp ? `${selectedApp.job_id}_${selectedApp.candidate_id}` : "";
  const isFinalResult = currentSt.final && reopenOverrideKey !== currentKey;
  const isSavedInPool = selectedApp
    ? savedPoolIds.includes(Number(selectedApp.candidate_id))
    : false;
  const isBlocked = selectedApp
    ? blockedIds.includes(`blk-${selectedApp.candidate_id}`)
    : false;
  const aiTone = AI_TONE_STYLE[selectedApp?.ai_tone || "low"] || AI_TONE_STYLE.low;

  const validSkills = selectedApp
    ? Array.from(new Set((selectedApp.skills || []).map((s) => s?.name).filter(Boolean)))
    : [];
  const validExps = selectedApp
    ? (selectedApp.experiences || []).filter((ex) => ex?.name || ex?.company)
    : [];
  const validEdus = selectedApp
    ? (selectedApp.educations || []).filter((ed) => ed?.major || ed?.school)
    : [];
  const validProjs = selectedApp
    ? (selectedApp.projects || []).filter((p) => p?.name)
    : [];
  const validCerts = selectedApp
    ? (selectedApp.certificates || []).filter((c) => c?.name)
    : [];

  return (
    <div className="cvm-page">
      <style>{cvCss}</style>

      <div className="cvm-subbar">
        <h5>CV ứng tuyển</h5>
        {selectedApp && (
          <span className="text-muted d-none d-md-inline" style={{ fontSize: 12 }}>
            Mã hồ sơ: <b className="text-dark">{selectedApp.app_code}</b> · Mã tin:{" "}
            <b className="text-dark">{selectedApp.job_code}</b>
          </span>
        )}
      </div>

      <div className="cva-grid">
        {/* ==================== CỘT 1: DANH SÁCH ỨNG VIÊN ==================== */}
        <div className="cva-pane">
          <div className="cva-pane-head">
            <h6>Ứng viên</h6>
            <span className="text-muted" style={{ fontSize: 12 }}>
              {uniquePeople} người · {filtered.length} CV
            </span>
          </div>

          <div className="cva-search">
            <BsSearch />
            <input
              type="text"
              placeholder="Tên, email, CV"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>

          <select
            className="form-select form-select-sm rounded-3 mb-2 flex-shrink-0"
            value={jobFilter}
            onChange={(e) => handleJobFilterChange(e.target.value)}
          >
            <option value="ALL">Tất cả tin tuyển dụng ({applications.length} CV)</option>
            {jobs.map((j) => {
              const liveCnt =
                appCountByJob[Number(j.id)] !== undefined
                  ? appCountByJob[Number(j.id)]
                  : Number(j.applicants_count || 0);
              return (
                <option key={j.id} value={j.id}>
                  {j.jname} ({liveCnt} CV)
                </option>
              );
            })}
          </select>

          <div className="row g-2 mb-3 flex-shrink-0">
            <div className="col-6">
              <select
                className="form-select form-select-sm rounded-3"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">Trạng thái</option>
                <option value="WAITING">Hồ sơ mới</option>
                <option value="BROWSING_RESUME">Đã tiếp nhận</option>
                <option value="BROWSING_INTERVIEW">Mời phỏng vấn</option>
                <option value="PASSED">Trúng tuyển</option>
                <option value="REJECTED_ANY">Không phù hợp</option>
              </select>
            </div>
            <div className="col-6">
              <select
                className="form-select form-select-sm rounded-3"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="NEWEST">Mới nhất</option>
                <option value="OLDEST">Cũ nhất</option>
                <option value="AI_DESC">Điểm AI cao</option>
              </select>
            </div>
          </div>

          <div className="flex-grow-1 overflow-auto pe-1">
            {loading ? (
              <div className="text-center py-5 text-muted small">Đang tải danh sách CV...</div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <BsInbox className="fs-2 mb-2 opacity-50" />
                <div className="small">Không tìm thấy CV phù hợp</div>
              </div>
            ) : (
              filtered.map((item) => {
                const k = `${item.job_id}_${item.candidate_id}`;
                const active =
                  selectedApp && `${selectedApp.job_id}_${selectedApp.candidate_id}` === k;
                const st = STATUS_META[item.status] || STATUS_META.WAITING;
                return (
                  <div
                    key={k}
                    className={`cva-item ${active ? "active" : ""}`}
                    onClick={() => handleSelectItem(item)}
                  >
                    <div className="d-flex align-items-start justify-content-between gap-2 mb-1">
                      <div className="fw-bold text-dark text-truncate" style={{ fontSize: 13.5 }}>
                        {item.firstname} {item.lastname}
                      </div>
                      <span
                        className="badge rounded-pill flex-shrink-0"
                        style={{ background: st.bg, color: st.color, fontSize: 10.5 }}
                      >
                        ● {st.label}
                      </span>
                    </div>

                    <div className="text-truncate fw-semibold" style={{ fontSize: 12, color: "#0077a8" }}>
                      {item.jname}
                    </div>

                    <div
                      className="d-flex align-items-center justify-content-between gap-2 mt-1"
                      style={{ fontSize: 11.2 }}
                    >
                      <span className="text-muted text-truncate">
                        {item.appliedTime || "Gần đây"}
                      </span>
                      <span className="d-inline-flex align-items-center gap-2 flex-shrink-0">
                        {Number(item.rating || 0) > 0 && (
                          <span style={{ color: "#f59e0b", fontWeight: 700 }}>
                            ★ {item.rating}
                          </span>
                        )}
                        <span
                          className="px-2 py-0 rounded-pill border"
                          style={{
                            background: item.ai_score >= 55 ? "#eaf6fb" : "#f8fafc",
                            color: item.ai_score >= 55 ? "#0077a8" : "#475569",
                            fontWeight: 700,
                            fontSize: 10.5,
                          }}
                        >
                          AI {item.ai_score ?? 0}
                        </span>
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ==================== CỘT 2: XEM TRƯỚC CV ==================== */}
        <div className="cva-pane">
          <div className="cva-pane-head">
            <div className="d-flex align-items-center gap-2">
              <h6>Xem trước CV</h6>
              {selectedApp && (
                <span
                  className="badge rounded-pill"
                  style={{ background: "#eaf6fb", color: "#0077a8", fontWeight: 600, fontSize: 11 }}
                >
                  CV trực tuyến
                </span>
              )}
            </div>

            {selectedApp && (
              <div className="d-flex align-items-center gap-1">
                <button
                  type="button"
                  className="btn btn-sm btn-light border px-2 py-0"
                  style={{ height: 28 }}
                  onClick={() => setZoom((z) => Math.max(80, z - 10))}
                  title="Thu nhỏ"
                >
                  <BsZoomOut size={12} />
                </button>
                <span className="small text-muted px-1" style={{ fontSize: 11.5, minWidth: 38, textAlign: "center" }}>
                  {zoom}%
                </span>
                <button
                  type="button"
                  className="btn btn-sm btn-light border px-2 py-0"
                  style={{ height: 28 }}
                  onClick={() => setZoom((z) => Math.min(120, z + 10))}
                  title="Phóng to"
                >
                  <BsZoomIn size={12} />
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-light border px-2 py-0 ms-1 d-inline-flex align-items-center gap-1"
                  style={{ height: 28, fontSize: 12 }}
                  onClick={() => window.print()}
                  title="In / Tải PDF"
                >
                  <BsPrinter size={12} /> PDF
                </button>
                {selectedApp.cv_link && (
                  <a
                    href={selectedApp.cv_link}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm border px-2 py-0 ms-1 d-inline-flex align-items-center gap-1 text-decoration-none"
                    style={{ height: 28, fontSize: 12, color: "#0077a8", background: "#eaf6fb" }}
                  >
                    Bản gốc <BsBoxArrowUpRight size={11} />
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="cva-preview-well">
            {!selectedApp ? (
              <div className="m-auto text-center text-muted py-5">
                <BsInbox className="fs-1 mb-2 opacity-50" />
                <div className="small">Chọn một CV ở cột bên trái để xem bản đã nộp</div>
              </div>
            ) : (
              <div
                className="cva-a4"
                style={{
                  fontSize: `${zoom}%`,
                }}
              >
                <div className="border-bottom pb-3 mb-3 d-flex justify-content-between align-items-start gap-3">
                  <div>
                    <h4 className="fw-bold text-dark mb-1">
                      {selectedApp.firstname} {selectedApp.lastname}
                    </h4>
                    <div className="fw-bold mb-2" style={{ color: "#0077a8", fontSize: 14.5 }}>
                      Vị trí ứng tuyển: {selectedApp.jname}
                    </div>
                    <div className="small text-secondary d-flex flex-wrap gap-3">
                      <span>✉ {selectedApp.email}</span>
                      {selectedApp.phone && <span>📞 {selectedApp.phone}</span>}
                      {selectedApp.dob && <span>🎂 {selectedApp.dob}</span>}
                      <span>📍 {selectedApp.preferred_location || selectedApp.address || "Việt Nam"}</span>
                    </div>
                  </div>
                </div>

                {selectedApp.objective && (
                  <div className="mb-3">
                    <div
                      className="fw-bold text-uppercase mb-1"
                      style={{ fontSize: 12, color: "#0077a8", letterSpacing: ".4px" }}
                    >
                      Mục tiêu nghề nghiệp
                    </div>
                    <p className="small text-dark mb-0" style={{ lineHeight: 1.65 }}>
                      {selectedApp.objective}
                    </p>
                  </div>
                )}

                {validSkills.length > 0 && (
                  <div className="mb-3">
                    <div
                      className="fw-bold text-uppercase mb-2"
                      style={{ fontSize: 12, color: "#0077a8", letterSpacing: ".4px" }}
                    >
                      Kỹ năng chuyên môn
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                      {validSkills.map((sName, i) => (
                        <span
                          key={i}
                          className="badge rounded-pill px-3 py-2"
                          style={{ background: "#eaf6fb", color: "#0077a8", fontWeight: 600 }}
                        >
                          {sName}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {validExps.length > 0 && (
                  <div className="mb-3">
                    <div
                      className="fw-bold text-uppercase mb-2"
                      style={{ fontSize: 12, color: "#0077a8", letterSpacing: ".4px" }}
                    >
                      Kinh nghiệm làm việc
                    </div>
                    {validExps.map((ex, i) => (
                      <div key={i} className="mb-3 small">
                        <div className="fw-bold text-dark">
                          {ex.name || "Chuyên viên"}
                          {ex.company ? (
                            <>
                              {" "}
                              — <span className="text-secondary">{ex.company}</span>
                            </>
                          ) : null}
                        </div>
                        {(ex.start_date || ex.end_date) && (
                          <div className="text-muted" style={{ fontSize: 11.5 }}>
                            {ex.start_date || ""} → {ex.end_date || "Hiện tại"}
                          </div>
                        )}
                        {ex.description && (
                          <div className="text-dark mt-1" style={{ lineHeight: 1.55 }}>
                            {ex.description}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {validProjs.length > 0 && (
                  <div className="mb-3">
                    <div
                      className="fw-bold text-uppercase mb-2"
                      style={{ fontSize: 12, color: "#0077a8", letterSpacing: ".4px" }}
                    >
                      Dự án tiêu biểu
                    </div>
                    {validProjs.map((pr, i) => (
                      <div key={i} className="mb-2 small">
                        <div className="fw-bold text-dark">{pr.name}</div>
                        {pr.description && <div className="text-secondary mt-1">{pr.description}</div>}
                      </div>
                    ))}
                  </div>
                )}

                {validEdus.length > 0 && (
                  <div className="mb-3">
                    <div
                      className="fw-bold text-uppercase mb-2"
                      style={{ fontSize: 12, color: "#0077a8", letterSpacing: ".4px" }}
                    >
                      Học vấn
                    </div>
                    {validEdus.map((ed, i) => (
                      <div key={i} className="small mb-2">
                        {ed.major && <div className="fw-bold text-dark">{ed.major}</div>}
                        {ed.school && <div className="text-secondary">{ed.school}</div>}
                        {(ed.start_date || ed.end_date) && (
                          <div className="text-muted" style={{ fontSize: 11.5 }}>
                            {ed.start_date || ""} – {ed.end_date || ""}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {validCerts.length > 0 && (
                  <div className="mb-2">
                    <div
                      className="fw-bold text-uppercase mb-2"
                      style={{ fontSize: 12, color: "#0077a8", letterSpacing: ".4px" }}
                    >
                      Chứng chỉ
                    </div>
                    {validCerts.map((ct, i) => (
                      <div key={i} className="small mb-1 text-dark">
                        • <b>{ct.name}</b> {ct.receive_date ? `(${ct.receive_date})` : ""}
                      </div>
                    ))}
                  </div>
                )}

                {validSkills.length === 0 && validExps.length === 0 && validEdus.length === 0 && (
                  <div className="p-3 rounded-3 bg-light border text-secondary small mt-2">
                    Ứng viên nộp hồ sơ nhanh bằng tài khoản cá nhân — chưa cập nhật chi tiết mục Kỹ năng và Kinh nghiệm làm việc trên bản CV trực tuyến.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ==================== CỘT 3: XỬ LÝ HỒ SƠ (CHUẨN MẪU PROCV) ==================== */}
        <div className="cva-pane-right">
          <div className="cva-right-head">
            <h6>Xử lý hồ sơ</h6>
            {selectedApp && (
              <span
                className="cva-status-pill"
                style={{ background: currentSt.bg, color: currentSt.color }}
              >
                <span className="cva-status-dot" style={{ background: currentSt.dot }} />
                {currentSt.label}
              </span>
            )}
          </div>

          {!selectedApp ? (
            <div className="m-auto text-center text-muted py-5 px-3">
              <BsInbox className="fs-1 mb-2 opacity-50" />
              <div className="small">Chọn một CV để xem thông tin</div>
            </div>
          ) : (
            <div className="cva-right-scroll">
              {/* 1. KHỐI KẾT QUẢ / QUYẾT ĐỊNH + LƯU KHO / CHẶN / XÓA HỒ SƠ */}
              <div className="cva-sec">
                {isFinalResult ? (
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <span className="text-secondary" style={{ fontSize: 13 }}>
                      Hồ sơ đã có kết quả cuối cùng.
                    </span>
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-decoration-none d-inline-flex align-items-center gap-1"
                      style={{ fontSize: 12, color: "#0077a8" }}
                      onClick={() => setReopenOverrideKey(currentKey)}
                    >
                      <BsArrowCounterclockwise /> Đổi kết quả
                    </button>
                  </div>
                ) : (
                  <div className="d-grid gap-2 mb-3">
                    {selectedApp.status === "WAITING" && (
                      <button
                        type="button"
                        className="cva-act-btn"
                        disabled={updating}
                        onClick={() => handleDecision("VIEWED", "step1", "Đã tiếp nhận hồ sơ")}
                      >
                        <BsCheckCircleFill style={{ color: "#0077a8" }} /> Đánh dấu Đã tiếp nhận
                      </button>
                    )}

                    {selectedApp.status !== "BROWSING_INTERVIEW" && (
                      <button
                        type="button"
                        className="cva-act-btn primary"
                        disabled={updating}
                        onClick={() => handleDecision("ACCEPT", "step1", "Mời phỏng vấn")}
                      >
                        <BsCalendarCheck /> Mời phỏng vấn
                      </button>
                    )}

                    <div className="row g-2">
                      <div className="col-6">
                        <button
                          type="button"
                          className="cva-act-btn"
                          style={{ borderColor: "#99d6ea", background: "#eaf6fb", color: "#0077a8" }}
                          disabled={updating}
                          onClick={() => handleDecision("ACCEPT", "step2", "Trúng tuyển")}
                        >
                          <BsAward /> Trúng tuyển
                        </button>
                      </div>
                      <div className="col-6">
                        <button
                          type="button"
                          className="cva-act-btn danger"
                          disabled={updating}
                          onClick={() =>
                            handleDecision(
                              "REJECT",
                              selectedApp.status === "BROWSING_INTERVIEW" ? "step2" : "step1",
                              "Chưa phù hợp"
                            )
                          }
                        >
                          <BsXCircle /> Từ chối
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="row g-2">
                  <div className="col-6">
                    <button
                      type="button"
                      className={`cva-outline-btn w-100 ${isSavedInPool ? "saved" : ""}`}
                      onClick={handleSaveToPool}
                    >
                      {isSavedInPool ? (
                        <>
                          <BsStarFill style={{ color: "#f59e0b" }} /> Đã lưu kho
                        </>
                      ) : (
                        <>
                          <BsStar /> Lưu vào kho
                        </>
                      )}
                    </button>
                  </div>
                  <div className="col-6">
                    <button
                      type="button"
                      className="cva-outline-btn block w-100"
                      onClick={handleBlockCandidate}
                    >
                      <BsSlashCircle /> {isBlocked ? "Đã chặn" : "Chặn"}
                    </button>
                  </div>
                </div>

                <div className="text-center mt-2 pt-1">
                  <button
                    type="button"
                    className="cva-del-link"
                    onClick={handleDeleteApplication}
                  >
                    <BsTrash /> Xóa hồ sơ
                  </button>
                </div>
              </div>

              {/* 2. MỨC ĐỘ PHÙ HỢP (AI) + XEM VÌ SAO > */}
              <div className="cva-sec">
                <div className="d-flex align-items-center justify-content-between gap-2">
                  <span style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>
                    Mức độ phù hợp (AI)
                  </span>
                  <span
                    className="cva-ai-pill"
                    style={{
                      background: aiTone.bg,
                      borderColor: aiTone.border,
                    }}
                  >
                    <b style={{ color: aiTone.numColor, fontWeight: 800 }}>
                      {selectedApp.ai_score ?? 0}
                    </b>
                    <span style={{ color: aiTone.textColor, fontWeight: 500 }}>
                      {selectedApp.ai_label || "Chưa phù hợp"}
                    </span>
                  </span>
                </div>

                <button
                  type="button"
                  className="cva-why-btn"
                  onClick={() => setShowAiWhy((v) => !v)}
                >
                  Xem vì sao {showAiWhy ? <BsChevronDown size={11} /> : <BsChevronRight size={11} />}
                </button>

                {showAiWhy && selectedApp.ai_breakdown && (
                  <div
                    className="mt-2 p-3 rounded-3 border"
                    style={{ background: "#f8fafc", borderColor: "#e2e8f0", fontSize: 12.2 }}
                  >
                    <div className="mb-2">
                      <div className="d-flex justify-content-between mb-1">
                        <span className="text-secondary">Kỹ năng chuyên môn</span>
                        <b className="text-dark">{selectedApp.ai_breakdown.skill_score}%</b>
                      </div>
                      <div className="progress" style={{ height: 5 }}>
                        <div
                          className="progress-bar"
                          style={{
                            width: `${selectedApp.ai_breakdown.skill_score}%`,
                            backgroundColor: "#0099cc",
                          }}
                        />
                      </div>
                    </div>

                    <div className="mb-2">
                      <div className="d-flex justify-content-between mb-1">
                        <span className="text-secondary">
                          Kinh nghiệm ({selectedApp.ai_breakdown.cand_yoe} /{" "}
                          {selectedApp.ai_breakdown.job_yoe || 0} năm)
                        </span>
                        <b className="text-dark">{selectedApp.ai_breakdown.exp_score}%</b>
                      </div>
                      <div className="progress" style={{ height: 5 }}>
                        <div
                          className="progress-bar"
                          style={{
                            width: `${selectedApp.ai_breakdown.exp_score}%`,
                            backgroundColor: "#0077a8",
                          }}
                        />
                      </div>
                    </div>

                    <div className="mb-2">
                      <div className="d-flex justify-content-between mb-1">
                        <span className="text-secondary">Học vấn & Khu vực</span>
                        <b className="text-dark">{selectedApp.ai_breakdown.edu_loc_score}%</b>
                      </div>
                      <div className="progress" style={{ height: 5 }}>
                        <div
                          className="progress-bar"
                          style={{
                            width: `${selectedApp.ai_breakdown.edu_loc_score}%`,
                            backgroundColor: "#38bdf8",
                          }}
                        />
                      </div>
                    </div>

                    {(selectedApp.ai_breakdown.matched_skills || []).length > 0 && (
                      <div className="mt-2">
                        <div className="fw-semibold text-dark mb-1">Từ khóa đáp ứng:</div>
                        <div className="d-flex flex-wrap gap-1">
                          {selectedApp.ai_breakdown.matched_skills.map((kw, idx) => (
                            <span
                              key={idx}
                              className="badge rounded-pill"
                              style={{ background: "#eaf6fb", color: "#0077a8" }}
                            >
                              ✓ {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {(selectedApp.ai_breakdown.missing_skills || []).length > 0 && (
                      <div className="mt-2">
                        <div className="fw-semibold text-secondary mb-1">Cần xác minh thêm:</div>
                        <div className="d-flex flex-wrap gap-1">
                          {selectedApp.ai_breakdown.missing_skills.map((kw, idx) => (
                            <span
                              key={idx}
                              className="badge rounded-pill bg-white text-secondary border"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <ul className="ps-3 mb-0 mt-2 text-secondary" style={{ lineHeight: 1.5 }}>
                      {(selectedApp.ai_breakdown.reasons || []).map((r, idx) => (
                        <li key={idx}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* 3. LIÊN HỆ */}
              <div className="cva-sec">
                <div className="cva-sec-title">Liên hệ</div>
                <div className="cva-kv">
                  <div className="cva-kv-k">Email</div>
                  <div className="cva-kv-v">
                    {selectedApp.email ? (
                      <a
                        href={`mailto:${selectedApp.email}`}
                        className="text-decoration-none"
                        style={{ color: "#2563eb" }}
                      >
                        {selectedApp.email}
                      </a>
                    ) : (
                      "—"
                    )}
                  </div>

                  <div className="cva-kv-k">Điện thoại</div>
                  <div className="cva-kv-v">{selectedApp.phone || "—"}</div>

                  <div className="cva-kv-k">Nơi làm việc mong muốn</div>
                  <div className="cva-kv-v">
                    {selectedApp.preferred_location || selectedApp.address || "—"}
                  </div>
                </div>
              </div>

              {/* 4. THÔNG TIN ỨNG TUYỂN */}
              <div className="cva-sec">
                <div className="cva-sec-title">Thông tin ứng tuyển</div>
                <div className="cva-kv">
                  <div className="cva-kv-k">Tin tuyển dụng</div>
                  <div className="cva-kv-v">{selectedApp.jname}</div>

                  <div className="cva-kv-k">Ngày ứng tuyển</div>
                  <div className="cva-kv-v">
                    {selectedApp.appliedTime || "—"} · Lần {selectedApp.apply_turn || 1}
                  </div>

                  <div className="cva-kv-k">Nguồn hồ sơ</div>
                  <div className="cva-kv-v">Ứng viên chủ động ứng tuyển</div>

                  <div className="cva-kv-k">Phân tích bằng AI</div>
                  <div className="cva-kv-v">Ứng viên đã đồng ý</div>
                </div>
              </div>

              {/* 5. ĐÁNH GIÁ NỘI BỘ */}
              <div className="cva-sec">
                <div className="cva-sec-title mb-1">Đánh giá nội bộ</div>
                <div className="text-muted mb-2" style={{ fontSize: 12 }}>
                  Chỉ tài khoản nhà tuyển dụng của bạn nhìn thấy.
                </div>

                <div className="fw-semibold text-dark mb-1" style={{ fontSize: 12.5 }}>
                  Mức độ phù hợp
                </div>
                <div
                  className="d-flex align-items-center mb-2"
                  onMouseLeave={() => setHoverStar(0)}
                >
                  {[1, 2, 3, 4, 5].map((stNum) => {
                    const filled = (hoverStar || ratingInput) >= stNum;
                    return (
                      <button
                        key={stNum}
                        type="button"
                        className="cva-star-btn"
                        style={{ color: filled ? "#f59e0b" : "#e2e8f0" }}
                        onMouseEnter={() => setHoverStar(stNum)}
                        onClick={() => handleStarClick(stNum)}
                        title={`Đánh giá ${stNum}/5 sao`}
                      >
                        <BsStarFill />
                      </button>
                    );
                  })}
                  {ratingInput > 0 && (
                    <span className="ms-2 small text-muted" style={{ fontSize: 12 }}>
                      {ratingInput}/5 sao
                    </span>
                  )}
                </div>

                <textarea
                  rows={3}
                  className="form-control form-control-sm rounded-3 mb-2"
                  style={{ fontSize: 12.8 }}
                  placeholder="Ghi lại điểm mạnh, điều cần xác minh hoặc lý do quyết định..."
                  value={evalNote}
                  onChange={(e) => setEvalNote(e.target.value)}
                />

                <button
                  type="button"
                  className="cva-act-btn"
                  disabled={savingEval}
                  onClick={() => handleSaveEvaluation(ratingInput, evalNote, false)}
                >
                  {savingEval ? "Đang lưu đánh giá..." : "Lưu đánh giá nội bộ"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   PHẦN B: TRANG TÌM CV (/employer/app/tim-ung-vien — GIỐNG HÌNH 2)
   ============================================================================ */
function SearchCvPage() {
  const nav = useNavigate();
  const company = useSelector((state) => state.employerAuth.current.employer);
  const isAuth = useSelector((state) => state.employerAuth.isAuth);

  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);

  const [locations, setLocations] = useState([]);
  const [industries, setIndustries] = useState([]);
  const [jlevels, setJlevels] = useState([]);

  // Bộ lọc chi tiết bên trái giống Hình 2
  const [kwMain, setKwMain] = useState("");
  const [mustHaveInput, setMustHaveInput] = useState("");
  const [mustHaveTags, setMustHaveTags] = useState([]);
  const [anyOfInput, setAnyOfInput] = useState("");
  const [anyOfTags, setAnyOfTags] = useState([]);
  const [excludeInput, setExcludeInput] = useState("");
  const [excludeTags, setExcludeTags] = useState([]);

  const [locFilter, setLocFilter] = useState("");
  const [indFilter, setIndFilter] = useState("");
  const [langName, setLangName] = useState("");
  const [langLevel, setLangLevel] = useState("");
  const [minYoe, setMinYoe] = useState("");
  const [maxYoe, setMaxYoe] = useState("");
  const [levelFilter, setLevelFilter] = useState("");

  const [invitedIds, setInvitedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("emp_invited_cands") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      const lRes = await locationApi.getAll().catch(() => []);
      const iRes = await industryApi.getAll().catch(() => ({ inf: [] }));
      const lvRes = await jlevelApi.getAll().catch(() => ({ inf: [] }));
      if (!mounted) return;
      setLocations(Array.isArray(lRes) ? lRes : []);
      setIndustries(iRes?.inf || []);
      setJlevels(lvRes?.inf || []);

      if (isAuth && company?.id) {
        const jRes = await employerApi.getJobList(company.id, "").catch(() => []);
        if (mounted && Array.isArray(jRes)) {
          setJobs(jRes);
          if (jRes.length > 0) {
            setSelectedJobId(String(jRes[0].id));
          }
        }
      }
    };
    init();
    return () => {
      mounted = false;
    };
  }, [isAuth, company?.id]);

  // Tải danh sách ứng viên gợi ý thực tế từ CSDL khi chọn tin đang tuyển
  useEffect(() => {
    if (!selectedJobId) {
      setCandidates([]);
      return;
    }
    setLoading(true);
    jobApi
      .getRecommendedCandidates(selectedJobId)
      .then((res) => setCandidates(Array.isArray(res) ? res : []))
      .catch(() => setCandidates([]))
      .finally(() => setLoading(false));
  }, [selectedJobId]);

  const filteredCandidates = useMemo(() => {
    return candidates.filter((c) => {
      const skillText = (c.skills || []).map((s) => s.name).join(" ");
      const expText = (c.experiences || []).map((e) => `${e.name} ${e.company}`).join(" ");
      const eduText = (c.educations || []).map((ed) => `${ed.major} ${ed.school}`).join(" ");
      const blob = `${c.firstname || ""} ${c.lastname || ""} ${c.objective || ""} ${c.address || ""} ${skillText} ${expText} ${eduText}`.toLowerCase();

      if (kwMain.trim() && !blob.includes(kwMain.toLowerCase())) return false;
      if (mustHaveTags.some((t) => !blob.includes(t.toLowerCase()))) return false;
      if (anyOfTags.length > 0 && !anyOfTags.some((t) => blob.includes(t.toLowerCase()))) return false;
      if (excludeTags.some((t) => blob.includes(t.toLowerCase()))) return false;
      if (locFilter && !(c.address || "").toLowerCase().includes(locFilter.toLowerCase())) return false;
      if (minYoe !== "" && Number(c.total_yoe || 0) < Number(minYoe)) return false;
      if (maxYoe !== "" && Number(c.total_yoe || 0) > Number(maxYoe)) return false;
      return true;
    });
  }, [candidates, kwMain, mustHaveTags, anyOfTags, excludeTags, locFilter, minYoe, maxYoe]);

  const handleInviteConnect = (cand) => {
    const next = Array.from(new Set([...invitedIds, cand.id]));
    setInvitedIds(next);
    localStorage.setItem("emp_invited_cands", JSON.stringify(next));
    toast.success("Đã gửi lời mời kết nối & mở khóa thông tin liên hệ ứng viên!");
  };

  return (
    <div className="cvm-page">
      <style>{cvCss}</style>

      <div className="cvm-subbar">
        <h5>Tìm CV</h5>
      </div>

      <div className="cvs-wrap">
        <h4 className="fw-bold text-dark mb-1" style={{ fontSize: 20 }}>
          Tìm CV
        </h4>
        <p className="text-secondary mb-0" style={{ fontSize: 13, maxWidth: 880 }}>
          Chọn một tin đang tuyển: hệ thống xếp các ứng viên đang cho phép nhà tuyển dụng tìm kiếm theo mức phù hợp với tin. Hồ sơ ẩn danh — chỉ có chức danh, mốc kinh nghiệm, học vấn và ngoại ngữ — cho tới khi ứng viên nhận lời mời kết nối.
        </p>

        <div className="cvs-grid">
          {/* ==================== CỘT TRÁI: BỘ LỌC CHI TIẾT ==================== */}
          <aside className="cvs-filter">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <strong style={{ fontSize: 15, color: "#0f172a" }}>Bộ lọc</strong>
              <button
                type="button"
                className="btn btn-link btn-sm p-0 text-decoration-none"
                style={{ fontSize: 12, color: "#0077a8" }}
                onClick={() => {
                  setKwMain("");
                  setMustHaveTags([]);
                  setAnyOfTags([]);
                  setExcludeTags([]);
                  setLocFilter("");
                  setIndFilter("");
                  setMinYoe("");
                  setMaxYoe("");
                }}
              >
                Đặt lại
              </button>
            </div>

            <div className="text-muted fw-bold mb-2" style={{ fontSize: 11.5 }}>
              Từ khóa
            </div>

            <div className="mb-3">
              <label className="cvs-flabel">
                Từ khóa cần tìm <BsInfoCircle className="text-muted" />
              </label>
              <input
                className="cvs-finput"
                placeholder="Ví dụ: ReactJS, kế toán thuế"
                value={kwMain}
                onChange={(e) => setKwMain(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label className="cvs-flabel">
                CV có tất cả các từ khóa <BsInfoCircle className="text-muted" />
              </label>
              <input
                className="cvs-finput"
                placeholder="Nhập từ khóa và nhấn Enter"
                value={mustHaveInput}
                onChange={(e) => setMustHaveInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && mustHaveInput.trim()) {
                    e.preventDefault();
                    setMustHaveTags((p) => [...p, mustHaveInput.trim()]);
                    setMustHaveInput("");
                  }
                }}
              />
              {mustHaveTags.length > 0 && (
                <div className="d-flex flex-wrap gap-1 mt-1">
                  {mustHaveTags.map((t, idx) => (
                    <span key={idx} className="badge bg-primary-subtle text-primary">
                      {t}{" "}
                      <span
                        style={{ cursor: "pointer" }}
                        onClick={() => setMustHaveTags((p) => p.filter((_, i) => i !== idx))}
                      >
                        ×
                      </span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mb-3">
              <label className="cvs-flabel">
                CV có một trong các từ khóa <BsInfoCircle className="text-muted" />
              </label>
              <input
                className="cvs-finput"
                placeholder="Nhập từ khóa và nhấn Enter"
                value={anyOfInput}
                onChange={(e) => setAnyOfInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && anyOfInput.trim()) {
                    e.preventDefault();
                    setAnyOfTags((p) => [...p, anyOfInput.trim()]);
                    setAnyOfInput("");
                  }
                }}
              />
              {anyOfTags.length > 0 && (
                <div className="d-flex flex-wrap gap-1 mt-1">
                  {anyOfTags.map((t, idx) => (
                    <span key={idx} className="badge bg-info-subtle text-info-emphasis">
                      {t}{" "}
                      <span
                        style={{ cursor: "pointer" }}
                        onClick={() => setAnyOfTags((p) => p.filter((_, i) => i !== idx))}
                      >
                        ×
                      </span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mb-3 pb-3 border-bottom">
              <label className="cvs-flabel">
                CV không có các từ khóa <BsInfoCircle className="text-muted" />
              </label>
              <input
                className="cvs-finput"
                placeholder="Nhập từ khóa và nhấn Enter"
                value={excludeInput}
                onChange={(e) => setExcludeInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && excludeInput.trim()) {
                    e.preventDefault();
                    setExcludeTags((p) => [...p, excludeInput.trim()]);
                    setExcludeInput("");
                  }
                }}
              />
              {excludeTags.length > 0 && (
                <div className="d-flex flex-wrap gap-1 mt-1">
                  {excludeTags.map((t, idx) => (
                    <span key={idx} className="badge bg-danger-subtle text-danger">
                      -{t}{" "}
                      <span
                        style={{ cursor: "pointer" }}
                        onClick={() => setExcludeTags((p) => p.filter((_, i) => i !== idx))}
                      >
                        ×
                      </span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="text-muted fw-bold mb-2" style={{ fontSize: 11.5 }}>
              Hồ sơ
            </div>

            <div className="mb-3">
              <label className="cvs-flabel">
                Tỉnh/thành muốn làm việc <BsInfoCircle className="text-muted" />
              </label>
              <select
                className="form-select form-select-sm rounded-3"
                value={locFilter}
                onChange={(e) => setLocFilter(e.target.value)}
              >
                <option value="">Tất cả tỉnh thành</option>
                <option value="Hồ Chí Minh">TP. Hồ Chí Minh</option>
                <option value="Hà Nội">Hà Nội</option>
                <option value="Đà Nẵng">Đà Nẵng</option>
                {locations.slice(0, 15).map((l) => (
                  <option key={l.id} value={l.name}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="cvs-flabel">
                Ngành nghề <BsInfoCircle className="text-muted" />
              </label>
              <select
                className="form-select form-select-sm rounded-3"
                value={indFilter}
                onChange={(e) => setIndFilter(e.target.value)}
              >
                <option value="">Tất cả ngành nghề</option>
                {industries.map((ind) => (
                  <option key={ind.id} value={ind.name}>
                    {ind.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="cvs-flabel">Ngoại ngữ và trình độ</label>
              <div className="row g-2">
                <div className="col-6">
                  <select
                    className="form-select form-select-sm rounded-3"
                    value={langName}
                    onChange={(e) => setLangName(e.target.value)}
                  >
                    <option value="">Bất kỳ</option>
                    <option value="en">Tiếng Anh</option>
                    <option value="jp">Tiếng Nhật</option>
                    <option value="zh">Tiếng Trung</option>
                  </select>
                </div>
                <div className="col-6">
                  <select
                    className="form-select form-select-sm rounded-3"
                    value={langLevel}
                    onChange={(e) => setLangLevel(e.target.value)}
                    disabled={!langName}
                  >
                    <option value="">Trình độ</option>
                    <option value="basic">Giao tiếp</option>
                    <option value="fluent">Thành thạo</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mb-3">
              <label className="cvs-flabel">
                Số năm kinh nghiệm <BsInfoCircle className="text-muted" />
              </label>
              <div className="row g-2">
                <div className="col-6">
                  <input
                    type="number"
                    min={0}
                    className="cvs-finput"
                    placeholder="Từ"
                    value={minYoe}
                    onChange={(e) => setMinYoe(e.target.value)}
                  />
                </div>
                <div className="col-6">
                  <input
                    type="number"
                    min={0}
                    className="cvs-finput"
                    placeholder="Đến"
                    value={maxYoe}
                    onChange={(e) => setMaxYoe(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="cvs-flabel">Cấp bậc</label>
              <select
                className="form-select form-select-sm rounded-3"
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
              >
                <option value="">Tất cả cấp bậc</option>
                {jlevels.map((lv) => (
                  <option key={lv.id} value={lv.id}>
                    {lv.name}
                  </option>
                ))}
              </select>
            </div>
          </aside>

          {/* ==================== CỘT PHẢI: ỨNG VIÊN PHÙ HỢP ==================== */}
          <div className="cvs-main">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3 pb-2 border-bottom">
              <div>
                <h6 className="fw-bold text-dark mb-0" style={{ fontSize: 15.5 }}>
                  Ứng viên phù hợp{" "}
                  {selectedJobId && (
                    <span className="text-primary">({filteredCandidates.length} hồ sơ)</span>
                  )}
                </h6>
              </div>

              <select
                className="form-select form-select-sm rounded-3"
                style={{ maxWidth: 340 }}
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
              >
                <option value="">Chọn tin đang tuyển</option>
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.jname}
                  </option>
                ))}
              </select>
            </div>

            {!selectedJobId ? (
              <div className="text-center py-5">
                <svg width="120" height="115" viewBox="0 0 124 115" fill="none" className="mb-2">
                  <ellipse cx="62" cy="104" rx="44" ry="7" fill="#dbeafe" />
                  <circle cx="62" cy="12" r="4" fill="#0099cc" />
                  <line x1="62" y1="16" x2="62" y2="24" stroke="#0099cc" strokeWidth="2.5" />
                  <rect x="36" y="24" width="52" height="36" rx="16" fill="#fff" stroke="#0099cc" strokeWidth="2.5" />
                  <rect x="43" y="31" width="38" height="20" rx="9" fill="#0f212d" />
                  <circle cx="54" cy="41" r="4" fill="#38bdf8" />
                  <circle cx="70" cy="41" r="4" fill="#38bdf8" />
                  <rect x="42" y="63" width="40" height="28" rx="10" fill="#f0f9ff" stroke="#0099cc" strokeWidth="2" />
                  <rect x="74" y="76" width="22" height="16" rx="3" fill="#0077a8" />
                </svg>
                <div className="text-muted small mb-3">
                  Chọn một tin đang tuyển để bắt đầu tìm ứng viên phù hợp.
                </div>
                {jobs.length > 0 && (
                  <div className="d-flex flex-wrap justify-content-center gap-2">
                    {jobs.slice(0, 3).map((j) => (
                      <button
                        key={j.id}
                        type="button"
                        className="btn btn-sm rounded-pill px-3"
                        style={{ background: "#eaf6fb", color: "#0077a8", fontWeight: 600 }}
                        onClick={() => setSelectedJobId(String(j.id))}
                      >
                        Tìm theo: {j.jname}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : loading ? (
              <div className="text-center py-5 text-muted">
                Đang phân tích và xếp hạng độ phù hợp ứng viên từ CSDL...
              </div>
            ) : filteredCandidates.length === 0 ? (
              <div className="text-center py-5 text-muted">
                Không có ứng viên nào khớp tất cả bộ lọc hiện tại.
              </div>
            ) : (
              <div>
                {filteredCandidates.map((cand) => {
                  const isUnlocked = invitedIds.includes(cand.id);
                  const latestExp = cand.experiences?.[0];
                  const latestEdu = cand.educations?.[0];
                  const fullName = `${cand.firstname || ""} ${cand.lastname || ""}`.trim();
                  const maskedName = isUnlocked
                    ? fullName
                    : `Ứng viên #${1000 + Number(cand.id)} (${latestExp?.name || "Chuyên viên"})`;

                  return (
                    <div key={cand.id} className="cvs-cand-card">
                      <div className="d-flex align-items-start justify-content-between gap-3">
                        <div className="d-flex align-items-start gap-3" style={{ flex: 1, minWidth: 0 }}>
                          <div
                            className="rounded-circle fw-bold d-grid place-items-center flex-shrink-0"
                            style={{
                              width: 44,
                              height: 44,
                              background: isUnlocked ? "#0077a8" : "#e2e8f0",
                              color: isUnlocked ? "#fff" : "#475569",
                            }}
                          >
                            {isUnlocked ? fullName.charAt(0).toUpperCase() : "UV"}
                          </div>

                          <div>
                            <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                              <span className="fw-bold text-dark" style={{ fontSize: 15 }}>
                                {maskedName}
                              </span>
                              <span
                                className="badge rounded-pill px-2 py-1"
                                style={{ background: "#eaf6fb", color: "#0077a8" }}
                              >
                                {cand.match_score || 80}% phù hợp
                              </span>
                              {isUnlocked && (
                                <span className="badge rounded-pill bg-success-subtle text-success">
                                  <BsPersonCheckFill className="me-1" /> Đã mở khóa liên hệ
                                </span>
                              )}
                            </div>

                            <div className="d-flex flex-wrap gap-3 text-secondary small mb-2">
                              <span>
                                <BsBriefcase className="me-1" />
                                {cand.total_yoe > 0 ? `${cand.total_yoe} năm kinh nghiệm` : "Mới tốt nghiệp"}
                              </span>
                              {latestEdu && (
                                <span>
                                  <BsMortarboard className="me-1" />
                                  {latestEdu.major} ({latestEdu.school})
                                </span>
                              )}
                              {cand.address && (
                                <span>
                                  <BsGeoAlt className="me-1" />
                                  {cand.address}
                                </span>
                              )}
                            </div>

                            {isUnlocked && (
                              <div className="small fw-semibold mb-2" style={{ color: "#0077a8" }}>
                                ✉ {cand.email} {cand.phone ? `• 📞 ${cand.phone}` : ""}
                              </div>
                            )}

                            <div className="d-flex flex-wrap gap-1">
                              {(cand.skills || []).slice(0, 6).map((sk, idx) => (
                                <span
                                  key={idx}
                                  className="badge rounded-pill bg-light text-dark border fw-normal"
                                >
                                  {sk.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="d-flex flex-wrap gap-2 flex-shrink-0">
                          <button
                            type="button"
                            className="btn btn-sm rounded-3 px-3 fw-semibold"
                            style={{ border: "1px solid #dbe3ed", background: "#fff" }}
                            onClick={() => {
                              saveToTalentPoolStorage(
                                { ...cand, candidate_id: cand.id, jname: latestExp?.name || "Tìm CV" },
                                `Độ phù hợp ${cand.match_score || 80}% từ Tìm CV`
                              );
                              toast.success("Đã lưu vào Kho ứng viên tiềm năng!");
                            }}
                          >
                            <BsBookmarkStar className="me-1 text-warning" /> Lưu kho
                          </button>

                          {!isUnlocked ? (
                            <button
                              type="button"
                              className="btn btn-sm rounded-3 px-3 fw-bold text-white"
                              style={{ background: "#0077a8", border: 0 }}
                              onClick={() => handleInviteConnect(cand)}
                            >
                              <BsEnvelopePaper className="me-1" /> Mời kết nối
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-success rounded-3 px-3 fw-semibold"
                              onClick={() => nav("/employer/app/kho-ung-vien")}
                            >
                              Xem trong Kho
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CandidateList({ defaultStep = "step1" }) {
  if (defaultStep === "step4") {
    return <SearchCvPage />;
  }
  return <AppliedCvWorkspace />;
}
