import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { createContext, lazy, Suspense, useState } from "react";
import { ToastContainer } from "react-toastify";
import Layout from "./view/candidate/layouts/Layout";
import EmployerLayout from "./view/employer/layouts/Layout";
import CandidateLayout from "./view/candidate/management/layouts/CandidateLayout";

const Home = lazy(() => import("./view/candidate/Home"));
const CompanyList = lazy(() => import("./view/candidate/CompanyList"));
const Company = lazy(() => import("./view/candidate/Company"));
const JobList = lazy(() => import("./view/candidate/JobList"));
const Job = lazy(() => import("./view/candidate/Job"));
const NearbyJobs = lazy(() => import("./view/candidate/NearbyJobs"));
const Blog = lazy(() => import("./view/candidate/Blog"));
const CvTemplates = lazy(() => import("./view/candidate/CvTemplates"));
const CvTemplateDetail = lazy(() => import("./view/candidate/CvTemplates").then((m) => ({ default: m.CvTemplateDetail })));
const CvEditor = lazy(() => import("./view/candidate/CvEditor"));
const CvSavedPage = lazy(() => import("./view/candidate/CvSavedPage"));
const CompareJobs = lazy(() => import("./view/candidate/CompareJobs"));
const AboutPage = lazy(() => import("./view/candidate/InfoPages").then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import("./view/candidate/InfoPages").then((m) => ({ default: m.ContactPage })));
const HelpPage = lazy(() => import("./view/candidate/InfoPages").then((m) => ({ default: m.HelpPage })));
const EmployerLogin = lazy(() => import("./view/employer/auth/Login"));
const EmployerDashboard = lazy(() => import("./view/employer/Dashboard"));
const CampaignDetailPage = lazy(() => import("./view/employer/CampaignDetailPage"));
const CompanyProfile = lazy(() => import("./view/employer/CompanyProfile"));
const CandidateList = lazy(() => import("./view/employer/candidates/CandidateList"));
const ApplicationsPage = lazy(() => import("./view/employer/candidates/ApplicationsPage"));
const JobManagement = lazy(() => import("./view/employer/jobs/JobManagement"));
const JobCreatePage = lazy(() => import("./view/employer/jobs/JobCreatePage"));
const CampaignsPage = lazy(() => import("./view/employer/EmployerExtraPages").then((m) => ({ default: m.CampaignsPage })));
const CampaignCreatePage = lazy(() => import("./view/employer/EmployerExtraPages").then((m) => ({ default: m.CampaignCreatePage })));
const TalentPoolPage = lazy(() => import("./view/employer/EmployerExtraPages").then((m) => ({ default: m.TalentPoolPage })));
const BlacklistPage = lazy(() => import("./view/employer/EmployerExtraPages").then((m) => ({ default: m.BlacklistPage })));
const ActivityHistoryPage = lazy(() => import("./view/employer/EmployerExtraPages").then((m) => ({ default: m.ActivityHistoryPage })));
const EmployerSettingsPage = lazy(() => import("./view/employer/EmployerExtraPages").then((m) => ({ default: m.EmployerSettingsPage })));
const SystemNotificationsPage = lazy(() => import("./view/employer/EmployerExtraPages").then((m) => ({ default: m.SystemNotificationsPage })));
const InterviewSchedulePage = lazy(() => import("./view/employer/EmployerExtraPages").then((m) => ({ default: m.InterviewSchedulePage })));
const ConnectionRequestsPage = lazy(() => import("./view/employer/EmployerExtraPages").then((m) => ({ default: m.ConnectionRequestsPage })));
const AppliedJobs = lazy(() => import("./view/candidate/management/AppliedJobs"));
const SavedJobs = lazy(() => import("./view/candidate/management/SavedJobs"));
const Signup = lazy(() => import("./view/candidate/auth/Signup"));
const LoginPage = lazy(() => import("./view/candidate/auth/LoginPage"));
const CompleteProfile = lazy(() => import("./view/candidate/management/CompleteProfile"));
const Profile = lazy(() => import("./view/candidate/management/profile"));
const Resume = lazy(() => import("./view/candidate/management/resumes"));
const Template = lazy(() => import("./view/candidate/management/resumes/templates"));
const RecommendedJobsPage = lazy(() => import("./view/candidate/management/AccountPages").then((m) => ({ default: m.RecommendedJobsPage })));
const FollowedCompaniesPage = lazy(() => import("./view/candidate/management/AccountPages").then((m) => ({ default: m.FollowedCompaniesPage })));
const EmployerInvitationsPage = lazy(() => import("./view/candidate/management/AccountPages").then((m) => ({ default: m.EmployerInvitationsPage })));
const JobAlertSettingsPage = lazy(() => import("./view/candidate/management/AccountPages").then((m) => ({ default: m.JobAlertSettingsPage })));
const EmailSettingsPage = lazy(() => import("./view/candidate/management/AccountPages").then((m) => ({ default: m.EmailSettingsPage })));
const SecuritySettingsPage = lazy(() => import("./view/candidate/management/AccountPages").then((m) => ({ default: m.SecuritySettingsPage })));
const ChangePasswordPage = lazy(() => import("./view/candidate/management/AccountPages").then((m) => ({ default: m.ChangePasswordPage })));

export const AppContext = createContext();

function App() {
  const [currentPage, setCurrentPage] = useState("home");

  return (
    <AppContext.Provider value={{ currentPage, setCurrentPage }}>
      <ToastContainer autoClose={500} position="bottom-right" />
      <BrowserRouter>
        <Suspense fallback={<div className="p-5 text-center text-muted small">Đang tải trang...</div>}>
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
        </Suspense>
      </BrowserRouter>
    </AppContext.Provider>
  );
}

export default App;
