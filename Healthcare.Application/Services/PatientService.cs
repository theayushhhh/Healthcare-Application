using Healthcare.Application.DTOs;
using Healthcare.Application.Interfaces;
using Healthcare.Domain.Entities;

namespace Healthcare.Application.Services
{
    public class PatientService : IPatientService
    {
        private readonly IPatientRepository _patientRepository;

        public PatientService(IPatientRepository patientRepository)
        {
            _patientRepository = patientRepository;
        }

        public Task<List<Patient>> GetAllAsync(string? search)
        {
            return _patientRepository.GetAllAsync(search);
        }

        public Task<Patient?> GetByIdAsync(int id)
        {
            return _patientRepository.GetByIdAsync(id);
        }

        public async Task<Patient> CreateAsync(PatientRequest request)
        {
            int maxId = await _patientRepository.GetMaxIdAsync();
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

            await _patientRepository.AddAsync(patient);
            return patient;
        }

        public async Task<Patient?> UpdateAsync(int id, PatientRequest request)
        {
            var patient = await _patientRepository.GetByIdAsync(id);
            if (patient == null)
            {
                return null;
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

            await _patientRepository.UpdateAsync(patient);
            return patient;
        }
    }
}
