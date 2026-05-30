using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using TaskManagement.API.Data;
using TaskManagement.API.Models;
using BCrypt.Net;

namespace TaskManagement.API.Services
{
    public class AuthService
    {
        private readonly AppDbContext _context;
        private readonly ILogger<AuthService> _logger;
        private readonly IConfiguration _config;
        private readonly IActivityService _activityService;

        public AuthService(AppDbContext context, IConfiguration config, ILogger<AuthService> logger, IActivityService activityService)
        {
            _context = context;
            _config = config;
            _logger = logger;
            _activityService = activityService;
        }

        public async Task<User> Register(string name, string email, string password)
        {
            if(_context.Users.Any(u => u.Email == email))
            {
                _logger.LogWarning("Registration attempt with existing email: {Email}", email);
                throw new Exception("User already exists");
            }

            var userRole = _context.Roles.FirstOrDefault(r => r.Name == "User");
            if (userRole == null)
            {
                throw new Exception("User role not found in database");
            }

            var user = new User
            {
                Name = name,
                Email = email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
                RoleId = userRole.Id,
                CreatedAt = DateTime.Now
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            _logger.LogInformation("New user registered: {Email}", email);

            // Log to Activity Table
            await _activityService.LogActivityAsync("UserRegistration", $"New user registered: {user.Name}", "👤", user.Id);

            return user;
        }

        public string Login(string email, string password)
        {
            _logger.LogInformation("User attempting login: {Email}", email);
            var user = _context.Users.FirstOrDefault(u => u.Email == email);

            if (user == null || !BCrypt.Net.BCrypt.Verify(password, user.PasswordHash))
            {
                _logger.LogWarning("Invalid login attempt for: {Email}", email);
                return null;
            }

            return GenerateToken(user);
        }

        private string GenerateToken(User user)
        {
            var role = _context.Roles.First(r => r.Id == user.RoleId);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.Name),   // ADD THIS
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, role.Name)
            };

            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(_config["Jwt:Key"])
            );

            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddHours(2),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
