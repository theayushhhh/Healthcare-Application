import { useEffect, useState } from "react";
import { Download, Lock, ChevronDown } from "lucide-react";
import AlertDialog from "../components/AlertDialog";
import {
  getHrmsAttendance,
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
  const todayStr = new Date().toISOString().split("T")[0];
  const [pdfFromDate, setPdfFromDate] = useState(MIN_ATTENDANCE_DATE);
  const [pdfToDate, setPdfToDate] = useState(todayStr);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exportOpen, setExportOpen] = useState(false);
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

  function handleExport(format) {
    setExportOpen(false);
    if (!data || !data.employees) return;

    if (!pdfFromDate || !pdfToDate) {
      setDialog({
        open: true,
        type: "error",
        title: "Invalid Date Range",
        message: "Please select both From Date and To Date.",
      });
      return;
    }

    if (pdfFromDate > todayStr || pdfToDate > todayStr) {
      setDialog({
        open: true,
        type: "error",
        title: "Future Date Not Allowed",
        message: `You cannot export future attendance. Maximum allowed date is ${todayStr}.`,
      });
      return;
    }

    if (pdfToDate < pdfFromDate) {
      setDialog({
        open: true,
        type: "error",
        title: "Invalid Date Range",
        message: "To Date cannot be earlier than From Date.",
      });
      return;
    }

    const statusLabels = {
      P: "Present",
      A: "Absent",
      H: "Half Day",
      L: "Paid Leave",
      WO: "Weekly Off",
      HO: "Holiday",
    };

    const exportRows = [];
    data.employees.forEach((emp) => {
      emp.days.forEach((d) => {
        if (
          d.date >= pdfFromDate &&
          d.date <= pdfToDate &&
          d.date <= todayStr &&
          d.status !== "F" &&
          d.status !== "NONE"
        ) {
          exportRows.push({
            empCode: emp.empCode,
            fullName: emp.fullName,
            department: emp.department,
            shift: emp.shift,
            date: d.date,
            status: d.status,
            statusText: statusLabels[d.status] || d.status,
            inTime: d.inTime || "-",
            outTime: d.outTime || "-",
            hoursWorked: d.hoursWorked != null ? d.hoursWorked : 0,
          });
        }
      });
    });

    if (format === "csv") {
      const csvLines = [
        "Emp ID,Employee Name,Department,Shift,Date,Status,Check In Time,Check Out Time,Hours Worked",
      ];
      exportRows.forEach((r) => {
        csvLines.push(
          `${r.empCode},"${r.fullName}","${r.department}",${r.shift},${r.date},${r.statusText},${r.inTime},${r.outTime},${r.hoursWorked}`
        );
      });
      const blob = new Blob([csvLines.join("\n")], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `attendance-${pdfFromDate}-to-${pdfToDate}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      return;
    }

    if (format === "excel") {
      const tableRows = exportRows
        .map(
          (r) => `
          <tr>
            <td>${r.empCode}</td>
            <td>${r.fullName}</td>
            <td>${r.department}</td>
            <td>${r.shift}</td>
            <td>${r.date}</td>
            <td>${r.statusText}</td>
            <td>${r.inTime}</td>
            <td>${r.outTime}</td>
            <td>${r.hoursWorked}</td>
          </tr>`
        )
        .join("");

      const xlsHtml = `
        <html>
        <head><meta charset="utf-8" /></head>
        <body>
          <table border="1">
            <thead>
              <tr>
                <th>Emp ID</th>
                <th>Employee Name</th>
                <th>Department</th>
                <th>Shift</th>
                <th>Date</th>
                <th>Status</th>
                <th>Check In Time</th>
                <th>Check Out Time</th>
                <th>Hours Worked</th>
              </tr>
            </thead>
            <tbody>${tableRows}</tbody>
          </table>
        </body>
        </html>`;

      const blob = new Blob([xlsHtml], { type: "application/vnd.ms-excel" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `attendance-${pdfFromDate}-to-${pdfToDate}.xls`;
      link.click();
      URL.revokeObjectURL(url);
      return;
    }

    const summaryRows = data.employees
      .map((emp) => {
        const rangeDays = emp.days.filter(
          (d) =>
            d.date >= pdfFromDate &&
            d.date <= pdfToDate &&
            d.date <= todayStr &&
            d.status !== "F" &&
            d.status !== "NONE"
        );
        const present = rangeDays.filter((d) => d.status === "P").length;
        const leave = rangeDays.filter((d) => d.status === "L").length;
        const absent = rangeDays.filter((d) => d.status === "A").length;
        const half = rangeDays.filter((d) => d.status === "H").length;
        const lop = absent + half * 0.5;
        return `
        <tr>
          <td><strong>${emp.empCode}</strong></td>
          <td>${emp.fullName}</td>
          <td>${emp.department}</td>
          <td>${emp.shift}</td>
          <td style="text-align:center;color:#0f766e;font-weight:600">${present}</td>
          <td style="text-align:center">${leave}</td>
          <td style="text-align:center;color:#b91c1c;font-weight:600">${absent}</td>
          <td style="text-align:center">${lop}</td>
        </tr>`;
      })
      .join("");

    const detailRows = exportRows.map((r) => {
      const badgeColor =
        r.status === "P"
          ? "#ccfbf1;color:#0f766e"
          : r.status === "A"
          ? "#fee2e2;color:#b91c1c"
          : r.status === "L"
          ? "#dbeafe;color:#1d4ed8"
          : "#f1f5f9;color:#475569";

      return `
        <tr>
          <td>${r.empCode}</td>
          <td>${r.fullName}</td>
          <td>${r.date}</td>
          <td><span style="padding:2px 8px;border-radius:999px;font-size:11px;font-weight:600;background:${badgeColor}">${r.statusText}</span></td>
          <td>${r.inTime}</td>
          <td>${r.outTime}</td>
          <td>${r.hoursWorked} hrs</td>
        </tr>`;
    });

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Attendance Report - ${pdfFromDate} to ${pdfToDate}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #0f172a; margin: 28px; }
          .header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #0d9488; padding-bottom: 12px; margin-bottom: 20px; }
          .header h1 { margin: 0; font-size: 20px; color: #0d9488; }
          .header p { margin: 4px 0 0; font-size: 12px; color: #475569; }
          h2 { font-size: 15px; margin: 20px 0 8px; color: #0f172a; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 18px; }
          th, td { border: 1px solid #cbd5e1; padding: 7px 10px; text-align: left; }
          th { background-color: #f1f5f9; font-weight: 600; color: #334155; }
          @media print { body { margin: 14px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1>MedCare HMS — Staff Attendance Report</h1>
            <p>Period: <strong>${pdfFromDate}</strong> to <strong>${pdfToDate}</strong> · Generated: ${new Date().toLocaleDateString("en-IN")}</p>
          </div>
          <p>Total Staff: <strong>${data.employees.length}</strong></p>
        </div>

        <h2>Attendance Summary (${pdfFromDate} to ${pdfToDate})</h2>
        <table>
          <thead>
            <tr>
              <th>Emp ID</th>
              <th>Employee Name</th>
              <th>Department</th>
              <th>Shift</th>
              <th style="text-align:center">Present</th>
              <th style="text-align:center">Leave</th>
              <th style="text-align:center">Absent</th>
              <th style="text-align:center">LOP</th>
            </tr>
          </thead>
          <tbody>${summaryRows}</tbody>
        </table>

        <h2>Daily Attendance &amp; Check-In / Check-Out Log</h2>
        <table>
          <thead>
            <tr>
              <th>Emp ID</th>
              <th>Employee Name</th>
              <th>Date</th>
              <th>Status</th>
              <th>Check In</th>
              <th>Check Out</th>
              <th>Hours Worked</th>
            </tr>
          </thead>
          <tbody>${detailRows.length > 0 ? detailRows.join("") : '<tr><td colspan="7" style="text-align:center;color:#64748b">No attendance records in selected date range.</td></tr>'}</tbody>
        </table>
      </body>
      </html>
    `;

    const win = window.open("", "_blank", "width=960,height=720");
    if (!win) return;
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => {
      win.print();
    }, 250);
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

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            <input
              type="date"
              className="form-input"
              style={{ width: "145px" }}
              min={MIN_ATTENDANCE_DATE}
              max={todayStr}
              value={pdfFromDate}
              onChange={(e) => setPdfFromDate(e.target.value)}
              title="PDF From Date"
            />
            <span style={{ fontSize: "12px", color: "#64748b" }}>to</span>
            <input
              type="date"
              className="form-input"
              style={{ width: "145px" }}
              min={pdfFromDate || MIN_ATTENDANCE_DATE}
              max={todayStr}
              value={pdfToDate}
              onChange={(e) => setPdfToDate(e.target.value)}
              title="PDF To Date"
            />
            <div style={{ position: "relative" }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setExportOpen(!exportOpen)}
              >
                <Download size={15} />
                <span>Export</span>
                <ChevronDown size={14} />
              </button>

              {exportOpen && (
                <div className="export-dropdown">
                  <button type="button" onClick={() => handleExport("pdf")}>
                    PDF (.pdf)
                  </button>
                  <button type="button" onClick={() => handleExport("excel")}>
                    Excel (.xls)
                  </button>
                  <button type="button" onClick={() => handleExport("csv")}>
                    CSV (.csv)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="att-legend">
          <div className="att-legend-items">
            <span className="att-legend-item"><span className="att-cell P">P</span> Present</span>
            <span className="att-legend-item"><span className="att-cell H">H</span> Half Day</span>
            <span className="att-legend-item"><span className="att-cell L">L</span> Paid Leave</span>
            <span className="att-legend-item"><span className="att-cell A">A</span> Absent (LOP)</span>
            <span className="att-legend-item"><span className="att-cell WO">WO</span> Weekly Off</span>
            <span className="att-legend-item"><span className="att-cell HO">HO</span> Holiday</span>
          </div>
          <span className="att-legend-tip">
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
