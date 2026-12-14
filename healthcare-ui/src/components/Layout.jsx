import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

function Layout({ title, user, onLogout, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-layout">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar
        userRole={user.role}
        onLogout={onLogout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-wrapper">
        <Header
          title={title}
          user={user}
          onToggleMenu={() => setSidebarOpen(!sidebarOpen)}
        />
        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}

export default Layout;
