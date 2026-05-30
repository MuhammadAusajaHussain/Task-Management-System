using Microsoft.Extensions.Logging;
using Moq;
using TaskManagement.API.Models;
using TaskManagement.API.Services;
using TaskManagement.API.Tests.Helpers;

namespace TaskManagement.API.Tests.Services
{
    public class UserServiceTests
    {
        [Fact]
        public void GetAllUsers_ShouldExcludeCurrentUser()
        {
            // Arrange
            var dbName = Guid.NewGuid().ToString();
            using var context = DbContextHelper.GetInMemoryDbContext(dbName);

            var role = new Role { Id = 1, Name = "User" };
            context.Roles.Add(role);
            context.Users.Add(new User { Id = 1, Name = "Admin", Email = "admin@test.com", PasswordHash = "hash", RoleId = 1 });
            context.Users.Add(new User { Id = 2, Name = "User 1", Email = "u1@test.com", PasswordHash = "hash", RoleId = 1 });
            context.Users.Add(new User { Id = 3, Name = "User 2", Email = "u2@test.com", PasswordHash = "hash", RoleId = 1 });
            context.SaveChanges();

            var mockLogger = new Mock<ILogger<UserService>>();
            var mockActivityService = new Mock<IActivityService>();
            var service = new UserService(context, mockLogger.Object, mockActivityService.Object);

            // Act
            var users = service.GetAllUsers(currentUserId: 1);

            // Assert
            Assert.Equal(2, users.Count);
            Assert.DoesNotContain(users, u => u.Id == 1);
        }

        [Fact]
        public void UpdateUser_WhenEmailAlreadyTaken_ShouldReturnFalse()
        {
            // Arrange
            var dbName = Guid.NewGuid().ToString();
            using var context = DbContextHelper.GetInMemoryDbContext(dbName);

            context.Users.Add(new User { Id = 1, Name = "User 1", Email = "u1@test.com", PasswordHash = "hash" });
            context.Users.Add(new User { Id = 2, Name = "User 2", Email = "taken@test.com", PasswordHash = "hash" });
            context.SaveChanges();

            var mockLogger = new Mock<ILogger<UserService>>();
            var mockActivityService = new Mock<IActivityService>();
            var service = new UserService(context, mockLogger.Object, mockActivityService.Object);

            // Act - User 1 tries to take User 2's email
            var result = service.UpdateUser(1, "Updated Name", "taken@test.com");

            // Assert
            Assert.False(result);
        }

        [Fact]
        public void UpdateUser_WhenDataIsValid_ShouldReturnTrue()
        {
            // Arrange
            var dbName = Guid.NewGuid().ToString();
            using var context = DbContextHelper.GetInMemoryDbContext(dbName);

            context.Users.Add(new User { Id = 1, Name = "User 1", Email = "u1@test.com", PasswordHash = "hash" });
            context.SaveChanges();

            var mockLogger = new Mock<ILogger<UserService>>();
            var mockActivityService = new Mock<IActivityService>();
            var service = new UserService(context, mockLogger.Object, mockActivityService.Object);

            // Act
            var result = service.UpdateUser(1, "Updated Name", "new@test.com");

            // Assert
            Assert.True(result);
            Assert.Equal("Updated Name", context.Users.First(u => u.Id == 1).Name);
        }

        [Fact]
        public void DeleteUser_WhenUserNotFound_ShouldReturnFalse()
        {
            // Arrange
            var dbName = Guid.NewGuid().ToString();
            using var context = DbContextHelper.GetInMemoryDbContext(dbName);

            var mockLogger = new Mock<ILogger<UserService>>();
            var mockActivityService = new Mock<IActivityService>();
            var service = new UserService(context, mockLogger.Object, mockActivityService.Object);

            // Act
            var result = service.DeleteUser(999, 1);

            // Assert
            Assert.False(result);
        }

        [Fact]
        public void DeleteUser_WhenUserHasTasks_ShouldReassignToAdminAndReturnTrue()
        {
            // Arrange
            var dbName = Guid.NewGuid().ToString();
            using var context = DbContextHelper.GetInMemoryDbContext(dbName);

            context.Users.Add(new User { Id = 1, Name = "User 1", Email = "u1@test.com", PasswordHash = "hash" });
            context.Users.Add(new User { Id = 2, Name = "Admin", Email = "admin@test.com", PasswordHash = "hash" });
            context.Tasks.Add(new TaskItem
            {
                Id = 100,
                Title = "Assigned Task",
                Description = "Some description",
                Status = "Pending",
                Priority = "Medium",
                AssignedTo = 1,
                CreatedBy = 2
            });
            context.SaveChanges();

            var mockLogger = new Mock<ILogger<UserService>>();
            var mockActivityService = new Mock<IActivityService>();
            var service = new UserService(context, mockLogger.Object, mockActivityService.Object);

            // Act
            var result = service.DeleteUser(1, 2);

            // Assert
            Assert.True(result);
            Assert.Null(context.Users.FirstOrDefault(u => u.Id == 1));
            var task = context.Tasks.First(t => t.Id == 100);
            Assert.Equal(2, task.AssignedTo); // Reassigned to admin!
        }
    }
}
