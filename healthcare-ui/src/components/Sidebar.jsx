import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  UserPlus,
  Users,
  FileCheck,
  User,
  LogOut,
  HeartPulse,
  CalendarCheck,
  CalendarOff,
  Wallet,
  Sliders,
  Briefcase,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

function Sidebar({ userRole, onLogout, isOpen, onClose }) {
  const [hrmsOpen, setHrmsOpen] = useState(true);

  return (
    <aside className={`sidebar ${isOpen ? "open" : ""}`}>
      <div style={{ overflowY: "auto" }}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <HeartPulse size={20} />
          </div>
          <div className="brand-text">
            <h2>MedCare HMS</h2>
            <span>Healthcare Portal</span>
          </div>
        </div>

        {userRole === "Front Desk" && (
          <div>
            <div className="sidebar-section-label">Front Desk</div>
            <ul className="sidebar-nav">
              <li>
                <NavLink
                  to="/front-desk/dashboard"
                  className={({ isActive }) =>
                    isActive ? "sidebar-link active" : "sidebar-link"
                  }
                  onClick={onClose}
                >
                  <LayoutDashboard size={17} />
                  <span>Dashboard</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/front-desk/register"
                  className={({ isActive }) =>
                    isActive ? "sidebar-link active" : "sidebar-link"
                  }
                  onClick={onClose}
                >
                  <UserPlus size={17} />
                  <span>Patient Registration</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/front-desk/demographics"
                  className={({ isActive }) =>
                    isActive ? "sidebar-link active" : "sidebar-link"
                  }
                  onClick={onClose}
                >
                  <Users size={17} />
                  <span>Patient Demographics</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/front-desk/pre-authorization"
                  className={({ isActive }) =>
                    isActive ? "sidebar-link active" : "sidebar-link"
                  }
                  onClick={onClose}
                >
                  <FileCheck size={17} />
                  <span>Pre-Authorization</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/front-desk/leaves"
                  className={({ isActive }) =>
                    isActive ? "sidebar-link active" : "sidebar-link"
                  }
                  onClick={onClose}
                >
                  <CalendarOff size={17} />
                  <span>Leave Requests</span>
                </NavLink>
              </li>
            </ul>
          </div>
        )}

        {userRole === "Admin" && (
          <div>
            <div className="sidebar-section-label">Admin</div>
            <ul className="sidebar-nav">
              <li>
                <NavLink
                  to="/front-desk/dashboard"
                  className={({ isActive }) =>
                    isActive ? "sidebar-link active" : "sidebar-link"
                  }
                  onClick={onClose}
                >
                  <LayoutDashboard size={17} />
                  <span>Dashboard</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/front-desk/register"
                  className={({ isActive }) =>
                    isActive ? "sidebar-link active" : "sidebar-link"
                  }
                  onClick={onClose}
                >
                  <UserPlus size={17} />
                  <span>Patient Registration</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/front-desk/demographics"
                  className={({ isActive }) =>
                    isActive ? "sidebar-link active" : "sidebar-link"
                  }
                  onClick={onClose}
                >
                  <Users size={17} />
                  <span>Patient Demographics</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/front-desk/pre-authorization"
                  className={({ isActive }) =>
                    isActive ? "sidebar-link active" : "sidebar-link"
                  }
                  onClick={onClose}
                >
                  <FileCheck size={17} />
                  <span>Pre-Authorization</span>
                </NavLink>
              </li>
              <li>
                <button
                  type="button"
                  className="sidebar-link sidebar-group-btn"
                  onClick={() => setHrmsOpen(!hrmsOpen)}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <Briefcase size={17} />
                    <span>HRMS &amp; Payroll</span>
                  </span>
                  {hrmsOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                </button>
                {hrmsOpen && (
                  <ul className="sidebar-subnav">
                    <li>
                      <NavLink
                        to="/admin/dashboard"
                        className={({ isActive }) =>
                          isActive ? "sidebar-link sidebar-sublink active" : "sidebar-link sidebar-sublink"
                        }
                        onClick={onClose}
                      >
                        <LayoutDashboard size={15} />
                        <span>Dashboard</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink
                        to="/admin/attendance"
                        className={({ isActive }) =>
                          isActive ? "sidebar-link sidebar-sublink active" : "sidebar-link sidebar-sublink"
                        }
                        onClick={onClose}
                      >
                        <CalendarCheck size={15} />
                        <span>Attendance</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink
                        to="/admin/leaves"
                        className={({ isActive }) =>
                          isActive ? "sidebar-link sidebar-sublink active" : "sidebar-link sidebar-sublink"
                        }
                        onClick={onClose}
                      >
                        <CalendarOff size={15} />
                        <span>Leave Requests</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink
                        to="/admin/employees"
                        className={({ isActive }) =>
                          isActive ? "sidebar-link sidebar-sublink active" : "sidebar-link sidebar-sublink"
                        }
                        onClick={onClose}
                      >
                        <Users size={15} />
                        <span>Employees</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink
                        to="/admin/payroll"
                        className={({ isActive }) =>
                          isActive ? "sidebar-link sidebar-sublink active" : "sidebar-link sidebar-sublink"
                        }
                        onClick={onClose}
                      >
                        <Wallet size={15} />
                        <span>Payroll</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink
                        to="/admin/salary-setup"
                        className={({ isActive }) =>
                          isActive ? "sidebar-link sidebar-sublink active" : "sidebar-link sidebar-sublink"
                        }
                        onClick={onClose}
                      >
                        <Sliders size={15} />
                        <span>Salary Setup</span>
                      </NavLink>
                    </li>
                  </ul>
                )}
              </li>
            </ul>
          </div>
        )}

        {(userRole === "Doctor" || userRole === "Patient") && (
          <div>
            <div className="sidebar-section-label">{userRole}</div>
            <ul className="sidebar-nav">
              <li>
                <NavLink
                  to={
                    userRole === "Doctor"
                      ? "/doctor/dashboard"
                      : "/patient/dashboard"
                  }
                  className={({ isActive }) =>
                    isActive ? "sidebar-link active" : "sidebar-link"
                  }
                  onClick={onClose}
                >
                  <LayoutDashboard size={17} />
                  <span>Dashboard</span>
                </NavLink>
              </li>
            </ul>
          </div>
        )}
      </div>

      <div className="sidebar-bottom">
        <ul className="sidebar-nav">
          <li>
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                isActive ? "sidebar-link active" : "sidebar-link"
              }
              onClick={onClose}
            >
              <User size={17} />
              <span>User Profile</span>
            </NavLink>
          </li>
          <li>
            <button
              type="button"
              className="sidebar-link logout-btn"
              onClick={onLogout}
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </li>
        </ul>
      </div>
    </aside>
  );
}

export default Sidebar;
