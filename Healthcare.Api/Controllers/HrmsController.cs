using Healthcare.Application.DTOs;
using Healthcare.Domain.Entities;
using Healthcare.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Healthcare.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class HrmsController : ControllerBase
    {
        private readonly AppDbContext _db;
        private static readonly DateTime MinAttendanceDate = new DateTime(2026, 12, 15);

        public HrmsController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet("dashboard")]
        public async Task<IActionResult> GetDashboard([FromQuery] string payMonth = "2026-12")
        {
            var today = DateTime.Today;
            var employees = await _db.Employees.OrderBy(e => e.EmpCode).ToListAsync();
            var todayRecords = await _db.AttendanceRecords
                .Where(a => a.Date == today)
                .ToListAsync();

            int presentCount = todayRecords.Count(a => a.Status == "P" || a.Status == "H");
            int onLeaveCount = todayRecords.Count(a => a.Status == "L");
            int absentCount = todayRecords.Count(a => a.Status == "A");
            int lateCount = todayRecords.Count(a => a.IsLate);
            int pendingLeaves = await _db.LeaveRequests.CountAsync(l => l.Status == "Pending");

            var payrollRun = await _db.PayrollRuns.FirstOrDefaultAsync(p => p.Month == payMonth);
            string payrollStatus = payrollRun?.Status ?? "draft";

            var deptSummary = employees
                .GroupBy(e => e.Department)
                .Select(g =>
                {
                    var empIds = g.Select(x => x.Id).ToHashSet();
                    int present = todayRecords.Count(a => empIds.Contains(a.EmployeeId) && (a.Status == "P" || a.Status == "H"));
                    return new
                    {
                        department = g.Key,
                        present,
                        total = g.Count()
                    };
                })
                .ToList();

            var attentionList = (from a in todayRecords
                                 join e in employees on a.EmployeeId equals e.Id
                                 where a.Status == "A" || a.IsLate
                                 select new
                                 {
                                     e.Id,
                                     e.EmpCode,
                                     e.FullName,
                                     e.Department,
                                     e.Shift,
                                     a.Status,
                                     a.IsLate,
                                     a.InTime
                                 }).ToList();

            var selfEmp = employees.FirstOrDefault(e => e.EmpCode == "A101") ?? employees.FirstOrDefault();
            var selfRecord = selfEmp != null
                ? todayRecords.FirstOrDefault(a => a.EmployeeId == selfEmp.Id)
                : null;

            return Ok(new
            {
                todayDate = today.ToString("yyyy-MM-dd"),
                totalEmployees = employees.Count,
                presentCount,
                onLeaveCount,
                absentCount,
                lateCount,
                pendingLeaves,
                payrollMonth = payMonth,
                payrollStatus,
                deptSummary,
                attentionList,
                myAttendance = new
                {
                    employeeName = selfEmp?.FullName ?? "System Admin",
                    inTime = selfRecord?.InTime,
                    outTime = selfRecord?.OutTime,
                    status = selfRecord?.Status
                }
            });
        }

        [HttpGet("attendance")]
        public async Task<IActionResult> GetAttendance([FromQuery] string month = "2026-12")
        {
            if (!TryParseMonth(month, out int year, out int mon))
            {
                return BadRequest(new { message = "Invalid month format. Use YYYY-MM." });
            }

            var start = new DateTime(year, mon, 1);
            int daysInMonth = DateTime.DaysInMonth(year, mon);
            var end = start.AddDays(daysInMonth - 1);

            var employees = await _db.Employees.OrderBy(e => e.EmpCode).ToListAsync();
            var records = await _db.AttendanceRecords
                .Where(a => a.Date >= start && a.Date <= end)
                .ToListAsync();
            var config = await _db.SalaryConfigs.FirstOrDefaultAsync() ?? new SalaryConfig();
            var payrollRun = await _db.PayrollRuns.FirstOrDefaultAsync(p => p.Month == month);
            bool isLocked = payrollRun != null && payrollRun.Status != "draft";

            var result = employees.Select(e =>
            {
                var empRecords = records.Where(r => r.EmployeeId == e.Id).ToList();
                int p = empRecords.Count(r => r.Status == "P");
                int h = empRecords.Count(r => r.Status == "H");
                int l = empRecords.Count(r => r.Status == "L");
                int a = empRecords.Count(r => r.Status == "A");
                decimal lop = a + (h * 0.5m);
                decimal ot = Math.Round(empRecords
                    .Where(r => r.Status == "P")
                    .Sum(r => Math.Max(0, r.HoursWorked - config.OtAfterHours)), 1);

                var days = new List<object>();
                for (int d = 1; d <= daysInMonth; d++)
                {
                    var dt = new DateTime(year, mon, d);
                    var rec = empRecords.FirstOrDefault(r => r.Date == dt);
                    string cellStatus = rec?.Status ?? (dt < MinAttendanceDate ? "NONE" : dt.DayOfWeek == DayOfWeek.Sunday ? "WO" : "F");
                    days.Add(new
                    {
                        day = d,
                        date = dt.ToString("yyyy-MM-dd"),
                        dayOfWeek = (int)dt.DayOfWeek,
                        status = cellStatus,
                        inTime = rec?.InTime,
                        outTime = rec?.OutTime,
                        hoursWorked = rec?.HoursWorked ?? 0,
                        isLate = rec?.IsLate ?? false,
                        isManualOverride = rec?.IsManualOverride ?? false
                    });
                }

                return new
                {
                    e.Id,
                    e.EmpCode,
                    e.FullName,
                    e.Department,
                    e.Designation,
                    e.Shift,
                    present = p,
                    halfDay = h,
                    leave = l,
                    absent = a,
                    lop,
                    otHours = ot,
                    days
                };
            }).ToList();

            return Ok(new
            {
                month,
                daysInMonth,
                isLocked,
                employees = result
            });
        }

        [HttpPut("attendance/regularize")]
        public async Task<IActionResult> RegularizeAttendance([FromBody] RegularizeAttendanceRequest request)
        {
            var validStatuses = new[] { "P", "H", "L", "A" };
            if (!validStatuses.Contains(request.Status))
            {
                return BadRequest(new { message = "Status must be P, H, L, or A." });
            }

            var dt = request.Date.Date;
            if (dt < MinAttendanceDate)
            {
                return BadRequest(new { message = "Attendance data starts from 2026-12-15." });
            }
            if (dt > DateTime.Today)
            {
                return BadRequest(new { message = "Cannot mark or edit attendance for a future date." });
            }

            string month = dt.ToString("yyyy-MM");
            var payrollRun = await _db.PayrollRuns.FirstOrDefaultAsync(p => p.Month == month);
            if (payrollRun != null && payrollRun.Status != "draft")
            {
                return BadRequest(new { message = "Attendance is locked for this month. Unlock payroll to edit." });
            }

            var emp = await _db.Employees.FindAsync(request.EmployeeId);
            if (emp == null)
            {
                return NotFound(new { message = "Employee not found." });
            }

            var rec = await _db.AttendanceRecords
                .FirstOrDefaultAsync(a => a.EmployeeId == emp.Id && a.Date == dt);

            if (rec == null)
            {
                rec = new AttendanceRecord { EmployeeId = emp.Id, Date = dt };
                _db.AttendanceRecords.Add(rec);
            }

            rec.Status = request.Status;
            rec.IsManualOverride = true;
            rec.IsLate = false;
            if (request.Status == "P")
            {
                rec.InTime = emp.Shift == "Night" ? "20:00" : "09:00";
                rec.OutTime = emp.Shift == "Night" ? "05:00" : "18:00";
                rec.HoursWorked = 9;
            }
            else if (request.Status == "H")
            {
                rec.InTime = emp.Shift == "Night" ? "20:00" : "09:00";
                rec.OutTime = emp.Shift == "Night" ? "00:30" : "13:30";
                rec.HoursWorked = 4.5m;
            }
            else
            {
                rec.InTime = null;
                rec.OutTime = null;
                rec.HoursWorked = 0;
            }

            await _db.SaveChangesAsync();
            return Ok(new { message = "Attendance updated.", status = rec.Status });
        }

        [HttpPost("attendance/import")]
        public async Task<IActionResult> ImportAttendance([FromBody] List<ImportAttendanceRow> rows)
        {
            if (rows == null || rows.Count == 0)
            {
                return BadRequest(new { message = "No attendance rows provided." });
            }

            var employees = await _db.Employees.ToListAsync();
            var payrollRuns = await _db.PayrollRuns.ToListAsync();
            var validStatuses = new[] { "P", "H", "L", "A" };
            int applied = 0;
            var skipped = new List<object>();

            for (int i = 0; i < rows.Count; i++)
            {
                var row = rows[i];
                var emp = employees.FirstOrDefault(e => e.EmpCode.Equals(row.EmpCode.Trim(), StringComparison.OrdinalIgnoreCase));
                if (emp == null)
                {
                    skipped.Add(new { row = i + 1, row.EmpCode, row.Date, reason = "Unknown employee ID" });
                    continue;
                }

                if (!DateTime.TryParse(row.Date, out DateTime dt))
                {
                    skipped.Add(new { row = i + 1, row.EmpCode, row.Date, reason = "Invalid date" });
                    continue;
                }

                if (dt.Date < MinAttendanceDate)
                {
                    skipped.Add(new { row = i + 1, row.EmpCode, row.Date, reason = "Before 2026-12-15" });
                    continue;
                }

                if (dt.Date > DateTime.Today)
                {
                    skipped.Add(new { row = i + 1, row.EmpCode, row.Date, reason = "Future date not allowed" });
                    continue;
                }

                string st = row.Status.Trim().ToUpperInvariant();
                if (!validStatuses.Contains(st))
                {
                    skipped.Add(new { row = i + 1, row.EmpCode, row.Date, reason = "Status must be P, H, L, or A" });
                    continue;
                }

                string month = dt.ToString("yyyy-MM");
                var pr = payrollRuns.FirstOrDefault(p => p.Month == month);
                if (pr != null && pr.Status != "draft")
                {
                    skipped.Add(new { row = i + 1, row.EmpCode, row.Date, reason = "Month is locked for payroll" });
                    continue;
                }

                if (dt.DayOfWeek == DayOfWeek.Sunday)
                {
                    skipped.Add(new { row = i + 1, row.EmpCode, row.Date, reason = "Weekly off" });
                    continue;
                }

                var rec = await _db.AttendanceRecords
                    .FirstOrDefaultAsync(a => a.EmployeeId == emp.Id && a.Date == dt.Date);
                if (rec == null)
                {
                    rec = new AttendanceRecord { EmployeeId = emp.Id, Date = dt.Date };
                    _db.AttendanceRecords.Add(rec);
                }

                rec.Status = st;
                rec.IsManualOverride = true;
                rec.IsLate = false;
                rec.HoursWorked = st == "P" ? 9 : st == "H" ? 4.5m : 0;
                rec.InTime = (st == "P" || st == "H") ? (emp.Shift == "Night" ? "20:00" : "09:00") : null;
                rec.OutTime = st == "P" ? (emp.Shift == "Night" ? "05:00" : "18:00") : st == "H" ? "13:30" : null;
                applied++;
            }

            await _db.SaveChangesAsync();
            return Ok(new { applied, skippedCount = skipped.Count, skipped });
        }

        [HttpGet("leaves")]
        public async Task<IActionResult> GetLeaves()
        {
            var leaves = await _db.LeaveRequests
                .Include(l => l.Employee)
                .OrderByDescending(l => l.Id)
                .Select(l => new
                {
                    l.Id,
                    l.EmployeeId,
                    EmpCode = l.Employee != null ? l.Employee.EmpCode : "",
                    EmployeeName = l.Employee != null ? l.Employee.FullName : "",
                    Department = l.Employee != null ? l.Employee.Department : "",
                    l.LeaveType,
                    FromDate = l.FromDate.ToString("yyyy-MM-dd"),
                    ToDate = l.ToDate.ToString("yyyy-MM-dd"),
                    l.Reason,
                    l.Status
                })
                .ToListAsync();

            return Ok(leaves);
        }

        [HttpPost("leaves")]
        public async Task<IActionResult> CreateLeave([FromBody] CreateLeaveRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            if (request.FromDate.Date < DateTime.Today)
            {
                return BadRequest(new { message = "Leave cannot be requested for past dates." });
            }

            if (request.ToDate.Date < request.FromDate.Date)
            {
                return BadRequest(new { message = "To Date cannot be earlier than From Date." });
            }

            var emp = await _db.Employees.FindAsync(request.EmployeeId);
            if (emp == null)
            {
                return NotFound(new { message = "Selected employee does not exist." });
            }

            var leave = new LeaveRequest
            {
                EmployeeId = emp.Id,
                LeaveType = request.LeaveType.Trim(),
                FromDate = request.FromDate.Date,
                ToDate = request.ToDate.Date,
                Reason = request.Reason.Trim(),
                Status = "Pending",
                CreatedAt = DateTime.UtcNow
            };

            _db.LeaveRequests.Add(leave);
            await _db.SaveChangesAsync();

            return Ok(new { message = "Leave request submitted.", id = leave.Id });
        }

        [HttpPut("leaves/{id}/decision")]
        public async Task<IActionResult> DecideLeave(int id, [FromBody] LeaveDecisionRequest request)
        {
            var leave = await _db.LeaveRequests.Include(l => l.Employee).FirstOrDefaultAsync(l => l.Id == id);
            if (leave == null)
            {
                return NotFound(new { message = "Leave request not found." });
            }

            if (leave.Status == "Withdraw Pending")
            {
                if (request.Approve)
                {
                    leave.Status = "Withdrawn";
                    var today = DateTime.Today;
                    var leaveAtt = await _db.AttendanceRecords
                        .Where(a => a.EmployeeId == leave.EmployeeId
                                    && a.Date >= today
                                    && a.Date >= leave.FromDate.Date
                                    && a.Date <= leave.ToDate.Date
                                    && (a.Status == "L" || a.Status == "A")
                                    && a.InTime == null)
                        .ToListAsync();
                    if (leaveAtt.Count > 0)
                    {
                        _db.AttendanceRecords.RemoveRange(leaveAtt);
                    }
                    await _db.SaveChangesAsync();
                    return Ok(new { message = "Leave withdraw approved. Employee can now Check In." });
                }

                leave.Status = "Approved";
                await _db.SaveChangesAsync();
                return Ok(new { message = "Leave withdraw rejected. Leave remains approved." });
            }

            leave.Status = request.Approve ? "Approved" : "Rejected";

            if (request.Approve)
            {
                string targetStatus = leave.LeaveType.Equals("Unpaid", StringComparison.OrdinalIgnoreCase) ? "A" : "L";
                for (var dt = leave.FromDate.Date; dt <= leave.ToDate.Date; dt = dt.AddDays(1))
                {
                    if (dt.DayOfWeek == DayOfWeek.Sunday) continue;

                    var rec = await _db.AttendanceRecords
                        .FirstOrDefaultAsync(a => a.EmployeeId == leave.EmployeeId && a.Date == dt);
                    if (rec == null)
                    {
                        rec = new AttendanceRecord { EmployeeId = leave.EmployeeId, Date = dt };
                        _db.AttendanceRecords.Add(rec);
                    }

                    rec.Status = targetStatus;
                    rec.InTime = null;
                    rec.OutTime = null;
                    rec.HoursWorked = 0;
                    rec.IsLate = false;
                    rec.IsManualOverride = true;
                }
            }

            await _db.SaveChangesAsync();
            return Ok(new { message = $"Leave {leave.Status.ToLower()}." });
        }

        [HttpGet("employees")]
        public async Task<IActionResult> GetEmployees()
        {
            var list = await _db.Employees.OrderBy(e => e.EmpCode).ToListAsync();
            return Ok(list);
        }

        [HttpPost("employees")]
        public async Task<IActionResult> CreateEmployee([FromBody] EmployeeRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            int maxId = await _db.Employees.MaxAsync(e => (int?)e.Id) ?? 0;
            string empCode = $"H{101 + maxId}";

            var emp = new Employee
            {
                EmpCode = empCode,
                FullName = request.FullName.Trim(),
                Department = request.Department.Trim(),
                Designation = request.Designation.Trim(),
                Shift = request.Shift.Trim(),
                MonthlyGross = request.MonthlyGross,
                CreatedAt = DateTime.UtcNow
            };

            _db.Employees.Add(emp);
            await _db.SaveChangesAsync();
            return Ok(emp);
        }

        [HttpPut("employees/{id}")]
        public async Task<IActionResult> UpdateEmployee(int id, [FromBody] EmployeeRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var emp = await _db.Employees.FindAsync(id);
            if (emp == null)
            {
                return NotFound(new { message = "Employee not found." });
            }

            if (emp.EmpCode == "A101")
            {
                if (!string.Equals(request.Department.Trim(), emp.Department, StringComparison.OrdinalIgnoreCase) ||
                    !string.Equals(request.Designation.Trim(), emp.Designation, StringComparison.OrdinalIgnoreCase))
                {
                    return BadRequest(new { message = "Admin role and department cannot be edited. Only name, shift, and salary can be updated." });
                }
            }

            emp.FullName = request.FullName.Trim();
            emp.Department = request.Department.Trim();
            emp.Designation = request.Designation.Trim();
            emp.Shift = request.Shift.Trim();
            emp.MonthlyGross = request.MonthlyGross;

            await _db.SaveChangesAsync();
            return Ok(emp);
        }

        [HttpGet("salary-setup")]
        public async Task<IActionResult> GetSalarySetup()
        {
            var config = await _db.SalaryConfigs.FirstOrDefaultAsync() ?? new SalaryConfig();
            var components = await _db.SalaryComponents.OrderBy(c => c.Id).ToListAsync();
            return Ok(new { config, components });
        }

        [HttpPut("salary-setup")]
        public async Task<IActionResult> UpdateSalarySetup([FromBody] SalaryConfigRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var config = await _db.SalaryConfigs.FirstOrDefaultAsync();
            if (config == null)
            {
                config = new SalaryConfig();
                _db.SalaryConfigs.Add(config);
            }

            config.BasicPercent = request.BasicPercent;
            config.HraPercent = request.HraPercent;
            config.OtAfterHours = request.OtAfterHours;
            config.OtMultiplier = request.OtMultiplier;
            config.NightAllowance = request.NightAllowance;
            config.PfEnabled = request.PfEnabled;
            config.PfPercent = request.PfPercent;
            config.PfCap = request.PfCap;
            config.EsiEnabled = request.EsiEnabled;
            config.EsiPercent = request.EsiPercent;
            config.EsiLimit = request.EsiLimit;
            config.PtEnabled = request.PtEnabled;
            config.PtAmount = request.PtAmount;
            config.PtMinEarnings = request.PtMinEarnings;
            config.TdsEnabled = request.TdsEnabled;
            config.StandardDeduction = request.StandardDeduction;
            config.CessPercent = request.CessPercent;

            await _db.SaveChangesAsync();
            return Ok(config);
        }

        [HttpPost("salary-setup/reset")]
        public async Task<IActionResult> ResetSalarySetup()
        {
            var config = await _db.SalaryConfigs.FirstOrDefaultAsync();
            if (config != null)
            {
                var defaults = new SalaryConfig();
                config.BasicPercent = defaults.BasicPercent;
                config.HraPercent = defaults.HraPercent;
                config.OtAfterHours = defaults.OtAfterHours;
                config.OtMultiplier = defaults.OtMultiplier;
                config.NightAllowance = defaults.NightAllowance;
                config.PfEnabled = defaults.PfEnabled;
                config.PfPercent = defaults.PfPercent;
                config.PfCap = defaults.PfCap;
                config.EsiEnabled = defaults.EsiEnabled;
                config.EsiPercent = defaults.EsiPercent;
                config.EsiLimit = defaults.EsiLimit;
                config.PtEnabled = defaults.PtEnabled;
                config.PtAmount = defaults.PtAmount;
                config.PtMinEarnings = defaults.PtMinEarnings;
                config.TdsEnabled = defaults.TdsEnabled;
                config.StandardDeduction = defaults.StandardDeduction;
                config.CessPercent = defaults.CessPercent;
                await _db.SaveChangesAsync();
            }

            return Ok(config ?? new SalaryConfig());
        }

        [HttpPost("salary-components")]
        public async Task<IActionResult> AddSalaryComponent([FromBody] SalaryComponentRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var comp = new SalaryComponent
            {
                Name = request.Name.Trim(),
                Type = request.Type == "D" ? "D" : "E",
                Mode = request.Mode == "pct" ? "pct" : "fix",
                Value = request.Value
            };

            _db.SalaryComponents.Add(comp);
            await _db.SaveChangesAsync();
            return Ok(comp);
        }

        [HttpDelete("salary-components/{id}")]
        public async Task<IActionResult> DeleteSalaryComponent(int id)
        {
            var comp = await _db.SalaryComponents.FindAsync(id);
            if (comp == null)
            {
                return NotFound();
            }

            _db.SalaryComponents.Remove(comp);
            await _db.SaveChangesAsync();
            return Ok();
        }

        [HttpGet("payroll")]
        public async Task<IActionResult> GetPayroll([FromQuery] string month = "2026-11")
        {
            if (!TryParseMonth(month, out int year, out int mon))
            {
                return BadRequest(new { message = "Invalid month format. Use YYYY-MM." });
            }

            int daysInMonth = DateTime.DaysInMonth(year, mon);
            var start = new DateTime(year, mon, 1);
            var end = start.AddDays(daysInMonth - 1);

            var employees = await _db.Employees.OrderBy(e => e.EmpCode).ToListAsync();
            var records = await _db.AttendanceRecords.Where(a => a.Date >= start && a.Date <= end).ToListAsync();
            var config = await _db.SalaryConfigs.FirstOrDefaultAsync() ?? new SalaryConfig();
            var components = await _db.SalaryComponents.ToListAsync();
            var payrollRun = await _db.PayrollRuns.FirstOrDefaultAsync(p => p.Month == month);
            string status = payrollRun?.Status ?? "draft";

            var rows = employees.Select(e =>
            {
                var empRecords = records.Where(r => r.EmployeeId == e.Id).ToList();
                int absent = empRecords.Count(r => r.Status == "A");
                int half = empRecords.Count(r => r.Status == "H");
                int lateCount = empRecords.Count(r => r.IsLate);
                decimal lop = absent + (half * 0.5m);
                decimal paidDays = Math.Max(0, daysInMonth - lop);
                decimal otHours = Math.Round(empRecords.Where(r => r.Status == "P")
                    .Sum(r => Math.Max(0, r.HoursWorked - config.OtAfterHours)), 1);
                int nights = e.Shift == "Night" ? empRecords.Count(r => r.Status == "P") : 0;

                decimal factor = daysInMonth > 0 ? paidDays / daysInMonth : 1;
                decimal specialPct = 100 - config.BasicPercent - config.HraPercent;

                decimal basic = e.MonthlyGross * config.BasicPercent / 100m * factor;
                decimal hra = e.MonthlyGross * config.HraPercent / 100m * factor;
                decimal special = e.MonthlyGross * specialPct / 100m * factor;
                decimal otPay = otHours * (e.MonthlyGross / daysInMonth / 8m) * config.OtMultiplier;
                decimal nightPay = nights * config.NightAllowance;

                var customEarn = components.Where(c => c.Type == "E").Select(c => new
                {
                    c.Name,
                    Amount = Math.Round(c.Mode == "pct" ? e.MonthlyGross * c.Value / 100m * factor : c.Value, 2)
                }).ToList();

                var customDed = components.Where(c => c.Type == "D").Select(c => new
                {
                    c.Name,
                    Amount = Math.Round(c.Mode == "pct" ? e.MonthlyGross * c.Value / 100m * factor : c.Value, 2)
                }).ToList();

                decimal earn = basic + hra + special + otPay + nightPay + customEarn.Sum(x => x.Amount);
                decimal pf = config.PfEnabled ? Math.Min(basic * config.PfPercent / 100m, config.PfCap) : 0;
                decimal esi = (config.EsiEnabled && e.MonthlyGross <= config.EsiLimit) ? earn * config.EsiPercent / 100m : 0;
                decimal pt = (config.PtEnabled && earn > config.PtMinEarnings) ? config.PtAmount : 0;
                decimal tds = config.TdsEnabled
                    ? Math.Max(0, CalculateAnnualTax(Math.Max(0, (earn - pf - pt) * 12m - config.StandardDeduction), config.CessPercent) / 12m)
                    : 0;

                decimal ded = pf + esi + pt + tds + customDed.Sum(x => x.Amount);
                decimal net = earn - ded;
                decimal lopAmt = e.MonthlyGross - (basic + hra + special);
                string flag = lop >= 3 ? "High LOP" : lateCount >= 4 ? "Frequent late" : "";

                return new
                {
                    employeeId = e.Id,
                    e.EmpCode,
                    e.FullName,
                    e.Department,
                    e.Designation,
                    daysInMonth,
                    paidDays,
                    lop,
                    otHours,
                    nights,
                    basic = Math.Round(basic, 2),
                    hra = Math.Round(hra, 2),
                    special = Math.Round(special, 2),
                    otPay = Math.Round(otPay, 2),
                    nightPay = Math.Round(nightPay, 2),
                    customEarnings = customEarn,
                    customDeductions = customDed,
                    earnings = Math.Round(earn, 2),
                    pf = Math.Round(pf, 2),
                    esi = Math.Round(esi, 2),
                    pt = Math.Round(pt, 2),
                    tds = Math.Round(tds, 2),
                    deductions = Math.Round(ded, 2),
                    netPay = Math.Round(net, 2),
                    lopAmount = Math.Round(lopAmt, 2),
                    flag
                };
            }).ToList();

            return Ok(new
            {
                month,
                status,
                totalGross = Math.Round(rows.Sum(r => r.earnings), 2),
                totalDeductions = Math.Round(rows.Sum(r => r.deductions), 2),
                totalPf = Math.Round(rows.Sum(r => r.pf), 2),
                totalTds = Math.Round(rows.Sum(r => r.tds), 2),
                totalNet = Math.Round(rows.Sum(r => r.netPay), 2),
                totalLopAmount = Math.Round(rows.Sum(r => r.lopAmount), 2),
                totalLopDays = rows.Sum(r => r.lop),
                rows
            });
        }

        [HttpPut("payroll/status")]
        public async Task<IActionResult> UpdatePayrollStatus([FromBody] PayrollStatusRequest request)
        {
            var valid = new[] { "draft", "locked", "approved", "paid" };
            if (!valid.Contains(request.Status))
            {
                return BadRequest(new { message = "Invalid payroll status." });
            }

            if (string.Compare(request.Month, "2026-12", StringComparison.Ordinal) >= 0 && request.Status != "draft")
            {
                return BadRequest(new { message = "Cannot lock payroll before the month ends." });
            }

            var run = await _db.PayrollRuns.FirstOrDefaultAsync(p => p.Month == request.Month);
            if (run == null)
            {
                run = new PayrollRun { Month = request.Month, Status = request.Status };
                _db.PayrollRuns.Add(run);
            }
            else
            {
                run.Status = request.Status;
                run.UpdatedAt = DateTime.UtcNow;
            }

            await _db.SaveChangesAsync();
            return Ok(new { month = run.Month, status = run.Status });
        }

        private static bool TryParseMonth(string month, out int year, out int mon)
        {
            year = 0;
            mon = 0;
            var parts = month.Split('-');
            if (parts.Length != 2) return false;
            return int.TryParse(parts[0], out year) && int.TryParse(parts[1], out mon) && mon >= 1 && mon <= 12;
        }

        private static decimal CalculateAnnualTax(decimal taxableIncome, decimal cessPercent)
        {
            var slabs = new (decimal Limit, decimal Rate)[]
            {
                (300000m, 0m),
                (700000m, 0.05m),
                (1000000m, 0.10m),
                (1200000m, 0.15m),
                (1500000m, 0.20m),
                (decimal.MaxValue, 0.30m)
            };

            decimal tax = 0m;
            decimal prev = 0m;
            foreach (var (limit, rate) in slabs)
            {
                if (taxableIncome > prev)
                {
                    tax += (Math.Min(taxableIncome, limit) - prev) * rate;
                }
                prev = limit;
            }

            return tax * (1m + cessPercent / 100m);
        }
    }
}
