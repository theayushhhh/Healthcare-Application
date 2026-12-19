import { useEffect, useState } from "react";
import AlertDialog from "../components/AlertDialog";
import { decideHrmsLeave, getHrmsLeaves } from "../services/api";

function AdminLeavesPage() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState({ open: false, type: "success", title: "", message: "" });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const leaveList = await getHrmsLeaves();
      setLeaves(leaveList);
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Load Failed",
        message: err.message || "Failed to load leave requests.",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleDecision(id, approve) {
    try {
      const res = await decideHrmsLeave(id, approve);
      await loadData();
      setDialog({
        open: true,
        type: "success",
        title: approve ? "Leave Approved" : "Leave Rejected",
        message: res.message || "Leave status updated.",
      });
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Action Failed",
        message: err.message || "Could not update leave request.",
      });
    }
  }

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Staff Leave Requests (Approval)</h2>
        </div>

        {loading ? (
          <p style={{ color: "#64748b" }}>Loading leave requests...</p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Type</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaves.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: "center", color: "#64748b" }}>
                      No leave requests found.
                    </td>
                  </tr>
                ) : (
                  leaves.map((l) => (
                    <tr key={l.id}>
                      <td style={{ fontWeight: 500 }}>
                        {l.employeeName} ({l.empCode})
                      </td>
                      <td>{l.leaveType}</td>
                      <td>{l.fromDate}</td>
                      <td>{l.toDate}</td>
                      <td>{l.reason}</td>
                      <td>
                        <span
                          className={`status-badge ${
                            l.status === "Approved"
                              ? "status-approved"
                              : l.status === "Rejected"
                              ? "status-rejected"
                              : l.status === "Withdrawn"
                              ? "status-withdrawn"
                              : "status-pending"
                          }`}
                        >
                          {l.status}
                        </span>
                      </td>
                      <td>
                        {(l.status === "Pending" || l.status === "Withdraw Pending") && (
                          <div style={{ display: "flex", gap: "6px" }}>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => handleDecision(l.id, true)}
                            >
                              {l.status === "Withdraw Pending" ? "Approve Withdraw" : "Approve"}
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              style={{ color: "#b91c1c" }}
                              onClick={() => handleDecision(l.id, false)}
                            >
                              {l.status === "Withdraw Pending" ? "Reject Withdraw" : "Reject"}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        <p style={{ fontSize: "12px", color: "#64748b", marginTop: "12px" }}>
          Approving writes <strong>L</strong> (Paid Leave) or <strong>A</strong> (Unpaid → Loss of Pay) onto the attendance grid, which flows straight into payroll.
        </p>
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

export default AdminLeavesPage;
