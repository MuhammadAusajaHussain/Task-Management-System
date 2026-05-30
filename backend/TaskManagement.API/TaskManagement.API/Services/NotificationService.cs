namespace TaskManagement.API.Services
{
    public interface INotificationService
    {
        Task SendNotificationAsync(string recipient, string title, string message);
    }

    public class ConsoleNotificationService : INotificationService
    {
        private readonly ILogger<ConsoleNotificationService> _logger;

        public ConsoleNotificationService(ILogger<ConsoleNotificationService> logger)
        {
            _logger = logger;
        }

        public Task SendNotificationAsync(string recipient, string title, string message)
        {
            _logger.LogInformation("\n--- NOTIFICATION SENT ---\nRecipient: {Recipient}\nTitle: {Title}\nMessage: {Message}\n-------------------------\n", recipient, title, message);
            return Task.CompletedTask;
        }
    }
}
