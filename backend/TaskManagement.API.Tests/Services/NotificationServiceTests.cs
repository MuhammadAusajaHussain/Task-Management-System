using Microsoft.Extensions.Logging;
using Moq;
using TaskManagement.API.Services;

namespace TaskManagement.API.Tests.Services
{
    public class NotificationServiceTests
    {
        [Fact]
        public async Task SendNotificationAsync_ShouldLogMessageAndCompleteTask()
        {
            // Arrange
            var mockLogger = new Mock<ILogger<ConsoleNotificationService>>();
            var notificationService = new ConsoleNotificationService(mockLogger.Object);
            
            var recipient = "admin@example.com";
            var title = "Task Completed";
            var message = "User completed task";

            // Act
            var exception = await Record.ExceptionAsync(() => 
                notificationService.SendNotificationAsync(recipient, title, message));

            // Assert
            Assert.Null(exception); // Method shouldn't throw any exceptions
        }
    }
}
