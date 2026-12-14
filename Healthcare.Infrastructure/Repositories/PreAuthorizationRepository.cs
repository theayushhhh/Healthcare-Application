using Healthcare.Application.Interfaces;
using Healthcare.Domain.Entities;
using Healthcare.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Healthcare.Infrastructure.Repositories
{
    public class PreAuthorizationRepository : IPreAuthorizationRepository
    {
        private readonly AppDbContext _db;

        public PreAuthorizationRepository(AppDbContext db)
        {
            _db = db;
        }

        public Task<List<PreAuthorization>> GetAllWithPatientAsync()
        {
            return _db.PreAuthorizations
                .Include(pa => pa.Patient)
                .OrderByDescending(pa => pa.CreatedAt)
                .ToListAsync();
        }

        public async Task<int> GetMaxIdAsync()
        {
            return await _db.PreAuthorizations.MaxAsync(pa => (int?)pa.Id) ?? 0;
        }

        public Task<int> CountAsync()
        {
            return _db.PreAuthorizations.CountAsync();
        }

        public Task<int> CountPendingAsync()
        {
            return _db.PreAuthorizations.CountAsync(pa => pa.Status == "Pending");
        }

        public Task<List<PreAuthorization>> GetRecentWithPatientAsync(int count)
        {
            return _db.PreAuthorizations
                .Include(pa => pa.Patient)
                .OrderByDescending(pa => pa.CreatedAt)
                .Take(count)
                .ToListAsync();
        }

        public async Task AddAsync(PreAuthorization preAuthorization)
        {
            _db.PreAuthorizations.Add(preAuthorization);
            await _db.SaveChangesAsync();
        }
    }
}
