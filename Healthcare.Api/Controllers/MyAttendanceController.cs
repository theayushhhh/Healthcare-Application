using System.Security.Claims;
using Healthcare.Application.DTOs;
using Healthcare.Domain.Entities;
using Healthcare.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Healthcare.Api.Controllers
{
    [ApiController]
    [Route("api/hrms")]
    [Authorize(Roles = "Admin,Front Desk")]
    public class MyAttendanceController : ControllerBase
    {
        private readonly AppDbContext _db;

        public MyAttendanceController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet("my-attendance")]
        public async Task<IActionResult> GetMyAttendance()
        {
            string? role = User.FindFirstValue(ClaimTypes.Role);
            string empCode = role == "Front Desk" ? "F101" : "A101";

            var emp = await _db.Employees.FirstOrDefaultAsync(e => e.EmpCode == empCode)
                      ?? await _db.Employees.OrderBy(e => e.Id).FirstOrDefaultAsync();
            if (emp == null)
            {
                return NotFound(new { message = "Employee profile not found." });
            }

            var today = DateTime.Today;
            bool onApprovedLeave = await _db.LeaveRequests.AnyAsync(l =>
                l.EmployeeId == emp.Id &&
                (l.Status == "Approved" || l.Status == "Withdraw Pending") &&
                l.FromDate.Date <= today &&
                l.ToDate.Date >= today);

            var rec = await _db.AttendanceRecords
                .FirstOrDefaultAsync(a => a.EmployeeId == emp.Id && a.Date == today);

            return Ok(new
            {
                employeeCode = emp.EmpCode,
                employeeName = emp.FullName,
                department = emp.Department,
                todayDate = today.ToString("yyyy-MM-dd"),
                inTime = rec?.InTime,
                outTime = rec?.OutTime,
                hoursWorked = rec?.HoursWorked ?? 0,
                status = rec?.Status,
                onApprovedLeave
            });
        }

        [HttpPost("punch")]
        public async Task<IActionResult> Punch([FromBody] PunchRequest request)
        {
            string? role = User.FindFirstValue(ClaimTypes.Role);
            string empCode = role == "Front Desk" ? "F101" : "A101";

            var emp = await _db.Employees.FirstOrDefaultAsync(e => e.EmpCode == empCode)
                      ?? await _db.Employees.OrderBy(e => e.Id).FirstOrDefaultAsync();
            if (emp == null)
            {
                return NotFound(new { message = "No employee record found." });
            }

            var today = DateTime.Today;
            bool onApprovedLeave = await _db.LeaveRequests.AnyAsync(l =>
                l.EmployeeId == emp.Id &&
                (l.Status == "Approved" || l.Status == "Withdraw Pending") &&
                l.FromDate.Date <= today &&
                l.ToDate.Date >= today);

            if (onApprovedLeave)
            {
                return BadRequest(new { message = "You are on approved leave today, so Check In is disabled until your leave ends." });
            }

            var rec = await _db.AttendanceRecords
                .FirstOrDefaultAsync(a => a.EmployeeId == emp.Id && a.Date == today);

            string nowTime = DateTime.Now.ToString("HH:mm");

            if (rec == null || request.Action == "in")
            {
                if (rec == null)
                {
                    rec = new AttendanceRecord
                    {
                        EmployeeId = emp.Id,
                        Date = today
                    };
                    _db.AttendanceRecords.Add(rec);
                }
                rec.Status = "P";
                rec.InTime = nowTime;
                rec.OutTime = null;
                rec.HoursWorked = 0;
                rec.IsLate = DateTime.Now.TimeOfDay > new TimeSpan(9, 30, 0);
                rec.IsManualOverride = true;
            }
            else
            {
                rec.OutTime = nowTime;
                if (TimeSpan.TryParse(rec.InTime, out var inTs) && TimeSpan.TryParse(nowTime, out var outTs))
                {
                    decimal hrs = (decimal)(outTs - inTs).TotalHours;
                    rec.HoursWorked = hrs > 0 ? Math.Round(hrs, 2) : 0;
                }
                rec.IsManualOverride = true;
            }

            await _db.SaveChangesAsync();
            return Ok(new
            {
                employeeName = emp.FullName,
                inTime = rec.InTime,
                outTime = rec.OutTime,
                hoursWorked = rec.HoursWorked,
                status = rec.Status
            });
        }

        [HttpGet("my-leaves")]
        public async Task<IActionResult> GetMyLeaves()
        {
            string? role = User.FindFirstValue(ClaimTypes.Role);
            string empCode = role == "Front Desk" ? "F101" : "A101";

            var emp = await _db.Employees.AsNoTracking().FirstOrDefaultAsync(e => e.EmpCode == empCode)
                      ?? await _db.Employees.AsNoTracking().OrderBy(e => e.Id).FirstOrDefaultAsync();
            if (emp == null)
            {
                return NotFound(new { message = "Employee profile not found." });
            }

            var rawLeaves = await _db.LeaveRequests
                .AsNoTracking()
                .Where(l => l.EmployeeId == emp.Id)
                .OrderByDescending(l => l.Id)
                .ToListAsync();

            var leaves = rawLeaves.Select(l => new
            {
                l.Id,
                employeeName = emp.FullName,
                empCode = emp.EmpCode,
                l.LeaveType,
                fromDate = l.FromDate.ToString("yyyy-MM-dd"),
                toDate = l.ToDate.ToString("yyyy-MM-dd"),
                l.Reason,
                l.Status
            });

            return Ok(leaves);
        }

        [HttpPost("my-leaves")]
        public async Task<IActionResult> CreateMyLeave([FromBody] MyLeaveRequestDto request)
        {
            string? role = User.FindFirstValue(ClaimTypes.Role);
            string empCode = role == "Front Desk" ? "F101" : "A101";

            var emp = await _db.Employees.FirstOrDefaultAsync(e => e.EmpCode == empCode)
                      ?? await _db.Employees.OrderBy(e => e.Id).FirstOrDefaultAsync();
            if (emp == null)
            {
                return NotFound(new { message = "Employee profile not found." });
            }

            if (request == null || !DateTime.TryParse(request.FromDate, out var fromDate) || !DateTime.TryParse(request.ToDate, out var toDate))
            {
                return BadRequest(new { message = "Valid From and To dates are required." });
            }

            if (fromDate.Date < DateTime.Today)
            {
                return BadRequest(new { message = "Leave cannot be requested for past dates." });
            }

            if (toDate.Date < fromDate.Date)
            {
                return BadRequest(new { message = "To date cannot be before From date." });
            }

            if (string.IsNullOrWhiteSpace(request.Reason) || request.Reason.Trim().Length < 3)
            {
                return BadRequest(new { message = "Reason must be at least 3 characters." });
            }

            var leave = new LeaveRequest
            {
                EmployeeId = emp.Id,
                LeaveType = string.IsNullOrWhiteSpace(request.LeaveType) ? "Casual" : request.LeaveType.Trim(),
                FromDate = fromDate.Date,
                ToDate = toDate.Date,
                Reason = request.Reason.Trim(),
                Status = "Pending",
                CreatedAt = DateTime.UtcNow
            };

            _db.LeaveRequests.Add(leave);
            await _db.SaveChangesAsync();

            return Ok(new
            {
                leave.Id,
                message = "Leave request submitted to Admin for approval."
            });
        }

        [HttpPost("my-leaves/{id}/withdraw")]
        public async Task<IActionResult> WithdrawMyLeave(int id)
        {
            string? role = User.FindFirstValue(ClaimTypes.Role);
            string empCode = role == "Front Desk" ? "F101" : "A101";

            var emp = await _db.Employees.FirstOrDefaultAsync(e => e.EmpCode == empCode)
                      ?? await _db.Employees.OrderBy(e => e.Id).FirstOrDefaultAsync();
            if (emp == null)
            {
                return NotFound(new { message = "Employee profile not found." });
            }

            var leave = await _db.LeaveRequests.FirstOrDefaultAsync(l => l.Id == id && l.EmployeeId == emp.Id);
            if (leave == null)
            {
                return NotFound(new { message = "Leave request not found." });
            }

            if (leave.Status != "Pending" && leave.Status != "Approved")
            {
                return BadRequest(new { message = $"Cannot withdraw a leave with status '{leave.Status}'." });
            }

            var today = DateTime.Today;
            if (leave.ToDate.Date < today)
            {
                return BadRequest(new { message = "Past leave cannot be withdrawn." });
            }

            if (leave.FromDate.Date <= today && DateTime.Now.TimeOfDay > new TimeSpan(9, 45, 0))
            {
                return BadRequest(new { message = "Withdraw is only allowed up to 9:45 AM for today's leave." });
            }

            if (leave.Status == "Pending")
            {
                leave.Status = "Withdrawn";
                await _db.SaveChangesAsync();
                return Ok(new
                {
                    leave.Id,
                    message = "Pending leave request withdrawn."
                });
            }

            leave.Status = "Withdraw Pending";
            await _db.SaveChangesAsync();

            return Ok(new
            {
                leave.Id,
                message = "Withdraw request sent to Admin for approval. Check In will be enabled once Admin approves."
            });
        }
    }

    public class MyLeaveRequestDto
    {
        public string LeaveType { get; set; } = "Casual";
        public string FromDate { get; set; } = string.Empty;
        public string ToDate { get; set; } = string.Empty;
        public string Reason { get; set; } = string.Empty;
    }
}
