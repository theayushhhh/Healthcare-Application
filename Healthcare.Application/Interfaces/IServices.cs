using Healthcare.Application.DTOs;
using Healthcare.Domain.Entities;

namespace Healthcare.Application.Interfaces
{
    public interface IJwtTokenGenerator
    {
        string GenerateToken(User user, string roleName);
    }

    public interface IPasswordVerifier
    {
        bool VerifyPassword(User user, string password);
    }

    public interface IGeminiService
    {
        Task<(bool Success, ExtractedPatientDto? Data, string? ErrorMessage)> ExtractPatientInfoAsync(
            string? inputText,
            string? imageBase64 = null,
            string? imageMimeType = null);

        Task<(bool Success, string? RawText, string? ErrorMessage)> AskGeminiAsync(string prompt);
    }

    public interface IAuthService
    {
        Task<LoginResponse?> LoginAsync(LoginRequest request);
    }

    public interface IDashboardService
    {
        Task<FrontDeskDashboardDto> GetFrontDeskSummaryAsync();
    }

    public interface IPatientService
    {
        Task<List<Patient>> GetAllAsync(string? search);
        Task<Patient?> GetByIdAsync(int id);
        Task<Patient> CreateAsync(PatientRequest request);
        Task<Patient?> UpdateAsync(int id, PatientRequest request);
    }

    public interface IPreAuthorizationService
    {
        Task<List<PreAuthorizationDto>> GetAllAsync();
        Task<(bool Success, PreAuthorizationDto? Data, string? ErrorMessage)> CreateAsync(PreAuthorizationRequest request);
    }
}
