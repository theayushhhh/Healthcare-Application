import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  UserPlus,
  Users,
  FileCheck,
  User,
  LogOut,
  HeartPulse,
} from "lucide-react";

function Sidebar({ userRole, onLogout, isOpen, onClose }) {
  return (
    <aside className={`sidebar ${isOpen ? "open" : ""}`}>
      <div>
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
            </ul>
          </div>
        )}

        {userRole !== "Front Desk" && (
          <div>
            <div className="sidebar-section-label">{userRole}</div>
            <ul className="sidebar-nav">
              <li>
                <NavLink
                  to={
                    userRole === "Admin"
                      ? "/admin/dashboard"
                      : userRole === "Doctor"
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
