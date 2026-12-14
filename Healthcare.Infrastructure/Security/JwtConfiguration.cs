using Microsoft.Extensions.Configuration;

namespace Healthcare.Infrastructure.Security
{
    public static class JwtConfiguration
    {
        public static string GetRequiredSigningKey(IConfiguration configuration)
        {
            string? jwtKey = configuration["Jwt:Key"];
            if (string.IsNullOrWhiteSpace(jwtKey) || jwtKey == "YOUR_JWT_SIGNING_KEY")
            {
                throw new InvalidOperationException(
                    "Jwt:Key is not configured. Set it in .NET User Secrets or environment variables.");
            }
            return jwtKey;
        }
    }
}
