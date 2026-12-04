import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { createContext, useState } from "react";
import { ToastContainer } from "react-toastify";
import Home from "./view/candidate/Home";
import CompanyList from "./view/candidate/CompanyList";
import Company from "./view/candidate/Company";
import JobList from "./view/candidate/JobList";
import Job from "./view/candidate/Job";
import NearbyJobs from "./view/candidate/NearbyJobs";
import Blog from "./view/candidate/Blog";
import CvTemplates, { CvTemplateDetail } from "./view/candidate/CvTemplates";
import CvEditor from "./view/candidate/CvEditor";
import CvSavedPage from "./view/candidate/CvSavedPage";
import CompareJobs from "./view/candidate/CompareJobs";
import { AboutPage, ContactPage, HelpPage } from "./view/candidate/InfoPages";
import EmployerLayout from "./view/employer/layouts/Layout";
import EmployerLogin from "./view/employer/auth/Login";
import EmployerDashboard from "./view/employer/Dashboard";
import CampaignDetailPage from "./view/employer/CampaignDetailPage";
import CompanyProfile from "./view/employer/CompanyProfile";
import CandidateList from "./view/employer/candidates/CandidateList";
import ApplicationsPage from "./view/employer/candidates/ApplicationsPage";
import JobManagement from "./view/employer/jobs/JobManagement";
import JobCreatePage from "./view/employer/jobs/JobCreatePage";
import {
  CampaignsPage,
  CampaignCreatePage,
  TalentPoolPage,
  BlacklistPage,
  ActivityHistoryPage,
  EmployerSettingsPage,
  SystemNotificationsPage,
  InterviewSchedulePage,
  ConnectionRequestsPage,
} from "./view/employer/EmployerExtraPages";
import CandidateLayout from "./view/candidate/management/layouts/CandidateLayout";
import AppliedJobs from "./view/candidate/management/AppliedJobs";
import SavedJobs from "./view/candidate/management/SavedJobs";
import Signup from "./view/candidate/auth/Signup";
import LoginPage from "./view/candidate/auth/LoginPage";
import CompleteProfile from "./view/candidate/management/CompleteProfile";
import Layout from "./view/candidate/layouts/Layout";
import Profile from "./view/candidate/management/profile";
import Resume from "./view/candidate/management/resumes";
import Template from "./view/candidate/management/resumes/templates";
import {
  RecommendedJobsPage,
  FollowedCompaniesPage,
  EmployerInvitationsPage,
  JobAlertSettingsPage,
  EmailSettingsPage,
  SecuritySettingsPage,
  ChangePasswordPage,
} from "./view/candidate/management/AccountPages";

export const AppContext = createContext();

