using Healthcare.Api.Data;
using Healthcare.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Healthcare.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Front Desk,Admin")]
    public class PreAuthorizationController : ControllerBase
    {
        private readonly AppDbContext _db;

        public PreAuthorizationController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var list = await _db.PreAuthorizations
                .Include(pa => pa.Patient)
                .OrderByDescending(pa => pa.CreatedAt)
                .Select(pa => new
                {
                    pa.Id,
                    pa.RequestNumber,
                    pa.PatientId,
                    PatientCode = pa.Patient != null ? pa.Patient.PatientCode : "",
                    PatientName = pa.Patient != null ? pa.Patient.FirstName + " " + pa.Patient.LastName : "",
                    pa.InsuranceProvider,
                    pa.PolicyNumber,
                    pa.MemberId,
                    pa.DiagnosisInformation,
                    pa.RequestedProcedure,
                    pa.AdditionalNotes,
                    pa.Status,
                    pa.CreatedAt
                })
                .ToListAsync();

            return Ok(list);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] PreAuthorizationRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var patient = await _db.Patients.FindAsync(request.PatientId);
            if (patient == null)
            {
                return BadRequest(new { message = "Selected patient does not exist." });
            }

            int maxId = await _db.PreAuthorizations.MaxAsync(pa => (int?)pa.Id) ?? 0;
            string requestNumber = $"PA-{1001 + maxId}";

            var preAuth = new PreAuthorization
            {
                RequestNumber = requestNumber,
                PatientId = request.PatientId,
                InsuranceProvider = request.InsuranceProvider.Trim(),
                PolicyNumber = request.PolicyNumber.Trim(),
                MemberId = request.MemberId.Trim(),
                DiagnosisInformation = request.DiagnosisInformation.Trim(),
                RequestedProcedure = request.RequestedProcedure.Trim(),
                AdditionalNotes = string.IsNullOrWhiteSpace(request.AdditionalNotes) ? null : request.AdditionalNotes.Trim(),
                Status = "Pending",
                CreatedAt = DateTime.UtcNow
            };

            _db.PreAuthorizations.Add(preAuth);
            await _db.SaveChangesAsync();

            return Ok(new
            {
                preAuth.Id,
                preAuth.RequestNumber,
                preAuth.PatientId,
                PatientCode = patient.PatientCode,
                PatientName = patient.FirstName + " " + patient.LastName,
                preAuth.InsuranceProvider,
                preAuth.PolicyNumber,
                preAuth.MemberId,
                preAuth.DiagnosisInformation,
                preAuth.RequestedProcedure,
                preAuth.AdditionalNotes,
                preAuth.Status,
                preAuth.CreatedAt
            });
        }
    }
}
