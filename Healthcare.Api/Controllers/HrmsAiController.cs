using System.Text.Json;
using Healthcare.Application.Interfaces;
using Healthcare.Domain.Entities;
using Healthcare.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Healthcare.Api.Controllers
{
    [ApiController]
    [Route("api/hrms/ai")]
    [Authorize(Roles = "Admin")]
    public class HrmsAiController : ControllerBase
    {
        private readonly AppDbContext _db;
        private readonly IGeminiService _geminiService;
        private static readonly DateTime MinAttendanceDate = new DateTime(2026, 12, 15);

        public HrmsAiController(AppDbContext db, IGeminiService geminiService)
        {
            _db = db;
            _geminiService = geminiService;
        }

        [HttpPost("chat")]
        public async Task<IActionResult> Chat([FromBody] HrmsAiChatRequest request)
        {
            if (request == null || string.IsNullOrWhiteSpace(request.Message))
            {
                return BadRequest(new { message = "Please enter a message for the AI Assistant." });
            }

            var today = DateTime.Today;
            var monthStart = new DateTime(today.Year, today.Month, 1);
            var monthEnd = monthStart.AddMonths(1);
            string currentMonth = today.ToString("yyyy-MM");

            var employees = await _db.Employees.AsNoTracking().OrderBy(e => e.EmpCode).ToListAsync();
            var monthRecords = await _db.AttendanceRecords
                .AsNoTracking()
                .Where(a => a.Date >= monthStart && a.Date < monthEnd)
                .ToListAsync();
            var todayRecords = monthRecords.Where(a => a.Date == today).ToList();
            var leaves = await _db.LeaveRequests
                .AsNoTracking()
                .Include(l => l.Employee)
                .OrderByDescending(l => l.Id)
                .Take(15)
                .ToListAsync();
            var salaryConfig = await _db.SalaryConfigs.AsNoTracking().FirstOrDefaultAsync();
            var payrollRun = await _db.PayrollRuns.AsNoTracking().FirstOrDefaultAsync(p => p.Month == currentMonth);

            var empLines = employees.Select(e =>
            {
                var todayRec = todayRecords.FirstOrDefault(a => a.EmployeeId == e.Id);
                var empMonth = monthRecords.Where(a => a.EmployeeId == e.Id).ToList();
                int p = empMonth.Count(a => a.Status == "P");
                int a = empMonth.Count(a => a.Status == "A");
                int l = empMonth.Count(a => a.Status == "L");
                int h = empMonth.Count(a => a.Status == "H");
                int late = empMonth.Count(a => a.IsLate);
                string todayStatus = todayRec == null ? "Not Marked" : $"{todayRec.Status} (In: {todayRec.InTime ?? "-"}, Out: {todayRec.OutTime ?? "-"}, Late: {todayRec.IsLate})";
                return $"{e.EmpCode} | {e.FullName} | Dept: {e.Department} | Role: {e.Designation} | Shift: {e.Shift} | Gross: {e.MonthlyGross} | Today: {todayStatus} | Month(P={p}, A={a}, L={l}, H={h}, Late={late})";
            });

            var leaveLines = leaves.Select(l =>
                $"LeaveId={l.Id} | {l.Employee?.EmpCode} {l.Employee?.FullName} | {l.LeaveType} | {l.FromDate:yyyy-MM-dd} to {l.ToDate:yyyy-MM-dd} | Status: {l.Status} | Reason: {l.Reason}");

            string configSummary = salaryConfig == null
                ? "Default config"
                : $"Basic={salaryConfig.BasicPercent}%, HRA={salaryConfig.HraPercent}%, PF={salaryConfig.PfPercent}% (cap {salaryConfig.PfCap}), ESI={salaryConfig.EsiPercent}% (limit {salaryConfig.EsiLimit}), PT={salaryConfig.PtAmount}";

            string prompt =
                "You are an HRMS AI Assistant for a Healthcare Admin dashboard. " +
                $"Today's date is {today:yyyy-MM-dd}. Current payroll month is {currentMonth} (status: {payrollRun?.Status ?? "draft"}).\n\n" +
                "LIVE EMPLOYEES & ATTENDANCE DATA:\n" +
                (empLines.Any() ? string.Join("\n", empLines) : "No employees found.") + "\n\n" +
                "RECENT LEAVE REQUESTS:\n" +
                (leaveLines.Any() ? string.Join("\n", leaveLines) : "No leave requests found.") + "\n\n" +
                $"SALARY CONFIG: {configSummary}\n\n" +
                "INSTRUCTIONS:\n" +
                "Answer the user's question accurately using ONLY the live data above. " +
                "If the user wants to add a new employee, check the conversation history and current message: you MUST have Full Name, Department (Medical, Nursing, Pharmacy, Diagnostics, Front Desk), Designation/Role, Shift (Day/Night), and Monthly Gross Salary (>= 1000). " +
                "If ANY of these employee details are missing, set action to \"none\" and ask the user clearly in reply for the missing details (Name, Department, Designation/Role, Shift, Monthly Salary). Only set action to \"add_employee\" once all details are provided.\n" +
                "If the user wants another action (apply leave, approve/reject a leave, approve/reject ALL pending leaves, or mark attendance), set the appropriate action and fields. Otherwise set action to \"none\".\n" +
                "Return ONLY a valid raw JSON object (no markdown, no code fences) with these exact keys:\n" +
                "{\n" +
                "  \"reply\": \"Helpful, clear response to the user\",\n" +
                "  \"action\": \"none | apply_leave | approve_leave | reject_leave | approve_all_leaves | reject_all_leaves | mark_attendance | add_employee\",\n" +
                "  \"empCode\": \"\",\n" +
                "  \"leaveId\": 0,\n" +
                "  \"leaveType\": \"Sick | Casual | Earned | Unpaid\",\n" +
                "  \"fromDate\": \"YYYY-MM-DD\",\n" +
                "  \"toDate\": \"YYYY-MM-DD\",\n" +
                "  \"reason\": \"\",\n" +
                "  \"attendanceDate\": \"YYYY-MM-DD\",\n" +
                "  \"attendanceStatus\": \"P | A | H | L | WO | HO\",\n" +
                "  \"fullName\": \"\",\n" +
                "  \"department\": \"\",\n" +
                "  \"designation\": \"\",\n" +
                "  \"shift\": \"Day | Night\",\n" +
                "  \"monthlyGross\": 0\n" +
                "}\n\n" +
                (request.History != null && request.History.Count > 0
                    ? "RECENT CHAT HISTORY:\n" + string.Join("\n", request.History.TakeLast(8).Select(h => $"{h.Sender}: {h.Text}")) + "\n\n"
                    : "") +
                "USER MESSAGE: " + request.Message;

            var aiResult = await _geminiService.AskGeminiAsync(prompt);
            if (!aiResult.Success || string.IsNullOrWhiteSpace(aiResult.RawText))
            {
                return BadRequest(new { message = aiResult.ErrorMessage ?? "AI request failed." });
            }

            string cleaned = aiResult.RawText.Trim();
            if (cleaned.StartsWith("```json")) cleaned = cleaned.Substring(7);
            else if (cleaned.StartsWith("```")) cleaned = cleaned.Substring(3);
            if (cleaned.EndsWith("```")) cleaned = cleaned.Substring(0, cleaned.Length - 3);
            cleaned = cleaned.Trim();

            HrmsAiActionDto? parsed = null;
            try
            {
                parsed = JsonSerializer.Deserialize<HrmsAiActionDto>(cleaned, new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });
            }
            catch
            {
                return Ok(new { reply = aiResult.RawText, actionExecuted = "none", actionSuccess = true });
            }

            if (parsed == null)
            {
                return Ok(new { reply = aiResult.RawText, actionExecuted = "none", actionSuccess = true });
            }

            string action = (parsed.Action ?? "none").Trim().ToLowerInvariant();
            string finalReply = string.IsNullOrWhiteSpace(parsed.Reply) ? "Done." : parsed.Reply;
            bool actionSuccess = true;

            if (action == "apply_leave")
            {
                var emp = FindEmployee(employees, parsed.EmpCode, parsed.FullName);
                if (emp == null)
                {
                    actionSuccess = false;
                    finalReply += "\n\n(Could not find matching employee. Please mention EmpCode like A101 or F101.)";
                }
                else if (!DateTime.TryParse(parsed.FromDate, out var fromDate) || !DateTime.TryParse(parsed.ToDate, out var toDate))
                {
                    actionSuccess = false;
                    finalReply += "\n\n(Could not submit leave: please specify valid From and To dates.)";
                }
                else if (fromDate.Date < today)
                {
                    actionSuccess = false;
                    finalReply += "\n\n(Validation: Leave start date cannot be in the past.)";
                }
                else if (toDate.Date < fromDate.Date)
                {
                    actionSuccess = false;
                    finalReply += "\n\n(Validation: To date cannot be before From date.)";
                }
                else
                {
                    string leaveType = string.IsNullOrWhiteSpace(parsed.LeaveType) ? "Casual" : parsed.LeaveType.Trim();
                    string reason = string.IsNullOrWhiteSpace(parsed.Reason) ? "Requested via AI Assistant" : parsed.Reason.Trim();
                    var leave = new LeaveRequest
                    {
                        EmployeeId = emp.Id,
                        LeaveType = leaveType,
                        FromDate = fromDate.Date,
                        ToDate = toDate.Date,
                        Reason = reason,
                        Status = "Pending",
                        CreatedAt = DateTime.UtcNow
                    };
                    _db.LeaveRequests.Add(leave);
                    await _db.SaveChangesAsync();
                    finalReply += $"\n\nAction completed: Leave request #{leave.Id} submitted for {emp.EmpCode} ({emp.FullName}) from {fromDate:yyyy-MM-dd} to {toDate:yyyy-MM-dd}.";
                }
            }
            else if (action == "approve_leave" || action == "reject_leave")
            {
                var leave = await _db.LeaveRequests.Include(l => l.Employee).FirstOrDefaultAsync(l => l.Id == parsed.LeaveId);
                if (leave == null && (!string.IsNullOrWhiteSpace(parsed.EmpCode) || !string.IsNullOrWhiteSpace(parsed.FullName)))
                {
                    var emp = FindEmployee(employees, parsed.EmpCode, parsed.FullName);
                    if (emp != null)
                    {
                        leave = await _db.LeaveRequests.Include(l => l.Employee)
                            .Where(l => l.EmployeeId == emp.Id && l.Status == "Pending")
                            .OrderByDescending(l => l.Id)
                            .FirstOrDefaultAsync();
                    }
                }
                if (leave == null)
                {
                    actionSuccess = false;
                    finalReply += "\n\n(Could not find that pending Leave Request.)";
                }
                else
                {
                    leave.Status = action == "approve_leave" ? "Approved" : "Rejected";
                    if (leave.Status == "Approved")
                    {
                        await ApplyApprovedLeaveToAttendanceAsync(leave);
                    }
                    await _db.SaveChangesAsync();
                    finalReply += $"\n\nAction completed: Leave #{leave.Id} for {leave.Employee?.FullName} marked as {leave.Status}.";
                }
            }
            else if (action == "approve_all_leaves" || action == "reject_all_leaves")
            {
                var pendingLeaves = await _db.LeaveRequests
                    .Include(l => l.Employee)
                    .Where(l => l.Status == "Pending")
                    .ToListAsync();

                if (pendingLeaves.Count == 0)
                {
                    actionSuccess = false;
                    finalReply = "There are no pending leave requests right now.";
                }
                else
                {
                    bool approve = action == "approve_all_leaves";
                    foreach (var leave in pendingLeaves)
                    {
                        leave.Status = approve ? "Approved" : "Rejected";
                        if (approve)
                        {
                            await ApplyApprovedLeaveToAttendanceAsync(leave);
                        }
                    }
                    await _db.SaveChangesAsync();
                    finalReply += $"\n\nAction completed: {(approve ? "Approved" : "Rejected")} {pendingLeaves.Count} pending leave request(s).";
                }
            }
            else if (action == "mark_attendance")
            {
                var emp = FindEmployee(employees, parsed.EmpCode, parsed.FullName);
                DateTime attDate = DateTime.TryParse(parsed.AttendanceDate, out var d) ? d.Date : today;
                string status = string.IsNullOrWhiteSpace(parsed.AttendanceStatus) ? "P" : parsed.AttendanceStatus.Trim().ToUpperInvariant();

                if (emp == null)
                {
                    actionSuccess = false;
                    finalReply += "\n\n(Could not find matching employee. Please mention EmpCode like A101 or F101.)";
                }
                else if (attDate < MinAttendanceDate)
                {
                    actionSuccess = false;
                    finalReply += "\n\n(Validation: Attendance cannot be marked before 2026-12-15.)";
                }
                else if (status == "A" && attDate > today)
                {
                    actionSuccess = false;
                    finalReply += "\n\n(Validation: Future absent cannot be marked.)";
                }
                else
                {
                    var existing = await _db.AttendanceRecords.FirstOrDefaultAsync(a => a.EmployeeId == emp.Id && a.Date == attDate);
                    if (existing == null)
                    {
                        existing = new AttendanceRecord
                        {
                            EmployeeId = emp.Id,
                            Date = attDate,
                            Status = status,
                            InTime = status == "P" ? DateTime.Now.ToString("HH:mm") : null,
                            HoursWorked = status == "P" ? 8 : (status == "H" ? 4 : 0),
                            IsManualOverride = true
                        };
                        _db.AttendanceRecords.Add(existing);
                    }
                    else
                    {
                        existing.Status = status;
                        existing.IsManualOverride = true;
                    }
                    await _db.SaveChangesAsync();
                    finalReply += $"\n\nAction completed: Attendance for {emp.EmpCode} ({emp.FullName}) on {attDate:yyyy-MM-dd} marked as {status}.";
                }
            }
            else if (action == "add_employee")
            {
                if (string.IsNullOrWhiteSpace(parsed.FullName) || parsed.MonthlyGross <= 0)
                {
                    actionSuccess = false;
                    finalReply += "\n\n(Please provide Full Name and Monthly Gross salary greater than 0 to add an employee.)";
                }
                else
                {
                    int nextNum = 101 + employees.Count;
                    string empCode = string.IsNullOrWhiteSpace(parsed.EmpCode) ? $"E{nextNum}" : parsed.EmpCode.Trim().ToUpperInvariant();
                    while (employees.Any(e => e.EmpCode == empCode))
                    {
                        nextNum++;
                        empCode = $"E{nextNum}";
                    }
                    var newEmp = new Employee
                    {
                        EmpCode = empCode,
                        FullName = parsed.FullName.Trim(),
                        Department = string.IsNullOrWhiteSpace(parsed.Department) ? "Medical" : parsed.Department.Trim(),
                        Designation = string.IsNullOrWhiteSpace(parsed.Designation) ? "Staff" : parsed.Designation.Trim(),
                        Shift = parsed.Shift == "Night" ? "Night" : "Day",
                        MonthlyGross = parsed.MonthlyGross,
                        CreatedAt = DateTime.UtcNow
                    };
                    _db.Employees.Add(newEmp);
                    await _db.SaveChangesAsync();
                    finalReply += $"\n\nAction completed: Added employee {newEmp.EmpCode} - {newEmp.FullName} ({newEmp.Department}, Gross: ₹{newEmp.MonthlyGross:N0}).";
                }
            }

            return Ok(new
            {
                reply = finalReply,
                actionExecuted = action,
                actionSuccess
            });
        }

        private async Task ApplyApprovedLeaveToAttendanceAsync(LeaveRequest leave)
        {
            string attStatus = leave.LeaveType.Equals("Unpaid", StringComparison.OrdinalIgnoreCase) ? "A" : "L";
            for (var dt = leave.FromDate.Date; dt <= leave.ToDate.Date; dt = dt.AddDays(1))
            {
                if (dt < MinAttendanceDate || dt.DayOfWeek == DayOfWeek.Sunday) continue;
                var existing = await _db.AttendanceRecords.FirstOrDefaultAsync(a => a.EmployeeId == leave.EmployeeId && a.Date == dt);
                if (existing == null)
                {
                    _db.AttendanceRecords.Add(new AttendanceRecord
                    {
                        EmployeeId = leave.EmployeeId,
                        Date = dt,
                        Status = attStatus,
                        HoursWorked = 0,
                        IsManualOverride = true
                    });
                }
                else
                {
                    existing.Status = attStatus;
                    existing.InTime = null;
                    existing.OutTime = null;
                    existing.HoursWorked = 0;
                    existing.IsLate = false;
                    existing.IsManualOverride = true;
                }
            }
        }

        private static Employee? FindEmployee(List<Employee> employees, string? empCode, string? fullName)
        {
            if (!string.IsNullOrWhiteSpace(empCode))
            {
                var byCode = employees.FirstOrDefault(e => e.EmpCode.Equals(empCode.Trim(), StringComparison.OrdinalIgnoreCase));
                if (byCode != null) return byCode;
            }
            if (!string.IsNullOrWhiteSpace(fullName))
            {
                var byName = employees.FirstOrDefault(e => e.FullName.Contains(fullName.Trim(), StringComparison.OrdinalIgnoreCase));
                if (byName != null) return byName;
            }
            return null;
        }
    }

    public class HrmsAiChatRequest
    {
        public string Message { get; set; } = string.Empty;
        public List<HrmsAiHistoryItem>? History { get; set; }
    }

    public class HrmsAiHistoryItem
    {
        public string Sender { get; set; } = string.Empty;
        public string Text { get; set; } = string.Empty;
    }

    public class HrmsAiActionDto
    {
        public string? Reply { get; set; }
        public string? Action { get; set; }
        public string? EmpCode { get; set; }
        public int LeaveId { get; set; }
        public string? LeaveType { get; set; }
        public string? FromDate { get; set; }
        public string? ToDate { get; set; }
        public string? Reason { get; set; }
        public string? AttendanceDate { get; set; }
        public string? AttendanceStatus { get; set; }
        public string? FullName { get; set; }
        public string? Department { get; set; }
        public string? Designation { get; set; }
        public string? Shift { get; set; }
        public decimal MonthlyGross { get; set; }
    }
}
