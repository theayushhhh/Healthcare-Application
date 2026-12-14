using Healthcare.Application.DTOs;
using Healthcare.Application.Interfaces;
using Healthcare.Domain.Entities;

namespace Healthcare.Application.Services
{
    public class PreAuthorizationService : IPreAuthorizationService
    {
        private readonly IPreAuthorizationRepository _preAuthRepository;
        private readonly IPatientRepository _patientRepository;

        public PreAuthorizationService(
            IPreAuthorizationRepository preAuthRepository,
            IPatientRepository patientRepository)
        {
            _preAuthRepository = preAuthRepository;
            _patientRepository = patientRepository;
        }

        public async Task<List<PreAuthorizationDto>> GetAllAsync()
        {
            var items = await _preAuthRepository.GetAllWithPatientAsync();

            return items.Select(pa => new PreAuthorizationDto
            {
                Id = pa.Id,
                RequestNumber = pa.RequestNumber,
                PatientId = pa.PatientId,
                PatientCode = pa.Patient != null ? pa.Patient.PatientCode : "",
                PatientName = pa.Patient != null ? pa.Patient.FirstName + " " + pa.Patient.LastName : "",
                InsuranceProvider = pa.InsuranceProvider,
                PolicyNumber = pa.PolicyNumber,
                MemberId = pa.MemberId,
                DiagnosisInformation = pa.DiagnosisInformation,
                RequestedProcedure = pa.RequestedProcedure,
                AdditionalNotes = pa.AdditionalNotes,
                Status = pa.Status,
                CreatedAt = pa.CreatedAt
            }).ToList();
        }

        public async Task<(bool Success, PreAuthorizationDto? Data, string? ErrorMessage)> CreateAsync(PreAuthorizationRequest request)
        {
            var patient = await _patientRepository.GetByIdAsync(request.PatientId);
            if (patient == null)
            {
                return (false, null, "Selected patient does not exist.");
            }

            int maxId = await _preAuthRepository.GetMaxIdAsync();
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

            await _preAuthRepository.AddAsync(preAuth);

            var dto = new PreAuthorizationDto
            {
                Id = preAuth.Id,
                RequestNumber = preAuth.RequestNumber,
                PatientId = preAuth.PatientId,
                PatientCode = patient.PatientCode,
                PatientName = patient.FirstName + " " + patient.LastName,
                InsuranceProvider = preAuth.InsuranceProvider,
                PolicyNumber = preAuth.PolicyNumber,
                MemberId = preAuth.MemberId,
                DiagnosisInformation = preAuth.DiagnosisInformation,
                RequestedProcedure = preAuth.RequestedProcedure,
                AdditionalNotes = preAuth.AdditionalNotes,
                Status = preAuth.Status,
                CreatedAt = preAuth.CreatedAt
            };

            return (true, dto, null);
        }
    }
}
