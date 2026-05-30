using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Moq;
using TaskManagement.API.Models;
using TaskManagement.API.Services;
using TaskManagement.API.Tests.Helpers;

namespace TaskManagement.API.Tests.Services
{
    public class AuthServiceTests
    {
        private static IConfiguration GetMockConfig()
        {
            var inMemorySettings = new Dictionary<string, string?> {
                {"Jwt:Key", "SuperSecretKey_ThisShouldBeAtLeast32CharactersLong!"},
                {"Jwt:Issuer", "TestIssuer"},
                {"Jwt:Audience", "TestAudience"}
            };

            return new ConfigurationBuilder()
                .AddInMemoryCollection(inMemorySettings)
                .Build();
        }

        [Fact]
        public async Task Register_WhenEmailIsNew_ShouldRegisterUser()
        {
            // Arrange
            var dbName = Guid.NewGuid().ToString();
            using var context = DbContextHelper.GetInMemoryDbContext(dbName);
            
            // Seed User Role
            context.Roles.Add(new Role { Id = 1, Name = "User" });
            context.SaveChanges();

            var mockLogger = new Mock<ILogger<AuthService>>();
            var mockActivityService = new Mock<IActivityService>();
            var config = GetMockConfig();

            var authService = new AuthService(context, config, mockLogger.Object, mockActivityService.Object);

            // Act
            var user = await authService.Register("Test User", "test@example.com", "Password123!");

            // Assert
            Assert.NotNull(user);
            Assert.Equal("test@example.com", user.Email);
            Assert.Single(context.Users);
        }

        [Fact]
        public async Task Register_WhenEmailExists_ShouldThrowException()
        {
            // Arrange
            var dbName = Guid.NewGuid().ToString();
            using var context = DbContextHelper.GetInMemoryDbContext(dbName);
            
            context.Roles.Add(new Role { Id = 1, Name = "User" });
            context.Users.Add(new User { Id = 10, Name = "Existing", Email = "existing@example.com", PasswordHash = "hash", RoleId = 1 });
            context.SaveChanges();

            var mockLogger = new Mock<ILogger<AuthService>>();
            var mockActivityService = new Mock<IActivityService>();
            var config = GetMockConfig();

            var authService = new AuthService(context, config, mockLogger.Object, mockActivityService.Object);

            // Act & Assert
            var ex = await Assert.ThrowsAsync<Exception>(() => 
                authService.Register("New User", "existing@example.com", "Pass123!"));
            Assert.Equal("User already exists", ex.Message);
        }

        [Fact]
        public void Login_WhenCredentialsAreValid_ShouldReturnJwtToken()
        {
            // Arrange
            var dbName = Guid.NewGuid().ToString();
            using var context = DbContextHelper.GetInMemoryDbContext(dbName);
            
            context.Roles.Add(new Role { Id = 1, Name = "User" });
            var hashedPassword = BCrypt.Net.BCrypt.HashPassword("Password123!");
            context.Users.Add(new User { Id = 10, Name = "Valid", Email = "valid@example.com", PasswordHash = hashedPassword, RoleId = 1 });
            context.SaveChanges();

            var mockLogger = new Mock<ILogger<AuthService>>();
            var mockActivityService = new Mock<IActivityService>();
            var config = GetMockConfig();

            var authService = new AuthService(context, config, mockLogger.Object, mockActivityService.Object);

            // Act
            var token = authService.Login("valid@example.com", "Password123!");

            // Assert
            Assert.NotNull(token);
            Assert.NotEmpty(token);
        }
    }
}
