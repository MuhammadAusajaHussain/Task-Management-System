using TaskManagement.API.Data;
using TaskManagement.API.Models;
using Microsoft.EntityFrameworkCore;

namespace TaskManagement.API.Services
{
    public class UserService
    {
        private readonly AppDbContext _context;
        private readonly ILogger<UserService> _logger;
        private readonly IActivityService _activityService;

        public UserService(AppDbContext context, ILogger<UserService> logger, IActivityService activityService)
        {
            _context = context;
            _logger = logger;
            _activityService = activityService;
        }

        public List<User> GetAllUsers(int currentUserId)
        {
            return _context.Users
                .Where(u => u.Id != currentUserId)
                .Include(u => u.Role)
                .ToList();
        }

        public User GetUserById(int id)
        {
            return _context.Users
                .Include(u => u.Role)
                .FirstOrDefault(u => u.Id == id);
        }

        public async Task<User> CreateUser(User user)
        {
            _context.Users.Add(user);
            await _context.SaveChangesAsync();
            _logger.LogInformation("Admin created user: {Email}", user.Email);
            
            // Log to Activity Table
            await _activityService.LogActivityAsync("UserRegistration", $"New user registered: {user.Name}", "👤", user.Id);

            return user;
        }

        public bool UpdateUser(int id, string name, string email, string? password = null)
        {
            if (_context.Users.Any(u => u.Email == email && u.Id != id))
            {
                return false; // or throw exception
            }
            var user = _context.Users.FirstOrDefault(u => u.Id == id);

            if (user == null) 
            { 
                return false; 
            }

            user.Name = name;
            user.Email = email;

            if (!string.IsNullOrEmpty(password))
            {
                user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(password);
            }

            _context.SaveChanges();
            _logger.LogInformation("User updated profile: {Id}", id);
            return true;
        }

        public bool AdminUpdateUser(int id, string name, string email, int roleId, string? password = null)
        {
            if (_context.Users.Any(u => u.Email == email && u.Id != id))
            {
                return false; // or throw exception
            }
            var user = _context.Users.FirstOrDefault(u => u.Id == id);

            if (user == null)
            {
                return false;
            }

            user.Name = name;
            user.Email = email;
            user.RoleId = roleId;

            if (!string.IsNullOrEmpty(password))
            {
                user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(password);
            }

            _context.SaveChanges();
            _logger.LogInformation("Admin updated user: {Id}", id);
            return true;
        }

        public bool DeleteUser(int id, int adminId)
        {
            var user = _context.Users.FirstOrDefault(u => u.Id == id);

            if (user == null)
            {
                return false;
            }

            // Automatically reassign tasks to the admin performing the deletion
            var tasksToReassign = _context.Tasks.Where(t => t.AssignedTo == id || t.CreatedBy == id).ToList();
            foreach (var task in tasksToReassign)
            {
                if (task.AssignedTo == id) task.AssignedTo = adminId;
                if (task.CreatedBy == id) task.CreatedBy = adminId;
            }

            var activityLogs = _context.ActivityLogs.Where(a => a.UserId == id).ToList();
            foreach (var log in activityLogs)
            {
                log.UserId = null;
            }

            _context.Users.Remove(user);
            _context.SaveChanges();
            _logger.LogInformation("User deleted: {Id}. Tasks reassigned to Admin: {AdminId}", id, adminId);
            return true;
        }
    }
}
