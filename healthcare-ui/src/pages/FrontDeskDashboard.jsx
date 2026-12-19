import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AlertDialog from "../components/AlertDialog";
import DashboardCards from "../components/DashboardCards";
import {
  getFrontDeskDashboard,
  getMyAttendance,
  punchAttendance,
} from "../services/api";

function FrontDeskDashboard({ user }) {
  const isFrontDesk = user?.role === "Front Desk";
  const [dashboard, setDashboard] = useState(null);
  const [myAtt, setMyAtt] = useState(null);
  const [clock, setClock] = useState(new Date().toLocaleTimeString("en-IN", { hour12: false }));
  const [punching, setPunching] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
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
      setError("");
      const dashData = await getFrontDeskDashboard();
      setDashboard(dashData);
      if (isFrontDesk) {
        const attData = await getMyAttendance();
        setMyAtt(attData);
      }
    } catch (err) {
      setError(err.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }

  async function handlePunch(action) {
    try {
      setPunching(true);
      const res = await punchAttendance(action);
      const updated = await getMyAttendance();
      setMyAtt(updated);
      setDialog({
        open: true,
        type: "success",
        title: action === "in" ? "Checked In" : "Checked Out",
        message:
          action === "in"
            ? `Attendance marked at ${res.inTime}.`
            : `Checked out at ${res.outTime}. Total worked: ${res.hoursWorked} hrs.`,
      });
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Attendance Failed",
        message: err.message || "Could not record attendance.",
      });
    } finally {
      setPunching(false);
    }
  }

  if (loading) {
    return <div className="card">Loading dashboard data...</div>;
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  return (
    <div>
      <DashboardCards
        stats={{
          totalPatients: dashboard.totalPatients,
          todaysRegistrations: dashboard.todaysRegistrations,
          totalPreAuthorizations: dashboard.totalPreAuthorizations,
          pendingPreAuthorizations: dashboard.pendingPreAuthorizations,
        }}
      />

      {isFrontDesk && myAtt && (
        <div className="card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <h2 className="card-title" style={{ marginBottom: "4px" }}>
              My Attendance · {myAtt.employeeName} ({myAtt.employeeCode})
            </h2>
            <p style={{ color: "#64748b", fontSize: "13px" }}>
              {myAtt.inTime
                ? `Check-In: ${myAtt.inTime}${myAtt.outTime ? ` · Check-Out: ${myAtt.outTime} (${myAtt.hoursWorked} hrs)` : " · Active Shift"}`
                : "Not checked in yet today"}
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
            <div className="hrms-clock" style={{ fontSize: "22px" }}>{clock}</div>
            {myAtt.onApprovedLeave || myAtt.status === "L" ? (
              <span className="status-badge status-pending">On Approved Leave Today</span>
            ) : myAtt.inTime && myAtt.outTime ? (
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
          </div>
        </div>
      )}

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Patient Registrations</h2>
            <Link to="/front-desk/demographics" className="btn btn-secondary btn-sm">
              View All
            </Link>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient ID</th>
                  <th>Name</th>
                  <th>Gender</th>
                  <th>Phone</th>
                  <th>City</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.recentPatients.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center", color: "#64748b" }}>
                      No patients registered yet.
                    </td>
                  </tr>
                ) : (
                  dashboard.recentPatients.map((patient) => (
                    <tr key={patient.id}>
                      <td>
                        <span className="code-pill">{patient.patientCode}</span>
                      </td>
                      <td style={{ fontWeight: 500 }}>{patient.fullName}</td>
                      <td>{patient.gender}</td>
                      <td>{patient.phone}</td>
                      <td>{patient.city}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Pre-Authorization Summary</h2>
            <Link
              to="/front-desk/pre-authorization"
              className="btn btn-secondary btn-sm"
            >
              Manage
            </Link>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request #</th>
                  <th>Patient</th>
                  <th>Provider</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.recentPreAuths.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: "center", color: "#64748b" }}>
                      No pre-authorization requests yet.
                    </td>
                  </tr>
                ) : (
                  dashboard.recentPreAuths.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <span className="code-pill">{item.requestNumber}</span>
                      </td>
                      <td style={{ fontWeight: 500 }}>{item.patientName}</td>
                      <td>{item.insuranceProvider}</td>
                      <td>
                        <span
                          className={`status-badge status-${item.status.toLowerCase()}`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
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

export default FrontDeskDashboard;
