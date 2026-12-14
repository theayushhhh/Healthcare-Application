import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardCards from "../components/DashboardCards";
import { getFrontDeskDashboard } from "../services/api";

function FrontDeskDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");
      const data = await getFrontDeskDashboard();
      setDashboard(data);
    } catch (err) {
      setError(err.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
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
    </div>
  );
}

export default FrontDeskDashboard;
