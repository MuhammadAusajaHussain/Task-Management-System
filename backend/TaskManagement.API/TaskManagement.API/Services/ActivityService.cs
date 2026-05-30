using Microsoft.EntityFrameworkCore;
using TaskManagement.API.Data;
using TaskManagement.API.Models;

namespace TaskManagement.API.Services
{
    public interface IActivityService
    {
        Task LogActivityAsync(string type, string message, string icon, int? userId = null, int? taskId = null);
        Task<List<ActivityLog>> GetRecentActivitiesAsync(int count = 10);
        Task<List<ActivityLog>> GetActivitesAsync();
    }

    public class ActivityService : IActivityService
    {
        private readonly AppDbContext _context;

        public ActivityService(AppDbContext context)
        {
            _context = context;
        }

        public async Task LogActivityAsync(string type, string message, string icon, int? userId = null, int? taskId = null)
        {
            var log = new ActivityLog
            {
                ActivityType = type,
                Message = message,
                Icon = icon,
                Timestamp = DateTime.UtcNow,
                UserId = userId,
                TaskId = taskId
            };

            _context.ActivityLogs.Add(log);
            await _context.SaveChangesAsync();
        }

        public async Task<List<ActivityLog>> GetRecentActivitiesAsync(int count = 10)
        {
            return await _context.ActivityLogs
                .OrderByDescending(l => l.Timestamp)
                .Take(count)
                .ToListAsync();
        }

        public async Task<List<ActivityLog>> GetActivitesAsync()
        {
            return await _context.ActivityLogs.OrderByDescending(l => l.Timestamp).ToListAsync();
        }
    }
}
