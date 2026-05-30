using TaskManagement.API.Services;
using TaskManagement.API.Tests.Helpers;

namespace TaskManagement.API.Tests.Services
{
    public class ActivityServiceTests
    {
        [Fact]
        public async Task LogActivityAsync_ShouldAddActivityToDatabase()
        {
            // Arrange
            var dbName = Guid.NewGuid().ToString();
            using var context = DbContextHelper.GetInMemoryDbContext(dbName);
            var service = new ActivityService(context);

            // Act
            await service.LogActivityAsync("TaskCreated", "New task added", "📝", 1, 100);

            // Assert
            var activities = context.ActivityLogs.ToList();
            Assert.Single(activities);
            Assert.Equal("TaskCreated", activities[0].ActivityType);
            Assert.Equal("New task added", activities[0].Message);
            Assert.Equal(1, activities[0].UserId);
            Assert.Equal(100, activities[0].TaskId);
        }

        [Fact]
        public async Task GetRecentActivitiesAsync_ShouldReturnOrderedActivities()
        {
            // Arrange
            var dbName = Guid.NewGuid().ToString();
            using var context = DbContextHelper.GetInMemoryDbContext(dbName);
            var service = new ActivityService(context);

            await service.LogActivityAsync("First", "First act", "📝");
            await Task.Delay(10); // Ensure timestamp ordering difference
            await service.LogActivityAsync("Second", "Second act", "✅");

            // Act
            var recent = await service.GetRecentActivitiesAsync(10);

            // Assert
            Assert.Equal(2, recent.Count);
            Assert.Equal("Second", recent[0].ActivityType); // Most recent first
            Assert.Equal("First", recent[1].ActivityType);
        }
    }
}
