import { useEffect, useState } from "react";
import { Download, Upload, Lock } from "lucide-react";
import AlertDialog from "../components/AlertDialog";
import {
  getHrmsAttendance,
  importHrmsAttendance,
  regularizeAttendance,
} from "../services/api";

const MONTHS = [
  { value: "2026-12", label: "December 2026" },
];

const MIN_ATTENDANCE_DATE = "2026-12-15";

const NEXT_STATUS = { P: "H", H: "L", L: "A", A: "P" };
const DAY_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];

function AdminAttendancePage() {
  const [month, setMonth] = useState("2026-12");
  const [dept, setDept] = useState("All");
  const [search, setSearch] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [importPreview, setImportPreview] = useState(null);
  const [importing, setImporting] = useState(false);
  const [dialog, setDialog] = useState({ open: false, type: "error", title: "", message: "" });

  useEffect(() => {
    loadAttendance(month);
  }, [month]);

  async function loadAttendance(targetMonth) {
    try {
      setLoading(true);
      const res = await getHrmsAttendance(targetMonth);
      setData(res);
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Load Failed",
        message: err.message || "Failed to load attendance.",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleCellClick(emp, dayObj) {
    const todayStr = new Date().toISOString().split("T")[0];
    if (dayObj.date < MIN_ATTENDANCE_DATE || dayObj.date > todayStr) {
      setDialog({
        open: true,
        type: "error",
        title: "Not Allowed",
        message: "Cannot mark or edit attendance for future dates or dates before 15 Dec 2026.",
      });
      return;
    }

    if (dayObj.status === "WO" || dayObj.status === "HO") return;

    if (data.isLocked) {
      setDialog({
        open: true,
        type: "error",
        title: "Attendance Locked",
        message: "Attendance is locked for this month. Unlock payroll to edit.",
      });
      return;
    }

    const nextStatus = NEXT_STATUS[dayObj.status] || "P";
    try {
      await regularizeAttendance(emp.id, dayObj.date, nextStatus);
      await loadAttendance(month);
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Update Failed",
        message: err.message || "Could not update attendance.",
      });
    }
  }

  function handleDownloadTemplate() {
    const csvLines = [
      "Emp ID,Date,Status",
      "A101,2026-12-18,P",
      "F101,2026-12-18,P",
    ];
    const blob = new Blob([csvLines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `attendance-template-${month}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleFileUpload(e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setDialog({
        open: true,
        type: "error",
        title: "Invalid File",
        message: "Please upload a .csv file downloaded from the Template button.",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const lines = String(reader.result || "")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0);

      if (lines.length < 2) {
        setDialog({
          open: true,
          type: "error",
          title: "Empty CSV",
          message: "The uploaded CSV file has no attendance rows.",
        });
        return;
      }

      const rows = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",").map((c) => c.trim());
        if (cols.length >= 3) {
          rows.push({ empCode: cols[0], date: cols[1], status: cols[2] });
        }
      }

      if (rows.length === 0) {
        setDialog({
          open: true,
          type: "error",
          title: "Invalid CSV Format",
          message: "Expected columns: Emp ID, Date, Status",
        });
        return;
      }

      setImportPreview({ fileName: file.name, rows });
    };
    reader.readAsText(file);
  }

  async function handleConfirmImport() {
    if (!importPreview) return;
    try {
      setImporting(true);
      const res = await importHrmsAttendance(importPreview.rows);
      setImportPreview(null);
      await loadAttendance(month);
      setDialog({
        open: true,
        type: "success",
        title: "Import Complete",
        message: `Applied ${res.applied} attendance records (${res.skippedCount} skipped).`,
      });
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Import Failed",
        message: err.message || "Could not import attendance.",
      });
    } finally {
      setImporting(false);
    }
  }

  if (loading || !data) {
    return <div className="card">Loading attendance grid...</div>;
  }

  const departments = ["All", ...new Set(data.employees.map((e) => e.department))];
  const filtered = data.employees.filter(
    (e) =>
      (dept === "All" || e.department === dept) &&
      (e.fullName + " " + e.empCode).toLowerCase().includes(search.toLowerCase())
  );

  const dayHeaders = data.employees[0]?.days || [];

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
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

            <select
              className="form-select"
              value={dept}
              onChange={(e) => setDept(e.target.value)}
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <input
              type="text"
              className="form-input"
              placeholder="Search employee..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {data.isLocked && (
              <span className="status-badge status-pending" style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                <Lock size={12} /> Locked for Payroll
              </span>
            )}
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button type="button" className="btn btn-secondary" onClick={handleDownloadTemplate}>
              <Download size={15} />
              <span>Template</span>
            </button>
            <label className="btn btn-primary" style={{ cursor: "pointer" }}>
              <Upload size={15} />
              <span>Upload CSV</span>
              <input type="file" accept=".csv" hidden onChange={handleFileUpload} />
            </label>
          </div>
        </div>

        <div className="att-legend">
          <span><span className="att-cell P">P</span> Present</span>
          <span><span className="att-cell H">H</span> Half Day</span>
          <span><span className="att-cell L">L</span> Paid Leave</span>
          <span><span className="att-cell A">A</span> Absent (LOP)</span>
          <span><span className="att-cell WO">WO</span> Weekly Off</span>
          <span><span className="att-cell HO">HO</span> Holiday</span>
          <span style={{ color: "#0284c7", fontWeight: 500 }}>
            Click any P / H / L / A cell to regularize
          </span>
        </div>

        <div className="table-wrapper" style={{ maxHeight: "65vh" }}>
          <table className="data-table att-table">
            <thead>
              <tr>
                <th className="att-sticky-col">Employee</th>
                {dayHeaders.map((d) => (
                  <th key={d.day} style={d.dayOfWeek === 0 ? { color: "#b91c1c" } : undefined}>
                    {d.day}
                    <br />
                    {DAY_LETTERS[d.dayOfWeek]}
                  </th>
                ))}
                <th>P</th>
                <th>L</th>
                <th>A</th>
                <th>LOP</th>
                <th>OT h</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((emp) => (
                <tr key={emp.id}>
                  <td className="att-sticky-col">
                    <div style={{ fontWeight: 600 }}>{emp.fullName}</div>
                    <div style={{ fontSize: "11px", color: "#64748b" }}>
                      {emp.empCode} · {emp.department} · {emp.shift}
                    </div>
                  </td>
                  {emp.days.map((d) => {
                    const todayStr = new Date().toISOString().split("T")[0];
                    const editable =
                      d.status !== "WO" &&
                      d.status !== "HO" &&
                      d.date >= MIN_ATTENDANCE_DATE &&
                      d.date <= todayStr;
                    return (
                      <td key={d.day}>
                        <span
                          className={`att-cell ${d.status === "NONE" ? "F" : d.status}`}
                          style={editable ? { cursor: "pointer" } : undefined}
                          title={d.inTime ? `In ${d.inTime}${d.outTime ? ` · Out ${d.outTime}` : ""}` : d.date}
                          onClick={() => editable && handleCellClick(emp, d)}
                        >
                          {d.status === "F" || d.status === "NONE" ? "·" : d.status}
                        </span>
                        {d.inTime && (
                          <div className="att-time-mini">
                            {d.inTime}
                            {d.outTime ? `-${d.outTime}` : ""}
                          </div>
                        )}
                      </td>
                    );
                  })}
                  <td><strong>{emp.present}</strong></td>
                  <td>{emp.leave}</td>
                  <td>{emp.absent}</td>
                  <td><strong>{emp.lop}</strong></td>
                  <td>{emp.otHours}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Check-In & Check-Out Time Log</h2>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Date</th>
                <th>Status</th>
                <th>Check-In Time</th>
                <th>Check-Out Time</th>
                <th>Hours Worked</th>
              </tr>
            </thead>
            <tbody>
              {(() => {
                const logs = [];
                filtered.forEach((emp) => {
                  emp.days.forEach((d) => {
                    if (d.inTime || ["P", "H", "L", "A"].includes(d.status)) {
                      logs.push({ emp, day: d });
                    }
                  });
                });
                logs.sort((a, b) => b.day.date.localeCompare(a.day.date));
                if (logs.length === 0) {
                  return (
                    <tr>
                      <td colSpan="6" style={{ textAlign: "center", color: "#64748b" }}>
                        No check-in/check-out records yet. Use Check In on Dashboard.
                      </td>
                    </tr>
                  );
                }
                return logs.map(({ emp, day }) => (
                  <tr key={`${emp.id}-${day.date}`}>
                    <td style={{ fontWeight: 500 }}>
                      {emp.fullName} ({emp.empCode})
                    </td>
                    <td>{day.date}</td>
                    <td>
                      <span className={`att-cell ${day.status}`}>{day.status}</span>
                    </td>
                    <td>{day.inTime || "-"}</td>
                    <td>{day.outTime || "Active"}</td>
                    <td>{day.hoursWorked ? `${day.hoursWorked} hrs` : "-"}</td>
                  </tr>
                ));
              })()}
            </tbody>
          </table>
        </div>
      </div>

      {importPreview && (
        <div className="modal-backdrop">
          <div className="alert-dialog-box">
            <h3 className="card-title">Import Attendance CSV</h3>
            <p className="alert-dialog-message">
              File: <strong>{importPreview.fileName}</strong> ({importPreview.rows.length} rows ready to process).
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setImportPreview(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={importing}
                onClick={handleConfirmImport}
              >
                {importing ? "Importing..." : "Apply Records"}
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
        onClose={() => setDialog({ open: false, type: "error", title: "", message: "" })}
      />
    </div>
  );
}

export default AdminAttendancePage;
