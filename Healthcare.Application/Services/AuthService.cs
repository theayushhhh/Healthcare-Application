using Healthcare.Application.DTOs;
using Healthcare.Application.Interfaces;

namespace Healthcare.Application.Services
{
    public class AuthService : IAuthService
    {
        private readonly IUserRepository _userRepository;
        private readonly IPasswordVerifier _passwordVerifier;
        private readonly IJwtTokenGenerator _jwtTokenGenerator;

        public AuthService(
            IUserRepository userRepository,
            IPasswordVerifier passwordVerifier,
            IJwtTokenGenerator jwtTokenGenerator)
        {
            _userRepository = userRepository;
            _passwordVerifier = passwordVerifier;
            _jwtTokenGenerator = jwtTokenGenerator;
        }

        public async Task<LoginResponse?> LoginAsync(LoginRequest request)
        {
            var user = await _userRepository.GetByEmailWithRoleAsync(request.Email.Trim().ToLower());
            if (user == null || user.Role == null)
            {
                return null;
            }

            if (!_passwordVerifier.VerifyPassword(user, request.Password))
            {
                return null;
            }

            string token = _jwtTokenGenerator.GenerateToken(user, user.Role.Name);

            return new LoginResponse
            {
                Token = token,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role.Name
            };
        }
    }
}
