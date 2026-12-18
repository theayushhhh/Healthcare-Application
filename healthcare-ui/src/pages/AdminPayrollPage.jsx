import { useEffect, useState } from "react";
import { Download, X, Printer } from "lucide-react";
import AlertDialog from "../components/AlertDialog";
import { getHrmsPayroll, updateHrmsPayrollStatus } from "../services/api";

const MONTHS = [
  { value: "2026-12", label: "December 2026" },
];

const STEPS = [
  { key: "draft", label: "1. Attendance Review" },
  { key: "locked", label: "2. Locked & Computed" },
  { key: "approved", label: "3. Approved" },
  { key: "paid", label: "4. Disbursed" },
];

function inr(num) {
  return "₹" + Math.round(num || 0).toLocaleString("en-IN");
}

function AdminPayrollPage() {
  const [month, setMonth] = useState("2026-12");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSlip, setSelectedSlip] = useState(null);
  const [dialog, setDialog] = useState({ open: false, type: "success", title: "", message: "" });

  useEffect(() => {
    loadPayroll(month);
  }, [month]);

  async function loadPayroll(targetMonth) {
    try {
      setLoading(true);
      const res = await getHrmsPayroll(targetMonth);
      setData(res);
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Load Failed",
        message: err.message || "Failed to load payroll.",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(nextStatus) {
    try {
      await updateHrmsPayrollStatus(month, nextStatus);
      await loadPayroll(month);
      setDialog({
        open: true,
        type: "success",
        title: "Payroll Updated",
        message: `Payroll status changed to "${nextStatus}".`,
      });
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Action Blocked",
        message: err.message || "Could not update payroll status.",
      });
    }
  }

  function handleExportCsv() {
    if (!data) return;
    const lines = ["Emp ID,Name,Paid Days,LOP,Earnings,Deductions,Net Pay"];
    data.rows.forEach((r) => {
      lines.push(
        `${r.empCode},"${r.fullName}",${r.paidDays},${r.lop},${Math.round(r.earnings)},${Math.round(r.deductions)},${Math.round(r.netPay)}`
      );
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `payroll-${month}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (loading || !data) {
    return <div className="card">Calculating payroll...</div>;
  }

  const currentIdx = STEPS.findIndex((s) => s.key === data.status);
  const isCurrentOpenMonth = month >= "2026-12";
  const nextAction =
    data.status === "draft"
      ? { label: "Lock Attendance & Compute", status: "locked" }
      : data.status === "locked"
      ? { label: "Approve Payroll", status: "approved" }
      : data.status === "approved"
      ? { label: "Mark as Disbursed", status: "paid" }
      : null;

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
            <select
              className="form-select"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>

            <button type="button" className="btn btn-secondary" onClick={handleExportCsv}>
              <Download size={15} />
              <span>Export Bank CSV</span>
            </button>
          </div>

          <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
            {currentIdx > 0 && data.status !== "paid" && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleStatusChange("draft")}
              >
                Unlock
              </button>
            )}
            {nextAction ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={isCurrentOpenMonth && data.status === "draft"}
                onClick={() => handleStatusChange(nextAction.status)}
              >
                {nextAction.label}
              </button>
            ) : (
              <span className="status-badge status-approved">Salaries Disbursed</span>
            )}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px", flexWrap: "wrap" }}>
          <span style={{ fontSize: "13px", color: "#475569", fontWeight: 500 }}>
            Current Stage:
          </span>
          <span className={`status-badge ${data.status === "paid" ? "status-approved" : "status-pending"}`}>
            {STEPS[currentIdx]?.label || data.status}
          </span>
        </div>

        {isCurrentOpenMonth && (
          <div className="alert" style={{ backgroundColor: "#fff8e6", color: "#8a6100", border: "1px solid #f3dc9a" }}>
            December 2026 is still open — figures below are a live projection and payroll cannot be locked until the month ends.
          </div>
        )}
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Gross Earnings</div>
            <div className="stat-value">{inr(data.totalGross)}</div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Deductions</div>
            <div className="stat-value">{inr(data.totalDeductions)}</div>
            <div style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>
              PF {inr(data.totalPf)} · TDS {inr(data.totalTds)}
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Net Payable</div>
            <div className="stat-value" style={{ color: "#0284c7" }}>
              {inr(data.totalNet)}
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Loss of Pay</div>
            <div className="stat-value">{inr(data.totalLopAmount)}</div>
            <div style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>
              {data.totalLopDays} LOP days
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Paid Days</th>
                <th>LOP</th>
                <th>OT h</th>
                <th>Earnings</th>
                <th>PF</th>
                <th>ESI</th>
                <th>PT</th>
                <th>TDS</th>
                <th>Net Pay</th>
                <th>Flag</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((r) => (
                <tr key={r.employeeId}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{r.fullName}</div>
                    <div style={{ fontSize: "11px", color: "#64748b" }}>
                      {r.empCode} · {r.designation}
                    </div>
                  </td>
                  <td>{r.paidDays}/{r.daysInMonth}</td>
                  <td>{r.lop}</td>
                  <td>{r.otHours}</td>
                  <td>{inr(r.earnings)}</td>
                  <td>{inr(r.pf)}</td>
                  <td>{inr(r.esi)}</td>
                  <td>{inr(r.pt)}</td>
                  <td>{inr(r.tds)}</td>
                  <td><strong>{inr(r.netPay)}</strong></td>
                  <td>
                    {r.flag && <span className="status-badge status-pending">{r.flag}</span>}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setSelectedSlip(r)}
                    >
                      Payslip
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedSlip && (
        <div className="modal-backdrop">
          <div className="modal-box" style={{ maxWidth: "620px" }}>
            <div className="modal-header">
              <div>
                <h3 className="card-title">MedCare HMS — Payslip ({month})</h3>
                <div style={{ fontSize: "12px", color: "#64748b" }}>
                  {selectedSlip.fullName} ({selectedSlip.empCode}) · {selectedSlip.designation}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedSlip(null)}
              >
                <X size={16} />
              </button>
            </div>

            <p style={{ fontSize: "13px", color: "#475569", marginBottom: "14px" }}>
              Paid Days: <strong>{selectedSlip.paidDays}/{selectedSlip.daysInMonth}</strong> · LOP Days: <strong>{selectedSlip.lop}</strong>
            </p>

            <div className="form-grid" style={{ marginBottom: "16px" }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th colSpan="2">Earnings</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>Basic</td><td style={{ textAlign: "right" }}>{inr(selectedSlip.basic)}</td></tr>
                  <tr><td>HRA</td><td style={{ textAlign: "right" }}>{inr(selectedSlip.hra)}</td></tr>
                  <tr><td>Special Allowance</td><td style={{ textAlign: "right" }}>{inr(selectedSlip.special)}</td></tr>
                  <tr><td>Overtime ({selectedSlip.otHours}h)</td><td style={{ textAlign: "right" }}>{inr(selectedSlip.otPay)}</td></tr>
                  <tr><td>Night Allowance ({selectedSlip.nights})</td><td style={{ textAlign: "right" }}>{inr(selectedSlip.nightPay)}</td></tr>
                  {selectedSlip.customEarnings.map((x) => (
                    <tr key={x.name}><td>{x.name}</td><td style={{ textAlign: "right" }}>{inr(x.amount)}</td></tr>
                  ))}
                  <tr><th>Total Earnings</th><th style={{ textAlign: "right" }}>{inr(selectedSlip.earnings)}</th></tr>
                </tbody>
              </table>

              <table className="data-table">
                <thead>
                  <tr>
                    <th colSpan="2">Deductions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>Provident Fund (PF)</td><td style={{ textAlign: "right" }}>{inr(selectedSlip.pf)}</td></tr>
                  <tr><td>ESI</td><td style={{ textAlign: "right" }}>{inr(selectedSlip.esi)}</td></tr>
                  <tr><td>Professional Tax (PT)</td><td style={{ textAlign: "right" }}>{inr(selectedSlip.pt)}</td></tr>
                  <tr><td>Income Tax (TDS)</td><td style={{ textAlign: "right" }}>{inr(selectedSlip.tds)}</td></tr>
                  {selectedSlip.customDeductions.map((x) => (
                    <tr key={x.name}><td>{x.name}</td><td style={{ textAlign: "right" }}>{inr(x.amount)}</td></tr>
                  ))}
                  <tr><th>Total Deductions</th><th style={{ textAlign: "right" }}>{inr(selectedSlip.deductions)}</th></tr>
                </tbody>
              </table>
            </div>

            <div className="card" style={{ backgroundColor: "#f0f9ff", borderColor: "#bae6fd", textAlign: "center", marginBottom: "14px" }}>
              <div style={{ fontSize: "12px", color: "#475569" }}>Net Payable</div>
              <div style={{ fontSize: "24px", fontWeight: 700, color: "#0284c7" }}>
                {inr(selectedSlip.netPay)}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
              <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
                <Printer size={15} />
                <span>Print</span>
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setSelectedSlip(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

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

export default AdminPayrollPage;
