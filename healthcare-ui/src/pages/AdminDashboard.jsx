import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, CalendarOff, UserX, Wallet } from "lucide-react";
import AlertDialog from "../components/AlertDialog";
import { getHrmsDashboard, punchAttendance } from "../services/api";

const PAY_LABELS = {
  draft: "Draft",
  locked: "Attendance Locked",
  approved: "Approved",
  paid: "Disbursed",
};

function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [clock, setClock] = useState(new Date().toLocaleTimeString("en-IN", { hour12: false }));
  const [punching, setPunching] = useState(false);
  const [dialog, setDialog] = useState({ open: false, type: "success", title: "", message: "" });

  useEffect(() => {
    loadDashboard();
    const timer = setInterval(() => {
      setClock(new Date().toLocaleTimeString("en-IN", { hour12: false }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  async function loadDashboard() {
    try {
      setLoading(true);
      const res = await getHrmsDashboard("2026-12");
      setData(res);
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Error",
        message: err.message || "Failed to load HRMS dashboard.",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handlePunch(action) {
    try {
      setPunching(true);
      const res = await punchAttendance(action);
      await loadDashboard();
      setDialog({
        open: true,
        type: "success",
        title: action === "in" ? "Punched In" : "Punched Out",
        message: `Attendance recorded at ${action === "in" ? res.inTime : res.outTime}.`,
      });
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Punch Failed",
        message: err.message || "Failed to record punch.",
      });
    } finally {
      setPunching(false);
    }
  }

  if (loading) {
    return <div className="card">Loading HRMS dashboard...</div>;
  }

  if (!data) {
    return (
      <AlertDialog
        open={dialog.open}
        type={dialog.type}
        title={dialog.title}
        message={dialog.message}
        onClose={() => setDialog({ open: false, type: "error", title: "", message: "" })}
      />
    );
  }

  const myAtt = data.myAttendance;

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Present Today</div>
            <div className="stat-value">
              {data.presentCount}/{data.totalEmployees}
            </div>
            <div style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>
              {data.lateCount} late arrivals
            </div>
          </div>
          <div className="stat-icon">
            <Users size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">On Leave</div>
            <div className="stat-value">{data.onLeaveCount}</div>
            <div style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>
              {data.pendingLeaves} requests pending
            </div>
          </div>
          <div className="stat-icon">
            <CalendarOff size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Absent</div>
            <div className="stat-value" style={{ color: "#b91c1c" }}>
              {data.absentCount}
            </div>
            <div style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>
              uninformed
            </div>
          </div>
          <div className="stat-icon" style={{ backgroundColor: "#fee2e2", color: "#b91c1c" }}>
            <UserX size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Payroll (Dec 2026)</div>
            <div className="stat-value" style={{ fontSize: "18px", marginTop: "4px" }}>
              {PAY_LABELS[data.payrollStatus] || data.payrollStatus}
            </div>
            <div style={{ fontSize: "12px", marginTop: "4px" }}>
              <Link to="/admin/payroll" style={{ color: "#0284c7", textDecoration: "none", fontWeight: 500 }}>
                Open payroll →
              </Link>
            </div>
          </div>
          <div className="stat-icon">
            <Wallet size={20} />
          </div>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: "1fr 1.4fr" }}>
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: "10px" }}>
            Self Attendance · {myAtt.employeeName}
          </h2>
          <div className="hrms-clock" style={{ textAlign: "left", fontSize: "28px" }}>{clock}</div>
          <p style={{ color: "#64748b", margin: "6px 0 16px", fontSize: "13px" }}>
            {myAtt.inTime
              ? `Checked in at ${myAtt.inTime}${myAtt.outTime ? ` · Checked out at ${myAtt.outTime}` : ""}`
              : "Not checked in today"}
          </p>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            {myAtt.inTime && myAtt.outTime ? (
              <span className="status-badge status-approved">Shift Complete</span>
            ) : myAtt.inTime ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={punching}
                onClick={() => handlePunch("out")}
              >
                {punching ? "Saving..." : "Check Out"}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                disabled={punching}
                onClick={() => handlePunch("in")}
              >
                {punching ? "Saving..." : "Check In"}
              </button>
            )}
            <Link to="/admin/leaves" className="btn btn-secondary btn-sm">
              Manage Leaves
            </Link>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Department Breakdown</h2>
            <Link to="/admin/employees" className="btn btn-secondary btn-sm">
              Directory
            </Link>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Present</th>
                  <th>Total</th>
                  <th>Rate</th>
                </tr>
              </thead>
              <tbody>
                {data.deptSummary.map((dept) => {
                  const pct = dept.total > 0 ? Math.round((dept.present / dept.total) * 100) : 0;
                  return (
                    <tr key={dept.department}>
                      <td style={{ fontWeight: 500 }}>{dept.department}</td>
                      <td>{dept.present}</td>
                      <td>{dept.total}</td>
                      <td>
                        <span className="status-badge status-approved">{pct}%</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Needs Attention Today</h2>
          <Link to="/admin/attendance" className="btn btn-secondary btn-sm">
            Open Attendance Grid
          </Link>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Shift</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.attentionList.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center", color: "#64748b" }}>
                    All staff present on time.
                  </td>
                </tr>
              ) : (
                data.attentionList.map((item) => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 500 }}>{item.fullName}</td>
                    <td>{item.department}</td>
                    <td>{item.shift}</td>
                    <td>
                      <span
                        className={`status-badge ${
                          item.status === "A" ? "status-rejected" : "status-pending"
                        }`}
                      >
                        {item.status === "A" ? "Absent" : `Late (${item.inTime})`}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AlertDialog
        open={dialog.open}
        type={dialog.type}
        title={dialog.title}
        message={dialog.message}
        onClose={() => setDialog({ open: false, type: "success", title: "", message: "" })}
      />
    </div>
  );
}

export default AdminDashboard;
