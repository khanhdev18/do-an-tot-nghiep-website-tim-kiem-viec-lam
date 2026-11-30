import candidateAxios from "./candidateAxios";
import commonAxios from "./commonAxios";

const prefix = "/skills";
const skillApi = {
  getByCurrentCandidateProfile: () => {
    return candidateAxios.get(`${prefix}/getByCurrentCandidateProfile`);
  },
  create: (data) => {
    return candidateAxios.post(`${prefix}`, data);
  },
  destroy: (id) => {
    return candidateAxios.delete(`${prefix}/${id}`);
  },  
  update: (id, data) => {
    return candidateAxios.patch(`${prefix}/${id}`, data);
  },
  getReqSkills: (keyword = "") => {
    return commonAxios.get("/jskills", { params: { keyword } });
  },
};

export default skillApi;
