import { useEffect, useState } from "react";
import AlertDialog from "../components/AlertDialog";
import { createMyLeave, getMyLeaves, withdrawMyLeave } from "../services/api";

const emptyLeave = {
  leaveType: "Casual",
  fromDate: "",
  toDate: "",
  reason: "",
};

function FrontDeskLeavesPage() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyLeave);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [dialog, setDialog] = useState({ open: false, type: "success", title: "", message: "" });

  const todayStr = new Date().toISOString().split("T")[0];

  useEffect(() => {
    loadLeaves();
  }, []);

  async function loadLeaves() {
    try {
      setLoading(true);
      const data = await getMyLeaves();
      setLeaves(data);
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Load Failed",
        message: err.message || "Failed to load your leave requests.",
      });
    } finally {
      setLoading(false);
    }
  }

  function validateForm() {
    const newErrors = {};
    if (!form.fromDate) {
      newErrors.fromDate = "From date is required.";
    } else if (form.fromDate < todayStr) {
      newErrors.fromDate = "Leave cannot be requested for past dates.";
    }
    if (!form.toDate) {
      newErrors.toDate = "To date is required.";
    } else if (form.toDate < todayStr) {
      newErrors.toDate = "To date cannot be in the past.";
    } else if (form.fromDate && form.toDate < form.fromDate) {
      newErrors.toDate = "To date cannot be before From date.";
    }
    if (!form.reason.trim()) {
      newErrors.reason = "Reason is required.";
    } else if (form.reason.trim().length < 3) {
      newErrors.reason = "Reason must be at least 3 characters.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSaving(true);
      const res = await createMyLeave({
        leaveType: form.leaveType,
        fromDate: form.fromDate,
        toDate: form.toDate,
        reason: form.reason.trim(),
      });
      setForm(emptyLeave);
      setErrors({});
      await loadLeaves();
      setDialog({
        open: true,
        type: "success",
        title: "Leave Submitted",
        message: res.message || "Leave request sent to Admin for approval.",
      });
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Submit Failed",
        message: err.message || "Could not submit leave request.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleWithdraw(id) {
    try {
      const res = await withdrawMyLeave(id);
      await loadLeaves();
      setDialog({
        open: true,
        type: "success",
        title: "Leave Withdrawn",
        message: res.message || "Leave withdrawn. Check In is now enabled.",
      });
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Withdraw Unavailable",
        message: err.message || "Could not withdraw leave request.",
      });
    }
  }

  function getWithdrawState(leave) {
    if (leave.status !== "Pending" && leave.status !== "Approved") {
      return { show: false, allowed: false, note: "" };
    }
    if (leave.toDate < todayStr) {
      return { show: false, allowed: false, note: "" };
    }
    if (leave.fromDate > todayStr) {
      return { show: true, allowed: true, note: "" };
    }
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    if (mins <= 9 * 60 + 45) {
      return { show: true, allowed: true, note: "" };
    }
    return { show: true, allowed: false, note: "Unavailable after 9:45 AM" };
  }

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Request Leave (Sent to Admin)</h2>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">
                Leave Type <span className="required-star">*</span>
              </label>
              <select
                className="form-select"
                value={form.leaveType}
                onChange={(e) => setForm({ ...form, leaveType: e.target.value })}
              >
                <option value="Casual">Casual</option>
                <option value="Sick">Sick</option>
                <option value="Earned">Earned</option>
                <option value="Unpaid">Unpaid</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">
                From Date <span className="required-star">*</span>
              </label>
              <input
                type="date"
                min={todayStr}
                className="form-input"
                value={form.fromDate}
                onChange={(e) => setForm({ ...form, fromDate: e.target.value })}
              />
              {errors.fromDate && <span className="field-error">{errors.fromDate}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">
                To Date <span className="required-star">*</span>
              </label>
              <input
                type="date"
                min={form.fromDate || todayStr}
                className="form-input"
                value={form.toDate}
                onChange={(e) => setForm({ ...form, toDate: e.target.value })}
              />
              {errors.toDate && <span className="field-error">{errors.toDate}</span>}
            </div>

            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <label className="form-label">
                Reason <span className="required-star">*</span>
              </label>
              <textarea
                rows="3"
                className="form-textarea"
                placeholder="Enter reason for leave"
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
              />
              {errors.reason && <span className="field-error">{errors.reason}</span>}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "14px" }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Submitting..." : "Submit Leave Request"}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">My Leave Requests &amp; Approval Status</h2>
        </div>

        {loading ? (
          <p style={{ color: "#64748b" }}>Loading leave requests...</p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {leaves.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", color: "#64748b" }}>
                      No leave requests submitted yet.
                    </td>
                  </tr>
                ) : (
                  leaves.map((l) => {
                    const ws = getWithdrawState(l);
                    return (
                      <tr key={l.id}>
                        <td style={{ fontWeight: 500 }}>{l.leaveType}</td>
                        <td>{l.fromDate}</td>
                        <td>{l.toDate}</td>
                        <td>{l.reason}</td>
                        <td>
                          <span
                            className={`status-badge ${l.status === "Approved"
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
                          {ws.show && ws.allowed ? (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleWithdraw(l.id)}
                            >
                              Withdraw
                            </button>
                          ) : ws.show ? (
                            <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                              {ws.note}
                            </span>
                          ) : null}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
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

export default FrontDeskLeavesPage;
