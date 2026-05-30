using TaskManagement.API.Data;
using TaskManagement.API.Services;

namespace TaskManagement.API.BackgroundServices
{
    public class DeadlineCheckService : BackgroundService
    {
        private readonly IServiceProvider _serviceProvider;
        private readonly ILogger<DeadlineCheckService> _logger;

        public DeadlineCheckService(IServiceProvider serviceProvider, ILogger<DeadlineCheckService> logger)
        {
            _serviceProvider = serviceProvider;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            while (!stoppingToken.IsCancellationRequested)
            {
                _logger.LogInformation("Checking for overdue tasks...");

                using (var scope = _serviceProvider.CreateScope())
                {
                    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
                    var activityService = scope.ServiceProvider.GetRequiredService<IActivityService>();

                    var overdueTasks = context.Tasks
                        .Where(t => t.DueDate < DateTime.UtcNow && t.Status != "Completed")
                        .ToList();

                    foreach (var task in overdueTasks)
                    {
                        // Check if already logged
                        var alreadyLogged = context.ActivityLogs.Any(l => l.TaskId == task.Id && l.ActivityType == "DeadlineExceeded");
                        
                        if (!alreadyLogged)
                        {
                            await activityService.LogActivityAsync("DeadlineExceeded", $"Task exceeded deadline: {task.Title}", "⚠️", task.AssignedTo, task.Id);
                            _logger.LogWarning("Task {TaskId} exceeded deadline. Logged activity.", task.Id);
                        }
                    }
                }

                // Wait for 1 hour before next check (or shorter for demo purposes, e.g. 1 minute)
                await Task.Delay(TimeSpan.FromMinutes(5), stoppingToken);
            }
        }
    }
}
