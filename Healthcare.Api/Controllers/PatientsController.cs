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
    public class PatientsController : ControllerBase
    {
        private readonly AppDbContext _db;

        public PatientsController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? search)
        {
            var query = _db.Patients.AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                string term = search.Trim().ToLower();
                query = query.Where(p =>
                    p.FirstName.ToLower().Contains(term) ||
                    p.LastName.ToLower().Contains(term) ||
                    (p.FirstName + " " + p.LastName).ToLower().Contains(term) ||
                    p.PatientCode.ToLower().Contains(term) ||
                    p.Phone.ToLower().Contains(term)
                );
            }

            var patients = await query
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();

            return Ok(patients);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var patient = await _db.Patients.FindAsync(id);
            if (patient == null)
            {
                return NotFound(new { message = "Patient not found." });
            }

            return Ok(patient);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] PatientRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            int maxId = await _db.Patients.MaxAsync(p => (int?)p.Id) ?? 0;
            string patientCode = $"PAT-{1001 + maxId}";

            var patient = new Patient
            {
                PatientCode = patientCode,
                FirstName = request.FirstName.Trim(),
                LastName = request.LastName.Trim(),
                DateOfBirth = request.DateOfBirth,
                Gender = request.Gender.Trim(),
                Phone = request.Phone.Trim(),
                Email = string.IsNullOrWhiteSpace(request.Email) ? null : request.Email.Trim(),
                Address = request.Address.Trim(),
                City = request.City.Trim(),
                State = request.State.Trim(),
                PostalCode = request.PostalCode.Trim(),
                EmergencyContactName = request.EmergencyContactName.Trim(),
                EmergencyContactNumber = request.EmergencyContactNumber.Trim(),
                CreatedAt = DateTime.UtcNow
            };

            _db.Patients.Add(patient);
            await _db.SaveChangesAsync();

            return CreatedAtAction(nameof(GetById), new { id = patient.Id }, patient);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] PatientRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var patient = await _db.Patients.FindAsync(id);
            if (patient == null)
            {
                return NotFound(new { message = "Patient not found." });
            }

            patient.FirstName = request.FirstName.Trim();
            patient.LastName = request.LastName.Trim();
            patient.DateOfBirth = request.DateOfBirth;
            patient.Gender = request.Gender.Trim();
            patient.Phone = request.Phone.Trim();
            patient.Email = string.IsNullOrWhiteSpace(request.Email) ? null : request.Email.Trim();
            patient.Address = request.Address.Trim();
            patient.City = request.City.Trim();
            patient.State = request.State.Trim();
            patient.PostalCode = request.PostalCode.Trim();
            patient.EmergencyContactName = request.EmergencyContactName.Trim();
            patient.EmergencyContactNumber = request.EmergencyContactNumber.Trim();
            patient.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync();

            return Ok(patient);
        }
    }
}
