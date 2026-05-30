using Microsoft.Extensions.Logging;
using Moq;
using TaskManagement.API.Models;
using TaskManagement.API.Services;
using TaskManagement.API.Tests.Helpers;

namespace TaskManagement.API.Tests.Services
{
    public class TaskServiceTests
    {
        private static TaskItem MakeTask(int id, int createdBy, int assignedTo, string status = "Pending") => new TaskItem
        {
            Id = id,
            Title = $"Task {id}",
            Description = "Test description",
            Status = status,
            Priority = "Medium",
            CreatedBy = createdBy,
            AssignedTo = assignedTo
        };

        [Fact]
        public async Task CompleteTaskAsync_WhenTaskIsValid_ShouldRequestReviewWithoutChangingStatus()
        {
            // Arrange
            var dbName = Guid.NewGuid().ToString();
            using var context = DbContextHelper.GetInMemoryDbContext(dbName);

            context.Users.Add(new User { Id = 1, Name = "Admin", Email = "admin@test.com", PasswordHash = "hash" });
            context.Users.Add(new User { Id = 2, Name = "User", Email = "user@test.com", PasswordHash = "hash" });
            context.Tasks.Add(MakeTask(10, createdBy: 1, assignedTo: 2, status: "InProgress"));
            context.SaveChanges();

            var mockLogger = new Mock<ILogger<TaskService>>();
            var mockActivityService = new Mock<IActivityService>();
            var mockNotificationService = new Mock<INotificationService>();
            var service = new TaskService(context, mockLogger.Object, mockActivityService.Object, mockNotificationService.Object);

            // Act
            var success = await service.CompleteTaskAsync(taskId: 10, userId: 2);

            // Assert
            Assert.True(success);
            Assert.Equal("InProgress", context.Tasks.First(t => t.Id == 10).Status);
            mockNotificationService.Verify(n => n.SendNotificationAsync(
                "admin@test.com",
                It.Is<string>(s => s.Contains("Task 10")),
                It.Is<string>(s => s.Contains("User"))), Times.Once);
        }

        [Fact]
        public async Task CompleteTaskAsync_WhenTaskNotFound_ShouldReturnFalse()
        {
            // Arrange
            var dbName = Guid.NewGuid().ToString();
            using var context = DbContextHelper.GetInMemoryDbContext(dbName);

            var mockLogger = new Mock<ILogger<TaskService>>();
            var mockActivityService = new Mock<IActivityService>();
            var mockNotificationService = new Mock<INotificationService>();
            var service = new TaskService(context, mockLogger.Object, mockActivityService.Object, mockNotificationService.Object);

            // Act
            var result = await service.CompleteTaskAsync(taskId: 999, userId: 1);

            // Assert
            Assert.False(result);
        }

        [Fact]
        public void DeleteTask_WhenUserIsNotAdminOrCreator_ShouldReturnFalse()
        {
            // Arrange
            var dbName = Guid.NewGuid().ToString();
            using var context = DbContextHelper.GetInMemoryDbContext(dbName);

            context.Tasks.Add(MakeTask(10, createdBy: 1, assignedTo: 2));
            context.SaveChanges();

            var mockLogger = new Mock<ILogger<TaskService>>();
            var mockActivityService = new Mock<IActivityService>();
            var mockNotificationService = new Mock<INotificationService>();
            var service = new TaskService(context, mockLogger.Object, mockActivityService.Object, mockNotificationService.Object);

            // Act — User 2 tries to delete a task created by User 1, and is not Admin
            var result = service.DeleteTask(id: 10, userId: 2, role: "User");

            // Assert
            Assert.False(result);
            Assert.Single(context.Tasks); // Task was NOT deleted
        }

        [Fact]
        public void DeleteTask_WhenUserIsAdmin_ShouldReturnTrue()
        {
            // Arrange
            var dbName = Guid.NewGuid().ToString();
            using var context = DbContextHelper.GetInMemoryDbContext(dbName);

            context.Tasks.Add(MakeTask(10, createdBy: 1, assignedTo: 2));
            context.SaveChanges();

            var mockLogger = new Mock<ILogger<TaskService>>();
            var mockActivityService = new Mock<IActivityService>();
            var mockNotificationService = new Mock<INotificationService>();
            var service = new TaskService(context, mockLogger.Object, mockActivityService.Object, mockNotificationService.Object);

            // Act — Admin deletes any task
            var result = service.DeleteTask(id: 10, userId: 99, role: "Admin");

            // Assert
            Assert.True(result);
            Assert.Empty(context.Tasks);
        }

        [Fact]
        public void GetTaskStats_WhenRoleIsUser_ShouldOnlyCountAssignedTasks()
        {
            // Arrange
            var dbName = Guid.NewGuid().ToString();
            using var context = DbContextHelper.GetInMemoryDbContext(dbName);

            context.Tasks.Add(MakeTask(1, createdBy: 1, assignedTo: 2, status: "Pending"));
            context.Tasks.Add(MakeTask(2, createdBy: 1, assignedTo: 2, status: "InProgress"));
            context.Tasks.Add(MakeTask(3, createdBy: 1, assignedTo: 3, status: "Completed")); // Assigned to someone else
            context.SaveChanges();

            var mockLogger = new Mock<ILogger<TaskService>>();
            var mockActivityService = new Mock<IActivityService>();
            var mockNotificationService = new Mock<INotificationService>();
            var service = new TaskService(context, mockLogger.Object, mockActivityService.Object, mockNotificationService.Object);

            // Act
            var stats = service.GetTaskStats(userId: 2, role: "User");

            // Assert
            Assert.Equal(1, stats.Pending);
            Assert.Equal(1, stats.InProgress);
            Assert.Equal(0, stats.Completed); // Task 3 belongs to User 3, not User 2
        }

        [Fact]
        public void GetTaskStats_WhenRoleIsAdmin_ShouldCountAllTasks()
        {
            // Arrange
            var dbName = Guid.NewGuid().ToString();
            using var context = DbContextHelper.GetInMemoryDbContext(dbName);

            context.Tasks.Add(MakeTask(1, createdBy: 1, assignedTo: 2, status: "Pending"));
            context.Tasks.Add(MakeTask(2, createdBy: 1, assignedTo: 3, status: "Completed"));
            context.Tasks.Add(MakeTask(3, createdBy: 1, assignedTo: 4, status: "Completed"));
            context.SaveChanges();

            var mockLogger = new Mock<ILogger<TaskService>>();
            var mockActivityService = new Mock<IActivityService>();
            var mockNotificationService = new Mock<INotificationService>();
            var service = new TaskService(context, mockLogger.Object, mockActivityService.Object, mockNotificationService.Object);

            // Act
            var stats = service.GetTaskStats(userId: 1, role: "Admin");

            // Assert
            Assert.Equal(1, stats.Pending);
            Assert.Equal(2, stats.Completed);
        }
    }
}
