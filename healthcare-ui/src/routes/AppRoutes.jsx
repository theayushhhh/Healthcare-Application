import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "../components/Layout";
import FrontDeskDashboard from "../pages/FrontDeskDashboard";
import PatientRegistrationPage from "../pages/PatientRegistrationPage";
import PatientDemographicsPage from "../pages/PatientDemographicsPage";
import PreAuthorizationPage from "../pages/PreAuthorizationPage";
import FrontDeskLeavesPage from "../pages/FrontDeskLeavesPage";
import UserProfilePage from "../pages/UserProfilePage";
import AdminDashboard from "../pages/AdminDashboard";
import AdminAttendancePage from "../pages/AdminAttendancePage";
import AdminLeavesPage from "../pages/AdminLeavesPage";
import AdminPayrollPage from "../pages/AdminPayrollPage";
import AdminSalarySetupPage from "../pages/AdminSalarySetupPage";
import AdminEmployeesPage from "../pages/AdminEmployeesPage";
import DoctorDashboard from "../pages/DoctorDashboard";
import PatientDashboard from "../pages/PatientDashboard";

export function getHomePathForRole(role) {
  if (role === "Front Desk") return "/front-desk/dashboard";
  if (role === "Admin") return "/admin/dashboard";
  if (role === "Doctor") return "/doctor/dashboard";
  if (role === "Patient") return "/patient/dashboard";
  return "/login";
}

function RoleRoute({ user, allowedRoles, title, onLogout, children }) {
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getHomePathForRole(user.role)} replace />;
  }
  return (
    <Layout title={title} user={user} onLogout={onLogout}>
      {children}
    </Layout>
  );
}

function AppRoutes({ user, onLogout }) {
  const homePath = getHomePathForRole(user.role);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/front-desk/dashboard"
          element={
            <RoleRoute
              user={user}
              allowedRoles={["Front Desk", "Admin"]}
              title="Front Desk Dashboard"
              onLogout={onLogout}
            >
              <FrontDeskDashboard user={user} />
            </RoleRoute>
          }
        />
        <Route
          path="/front-desk/register"
          element={
            <RoleRoute
              user={user}
              allowedRoles={["Front Desk", "Admin"]}
              title="Patient Registration"
              onLogout={onLogout}
            >
              <PatientRegistrationPage />
            </RoleRoute>
          }
        />
        <Route
          path="/front-desk/demographics"
          element={
            <RoleRoute
              user={user}
              allowedRoles={["Front Desk", "Admin"]}
              title="Patient Demographics"
              onLogout={onLogout}
            >
              <PatientDemographicsPage />
            </RoleRoute>
          }
        />
        <Route
          path="/front-desk/pre-authorization"
          element={
            <RoleRoute
              user={user}
              allowedRoles={["Front Desk", "Admin"]}
              title="Pre-Authorization"
              onLogout={onLogout}
            >
              <PreAuthorizationPage />
            </RoleRoute>
          }
        />
        <Route
          path="/front-desk/leaves"
          element={
            <RoleRoute
              user={user}
              allowedRoles={["Front Desk"]}
              title="Leave Requests"
              onLogout={onLogout}
            >
              <FrontDeskLeavesPage />
            </RoleRoute>
          }
        />

        <Route
          path="/admin/dashboard"
          element={
            <RoleRoute
              user={user}
              allowedRoles={["Admin"]}
              title="HRMS Dashboard"
              onLogout={onLogout}
            >
              <AdminDashboard />
            </RoleRoute>
          }
        />
        <Route
          path="/admin/attendance"
          element={
            <RoleRoute
              user={user}
              allowedRoles={["Admin"]}
              title="Staff Attendance"
              onLogout={onLogout}
            >
              <AdminAttendancePage />
            </RoleRoute>
          }
        />
        <Route
          path="/admin/leaves"
          element={
            <RoleRoute
              user={user}
              allowedRoles={["Admin"]}
              title="Leave Requests"
              onLogout={onLogout}
            >
              <AdminLeavesPage />
            </RoleRoute>
          }
        />
        <Route
          path="/admin/payroll"
          element={
            <RoleRoute
              user={user}
              allowedRoles={["Admin"]}
              title="Monthly Payroll"
              onLogout={onLogout}
            >
              <AdminPayrollPage />
            </RoleRoute>
          }
        />
        <Route
          path="/admin/salary-setup"
          element={
            <RoleRoute
              user={user}
              allowedRoles={["Admin"]}
              title="Salary Setup"
              onLogout={onLogout}
            >
              <AdminSalarySetupPage />
            </RoleRoute>
          }
        />
        <Route
          path="/admin/employees"
          element={
            <RoleRoute
              user={user}
              allowedRoles={["Admin"]}
              title="Employees & Salary Structure"
              onLogout={onLogout}
            >
              <AdminEmployeesPage />
            </RoleRoute>
          }
        />

        <Route
          path="/doctor/dashboard"
          element={
            <RoleRoute
              user={user}
              allowedRoles={["Doctor"]}
              title="Doctor Dashboard"
              onLogout={onLogout}
            >
              <DoctorDashboard user={user} />
            </RoleRoute>
          }
        />
        <Route
          path="/patient/dashboard"
          element={
            <RoleRoute
              user={user}
              allowedRoles={["Patient"]}
              title="Patient Dashboard"
              onLogout={onLogout}
            >
              <PatientDashboard user={user} />
            </RoleRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <Layout title="User Profile" user={user} onLogout={onLogout}>
              <UserProfilePage user={user} />
            </Layout>
          }
        />

        <Route path="*" element={<Navigate to={homePath} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
