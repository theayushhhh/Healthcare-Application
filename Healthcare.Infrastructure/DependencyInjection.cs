using Healthcare.Application.Interfaces;
using Healthcare.Application.Services;
using Healthcare.Infrastructure.Data;
using Healthcare.Infrastructure.Repositories;
using Healthcare.Infrastructure.Security;
using Healthcare.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Healthcare.Infrastructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
        {
            string? connectionString = configuration.GetConnectionString("DefaultConnection");
            services.AddDbContext<AppDbContext>(options =>
                options.UseSqlServer(connectionString));

            services.AddScoped<IUserRepository, UserRepository>();
            services.AddScoped<IPatientRepository, PatientRepository>();
            services.AddScoped<IPreAuthorizationRepository, PreAuthorizationRepository>();

            services.AddScoped<IPasswordVerifier, PasswordVerifier>();
            services.AddScoped<IJwtTokenGenerator, JwtTokenGenerator>();
            services.AddHttpClient<IGeminiService, GeminiService>();

            services.AddScoped<IAuthService, AuthService>();
            services.AddScoped<IDashboardService, DashboardService>();
            services.AddScoped<IPatientService, PatientService>();
            services.AddScoped<IPreAuthorizationService, PreAuthorizationService>();

            return services;
        }
    }
}
