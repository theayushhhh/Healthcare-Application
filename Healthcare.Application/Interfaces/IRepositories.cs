using Healthcare.Domain.Entities;

namespace Healthcare.Application.Interfaces
{
    public interface IUserRepository
    {
        Task<User?> GetByEmailWithRoleAsync(string email);
    }

    public interface IPatientRepository
    {
        Task<List<Patient>> GetAllAsync(string? search);
        Task<Patient?> GetByIdAsync(int id);
        Task<int> GetMaxIdAsync();
        Task<int> CountAsync();
        Task<int> CountCreatedSinceAsync(DateTime dateUtc);
        Task<List<Patient>> GetRecentAsync(int count);
        Task AddAsync(Patient patient);
        Task UpdateAsync(Patient patient);
    }

    public interface IPreAuthorizationRepository
    {
        Task<List<PreAuthorization>> GetAllWithPatientAsync();
        Task<int> GetMaxIdAsync();
        Task<int> CountAsync();
        Task<int> CountPendingAsync();
        Task<List<PreAuthorization>> GetRecentWithPatientAsync(int count);
        Task AddAsync(PreAuthorization preAuthorization);
    }
}
