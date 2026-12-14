using Healthcare.Application.Interfaces;
using Healthcare.Domain.Entities;
using Healthcare.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Healthcare.Infrastructure.Repositories
{
    public class PatientRepository : IPatientRepository
    {
        private readonly AppDbContext _db;

        public PatientRepository(AppDbContext db)
        {
            _db = db;
        }

        public Task<List<Patient>> GetAllAsync(string? search)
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

            return query
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();
        }

        public async Task<Patient?> GetByIdAsync(int id)
        {
            return await _db.Patients.FindAsync(id);
        }

        public async Task<int> GetMaxIdAsync()
        {
            return await _db.Patients.MaxAsync(p => (int?)p.Id) ?? 0;
        }

        public Task<int> CountAsync()
        {
            return _db.Patients.CountAsync();
        }

        public Task<int> CountCreatedSinceAsync(DateTime dateUtc)
        {
            return _db.Patients.CountAsync(p => p.CreatedAt >= dateUtc);
        }

        public Task<List<Patient>> GetRecentAsync(int count)
        {
            return _db.Patients
                .OrderByDescending(p => p.CreatedAt)
                .Take(count)
                .ToListAsync();
        }

        public async Task AddAsync(Patient patient)
        {
            _db.Patients.Add(patient);
            await _db.SaveChangesAsync();
        }

        public async Task UpdateAsync(Patient patient)
        {
            _db.Patients.Update(patient);
            await _db.SaveChangesAsync();
        }
    }
}