function App() {
  const [currentPage, setCurrentPage] = useState("home");

  return (
    <AppContext.Provider value={{ currentPage, setCurrentPage }}>
      <ToastContainer autoClose={500} position="bottom-right" />
      <BrowserRouter>
        <Routes>
          <Route
            path="*"
            element={
              <Layout>
                <Routes>
                  <Route exact path="" element={<Home />} />
                  <Route path="sign-up" element={<Signup />} />
                  <Route path="dang-ky" element={<Signup />} />
                  <Route path="dang-nhap" element={<LoginPage />} />
                  <Route path="login" element={<LoginPage />} />
                  <Route path="hoan-thien-ho-so" element={<CompleteProfile />} />
                  <Route path="companies" element={<CompanyList />} />
                  <Route path="companies/:id" element={<Company />} />
                  <Route path="cong-ty" element={<CompanyList />} />
                  <Route path="cong-ty/:id" element={<Company />} />
                  <Route path="jobs" element={<JobList />} />
                  <Route path="jobs/:id" element={<Job />} />
                  <Route path="viec-lam" element={<JobList />} />
                  <Route path="viec-lam/:id" element={<Job />} />
                  <Route path="viec-lam-gan-ban" element={<NearbyJobs />} />
                  <Route path="viec-lam-da-luu" element={<CandidateLayout><SavedJobs /></CandidateLayout>} />
                  <Route path="blog" element={<Blog />} />
                  <Route path="mau-cv" element={<CvTemplates />} />
                  <Route path="mau-cv/chi-tiet/:slug" element={<CvTemplateDetail />} />
                  <Route path="mau-cv/:catSlug" element={<CvTemplates />} />
                  <Route path="cv/:cvSlug/chinh-sua" element={<CvEditor />} />
                  <Route path="cv/:cvSlug/da-luu" element={<CvSavedPage />} />
                  <Route
                    path="app/tin-tuyen-dung/tao-moi"
                    element={
                      <Navigate
                        to={`/employer/app/tin-tuyen-dung/tao-moi${window.location.search}`}
                        replace
                      />
                    }
                  />
                  <Route
                    path="app/chien-dich/tao-moi"
                    element={<Navigate to="/employer/app/chien-dich/tao-moi" replace />}
                  />
                  <Route path="candidate/resumes/create" element={<CvEditor />} />
                  <Route path="candidate/resumes/:id" element={<CvEditor />} />
                  <Route path="so-sanh-viec-lam" element={<CompareJobs />} />
                  <Route path="gioi-thieu" element={<AboutPage />} />
                  <Route path="lien-he" element={<ContactPage />} />
                  <Route path="tro-giup" element={<HelpPage />} />
                  <Route
                    path="tai-khoan/*"
                    element={
                      <CandidateLayout>
                        <Routes>
                          <Route index element={<Navigate to="thong-tin-ca-nhan" replace />} />
                          <Route path="viec-lam-da-ung-tuyen" element={<AppliedJobs />} />
                          <Route path="viec-lam-phu-hop" element={<RecommendedJobsPage />} />
                          <Route path="cong-ty-dang-theo-doi" element={<FollowedCompaniesPage />} />
                          <Route path="cv-cua-toi" element={<Resume />} />
                          <Route path="nha-tuyen-dung-muon-ket-noi" element={<EmployerInvitationsPage />} />
                          <Route path="cai-dat-thong-bao-viec-lam" element={<JobAlertSettingsPage />} />
                          <Route path="cai-dat-nhan-email" element={<EmailSettingsPage />} />
                          <Route path="thong-tin-ca-nhan" element={<Profile />} />
                          <Route path="cai-dat-bao-mat" element={<SecuritySettingsPage />} />
                          <Route path="doi-mat-khau" element={<ChangePasswordPage />} />
                        </Routes>
                      </CandidateLayout>
                    }
                  />
                  <Route
                    path="candidate/*"
                    element={
                      <CandidateLayout>
                        <Routes>
                          <Route index element={<Navigate to="profile" replace />} />
                          <Route
                            path="applied-jobs"
                            element={<AppliedJobs />}
                          />
                          <Route path="saved-jobs" element={<SavedJobs />} />
                          <Route path="profile" element={<Profile />} />
                          <Route path="resumes" element={<Resume />} />
                          <Route
                            path="resumes/create"
                            element={<Template />}
                          />
                          <Route path="resumes/:id" element={<Template />} />
                        </Routes>
                      </CandidateLayout>
                    }
                  />
                </Routes>
              </Layout>
            }
          />
          <Route
            path="employer/*"
            element={
              <EmployerLayout>
                <Routes>
                  <Route index element={<Navigate to="app/tong-quan" replace />} />
                  <Route path="dashboard" element={<EmployerDashboard />} />
                  <Route path="app/tong-quan" element={<EmployerDashboard />} />
                  <Route path="app/chien-dich" element={<CampaignsPage />} />
                  <Route path="app/chien-dich/tao-moi" element={<CampaignCreatePage />} />
                  <Route path="app/chien-dich/:campCode" element={<CampaignDetailPage />} />
                  <Route path="chien-dich/tao-moi" element={<CampaignCreatePage />} />
                  <Route path="app/tin-tuyen-dung" element={<JobManagement />} />
                  <Route path="app/tin-tuyen-dung/tao-moi" element={<JobCreatePage />} />
                  <Route path="jobs/create" element={<JobCreatePage />} />
                  <Route path="app/trang-cong-ty" element={<CompanyProfile />} />
                  <Route path="app/ho-so-ung-tuyen" element={<ApplicationsPage />} />
                  <Route path="app/yeu-cau-ket-noi" element={<ConnectionRequestsPage />} />
                  <Route path="app/lich-phong-van" element={<InterviewSchedulePage />} />
                  <Route path="app/tim-ung-vien" element={<CandidateList defaultStep="step4" />} />
                  <Route path="app/kho-ung-vien" element={<TalentPoolPage />} />
                  <Route path="app/ung-vien-bi-chan" element={<BlacklistPage />} />
                  <Route path="app/lich-su-hoat-dong" element={<ActivityHistoryPage />} />
                  <Route path="app/cai-dat/thong-tin-tai-khoan" element={<EmployerSettingsPage />} />
                  <Route path="app/thong-bao" element={<SystemNotificationsPage />} />
                  <Route path="chien-dich" element={<CampaignsPage />} />
                  <Route path="profile" element={<CompanyProfile />} />
                  <Route path="candidates" element={<ApplicationsPage />} />
                  <Route path="tim-cv" element={<CandidateList defaultStep="step4" />} />
                  <Route path="kho-ung-vien" element={<TalentPoolPage />} />
                  <Route path="danh-sach-den" element={<BlacklistPage />} />
                  <Route path="lich-su-hoat-dong" element={<ActivityHistoryPage />} />
                  <Route path="cai-dat-tai-khoan" element={<EmployerSettingsPage />} />
                  <Route path="thong-bao" element={<SystemNotificationsPage />} />
                  <Route path="jobs" element={<JobManagement />} />
                </Routes>
              </EmployerLayout>
            }
          />
          <Route path="employer/login" element={<EmployerLogin />} />
        </Routes>
      </BrowserRouter>
    </AppContext.Provider>
  );
}

export default App;
