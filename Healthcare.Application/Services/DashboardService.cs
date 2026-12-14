using Healthcare.Application.DTOs;
using Healthcare.Application.Interfaces;

namespace Healthcare.Application.Services
{
    public class DashboardService : IDashboardService
    {
        private readonly IPatientRepository _patientRepository;
        private readonly IPreAuthorizationRepository _preAuthRepository;

        public DashboardService(
            IPatientRepository patientRepository,
            IPreAuthorizationRepository preAuthRepository)
        {
            _patientRepository = patientRepository;
            _preAuthRepository = preAuthRepository;
        }

        public async Task<FrontDeskDashboardDto> GetFrontDeskSummaryAsync()
        {
            DateTime todayUtc = DateTime.UtcNow.Date;

            int totalPatients = await _patientRepository.CountAsync();
            int todaysRegistrations = await _patientRepository.CountCreatedSinceAsync(todayUtc);
            int totalPreAuthorizations = await _preAuthRepository.CountAsync();
            int pendingPreAuthorizations = await _preAuthRepository.CountPendingAsync();

            var recentPatientEntities = await _patientRepository.GetRecentAsync(5);
            var recentPreAuthEntities = await _preAuthRepository.GetRecentWithPatientAsync(5);

            return new FrontDeskDashboardDto
            {
                TotalPatients = totalPatients,
                TodaysRegistrations = todaysRegistrations,
                TotalPreAuthorizations = totalPreAuthorizations,
                PendingPreAuthorizations = pendingPreAuthorizations,
                RecentPatients = recentPatientEntities.Select(p => new RecentPatientDto
                {
                    Id = p.Id,
                    PatientCode = p.PatientCode,
                    FullName = p.FirstName + " " + p.LastName,
                    Gender = p.Gender,
                    Phone = p.Phone,
                    City = p.City,
                    CreatedAt = p.CreatedAt
                }).ToList(),
                RecentPreAuths = recentPreAuthEntities.Select(pa => new RecentPreAuthDto
                {
                    Id = pa.Id,
                    RequestNumber = pa.RequestNumber,
                    PatientName = pa.Patient != null ? pa.Patient.FirstName + " " + pa.Patient.LastName : "",
                    InsuranceProvider = pa.InsuranceProvider,
                    RequestedProcedure = pa.RequestedProcedure,
                    Status = pa.Status,
                    CreatedAt = pa.CreatedAt
                }).ToList()
            };
        }
    }
}
