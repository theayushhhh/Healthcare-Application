using Healthcare.Api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Healthcare.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Front Desk,Admin")]
    public class DashboardController : ControllerBase
    {
        private readonly AppDbContext _db;

        public DashboardController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet("frontdesk")]
        public async Task<IActionResult> GetFrontDeskSummary()
        {
            DateTime todayUtc = DateTime.UtcNow.Date;

            int totalPatients = await _db.Patients.CountAsync();
            int todaysRegistrations = await _db.Patients.CountAsync(p => p.CreatedAt >= todayUtc);
            int totalPreAuthorizations = await _db.PreAuthorizations.CountAsync();
            int pendingPreAuthorizations = await _db.PreAuthorizations.CountAsync(pa => pa.Status == "Pending");

            var recentPatients = await _db.Patients
                .OrderByDescending(p => p.CreatedAt)
                .Take(5)
                .Select(p => new
                {
                    p.Id,
                    p.PatientCode,
                    FullName = p.FirstName + " " + p.LastName,
                    p.Gender,
                    p.Phone,
                    p.City,
                    p.CreatedAt
                })
                .ToListAsync();

            var recentPreAuths = await _db.PreAuthorizations
                .Include(pa => pa.Patient)
                .OrderByDescending(pa => pa.CreatedAt)
                .Take(5)
                .Select(pa => new
                {
                    pa.Id,
                    pa.RequestNumber,
                    PatientName = pa.Patient != null ? pa.Patient.FirstName + " " + pa.Patient.LastName : "",
                    pa.InsuranceProvider,
                    pa.RequestedProcedure,
                    pa.Status,
                    pa.CreatedAt
                })
                .ToListAsync();

            return Ok(new
            {
                totalPatients,
                todaysRegistrations,
                totalPreAuthorizations,
                pendingPreAuthorizations,
                recentPatients,
                recentPreAuths
            });
        }
    }
}
