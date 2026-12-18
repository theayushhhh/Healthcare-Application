import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import HrmsAiChat from "./HrmsAiChat";

function Layout({ title, user, onLogout, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [aiRefreshKey, setAiRefreshKey] = useState(0);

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
        <main className="main-content" key={aiRefreshKey}>{children}</main>
      </div>
      {user?.role === "Admin" && (
        <HrmsAiChat onActionComplete={() => setAiRefreshKey((k) => k + 1)} />
      )}
    </div>
  );
}

export default Layout;
