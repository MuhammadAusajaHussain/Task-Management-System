using System.Data;
using Microsoft.EntityFrameworkCore;
using TaskManagement.API.Data;
using TaskManagement.API.DTOs.Dashboard;
using TaskManagement.API.Models;

namespace TaskManagement.API.Services
{
    public class TaskService
    {
        private readonly AppDbContext _context;
        private readonly ILogger<TaskService> _logger;
        private readonly IActivityService _activityService;
        private readonly INotificationService _notificationService;

        public TaskService(AppDbContext context, ILogger<TaskService> logger, IActivityService activityService, INotificationService notificationService)
        {
            _context = context;
            _logger = logger;
            _activityService = activityService;
            _notificationService = notificationService;
        }

        public async Task<bool> CompleteTaskAsync(int taskId, int userId)
        {
            try
            {
                // Ensure we include the Creator (Admin) so we have their ID/details
                var task = await _context.Tasks
                    .FirstOrDefaultAsync(t => t.Id == taskId && t.AssignedTo == userId);

                if (task == null)
                {
                    _logger.LogWarning("Completion failed: Task {TaskId} not found or not assigned to User {UserId}", taskId, userId);
                    return false;
                }

                var user = await _context.Users.FindAsync(userId);
                var admin = await _context.Users.FindAsync(task.CreatedBy);

                if (user == null || admin == null)
                {
                    _logger.LogError("Completion failed: User {UserId} or Admin {AdminId} not found", userId, task.CreatedBy);
                    return false;
                }

                string subject = $"Task Review Requested: {task.Title}";
                string body = $"{user.Name} has completed their work on task \"{task.Title}\". Kindly review the task in the physical world and update its status to Completed if approved.";

                await _notificationService.SendNotificationAsync(admin.Email, subject, body);
                await _activityService.LogActivityAsync("TaskReviewRequested", $"{user.Name} requested admin review for task \"{task.Title}\"", "🔔", userId, taskId);

                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error completing task {TaskId}", taskId);
                return false;
            }
        }

        public List<TaskItem> GetAllTasks()
        {
            return _context.Tasks.Select(t => new TaskItem
                {
                    Id = t.Id,
                    Title = t.Title,
                    Description = t.Description,
                    Status = t.Status,
                    Priority = t.Priority,
                    DueDate = t.DueDate,
                    CreatedAt = t.CreatedAt,
                    AssignedTo = t.AssignedTo,
                    CreatedBy = t.CreatedBy,
                    CreatedByUser = t.CreatedByUser != null ? new User 
                    { 
                        Id = t.CreatedByUser.Id, 
                        Name = t.CreatedByUser.Name,
                        Role = t.CreatedByUser.Role
                    } : null,
                    CategoryId = t.CategoryId,
                    AssignedToUser = t.AssignedToUser,
                    Category = t.Category != null ? new Category { Id = t.Category.Id, Name = t.Category.Name } : null
                })
                .ToList();
        }

        public List<TaskItem> GetTasksByUser(int userId)
        {
            return _context.Tasks
                .Where(t => t.AssignedTo == userId)
                    .Select(t => new TaskItem
                    {
                        Id = t.Id,
                        Title = t.Title,
                        Description = t.Description,
                        Status = t.Status,
                        Priority = t.Priority,
                        DueDate = t.DueDate,
                        CreatedAt = t.CreatedAt,
                        AssignedTo = t.AssignedTo,
                        CreatedBy = t.CreatedBy,
                        CreatedByUser = t.CreatedByUser != null ? new User 
                        { 
                            Id = t.CreatedByUser.Id, 
                            Name = t.CreatedByUser.Name,
                            Role = t.CreatedByUser.Role
                        } : null,
                        CategoryId = t.CategoryId,
                        AssignedToUser = t.AssignedToUser,
                        Category = t.Category != null ? new Category { Id = t.Category.Id, Name = t.Category.Name } : null
                    })
                    .ToList();
        }

        public TaskItem GetTaskById(int id)
        {
            return _context.Tasks.FirstOrDefault(t => t.Id == id);
        }

        public async Task<TaskItem> CreateTask(TaskItem task)
        {
            _logger.LogInformation("Creating task: {Title}", task.Title);

            _context.Tasks.Add(task);
            await _context.SaveChangesAsync();

            _logger.LogInformation("Task created with ID: {Id}", task.Id);

            // Log to Activity Table
            await _activityService.LogActivityAsync("TaskAdded", $"New task added: {task.Title}", "📝", task.CreatedBy, task.Id);

            return task;
        }

        public bool UpdateTask(TaskItem task, int userId, string role)
        {
            var existing = _context.Tasks.FirstOrDefault(t => t.Id == task.Id);

            if (existing == null)
                return false;

            // Restrict user
            if (role != "Admin" && existing.CreatedBy != userId)
            {
                return false;
            }

            existing.Title = task.Title;
            existing.Description = task.Description;
            existing.Status = task.Status;
            existing.Priority = task.Priority;
            existing.DueDate = task.DueDate;

            // Only admin can change assignment
            if (role == "Admin")
            {
                existing.AssignedTo = task.AssignedTo;
            }

            existing.CategoryId = task.CategoryId;

            _logger.LogWarning("Task {TaskId} has been updated by User {UserId}: {UserName}", existing.Id, userId, _context.Users.FirstOrDefault(u => u.Id == userId).Name);
            _context.SaveChanges();
            return true;
        }

        public bool DeleteTask(int id, int userId, string role)
        {
            var task = _context.Tasks.FirstOrDefault(t => t.Id == id);

            if (task == null)
            {
                _logger.LogWarning("Attempted to delete non-existing task ID: {Id}", id);
                return false;
            }

            // 🚫 Restrict user
            if (role != "Admin" && task.CreatedBy != userId)
            {
                _logger.LogWarning("Unauthorized delete attempt by User {UserId} on Task {TaskId}", userId, id);
                return false;
            }

            var activityLogs = _context.ActivityLogs.Where(a => a.TaskId == id).ToList();
            foreach (var log in activityLogs)
            {
                log.TaskId = null;
            }

            _context.Tasks.Remove(task);
            _context.SaveChanges();

            _logger.LogInformation("Task deleted ID: {Id}", id);

            return true;
        }

        public TaskStatsDto GetTaskStats(int userId, string role)
        {
            var query = _context.Tasks.AsQueryable();

            if (role != "Admin")
            {
                query = query.Where(t => t.AssignedTo == userId);
            }

            return new TaskStatsDto
            {
                Pending = query.Count(t => t.Status == "Pending"),
                InProgress = query.Count(t => t.Status == "InProgress"),
                Completed = query.Count(t => t.Status == "Completed")
            };
        }
    }
}
