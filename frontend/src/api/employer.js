import commonAxios from "./commonAxios";
import employerAxios from "./employerAxios";
import queryString from "query-string";

const prefix = "/companies";
const employerApi = {
  getList: (params) => {
    return commonAxios.get(
      `${prefix}?${queryString.stringify(params, { arrayFormat: "index" })}`
    );
  },
  getById: (id) => {
    return commonAxios.get(`${prefix}/${id}/getByID`);
  },
  getHotList: () => {
    return commonAxios.get(`${prefix}/getHotList`);
  },
  search: (keyword) => {
    return commonAxios.get(`${prefix}?keyword=${keyword}`);
  },
  getComJobs: (id) => {
    return commonAxios.get(`${prefix}/${id}/getComJobs`);
  },
  getJobList: (id, keyword) => {
    return commonAxios.get(`${prefix}/${id}/getJobList?keyword=${keyword}`);
  },
  getCandidateList: (keyword, status, skill) => {
    const params = new URLSearchParams();
    if (keyword) params.append("keyword", keyword);
    if (status) params.append("status", status);
    if (skill) params.append("skill", skill);
    let url = `${prefix}/getCandidateList?${params.toString()}`;
    return employerAxios.get(url);
  },
  getCandidateListCompact: (keyword, status, skill) => {
    const params = new URLSearchParams();
    if (keyword) params.append("keyword", keyword);
    if (status) params.append("status", status);
    if (skill) params.append("skill", skill);
    params.append("compact", "1");
    return employerAxios.get(`${prefix}/getCandidateList?${params.toString()}`);
  },
  getCandidateCount: (status = "WAITING") => {
    return employerAxios.get(`${prefix}/getCandidateList?status=${encodeURIComponent(status)}&count_only=1`);
  },
  processApplying: (data) => {
    return employerAxios.post(`${prefix}/processApplying`, data);
  },
  setApplyingStatus: (data) => {
    return employerAxios.post(`${prefix}/setApplyingStatus`, data);
  },
  saveApplyingMeta: (data) => {
    return employerAxios.post(`${prefix}/saveApplyingMeta`, data);
  },
  evaluateApplying: (data) => {
    return employerAxios.post(`${prefix}/evaluateApplying`, data);
  },
  deleteApplying: (data) => {
    return employerAxios.post(`${prefix}/deleteApplying`, data);
  },
  changeJobStatus: (job_id, data) => {
    return employerAxios.post(`${prefix}/${job_id}/changeJobStatus`, data);
  },
};
export default employerApi;
