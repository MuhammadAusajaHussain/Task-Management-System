namespace TaskManagement.API.Models
{
    public class ActivityLog
    {
        public int Id { get; set; }
        public string ActivityType { get; set; } // e.g., "UserRegistration", "TaskAdded", "DeadlineExceeded"
        public string Message { get; set; }
        public DateTime Timestamp { get; set; }
        public string Icon { get; set; }
        public int? UserId { get; set; }
        public int? TaskId { get; set; }
    }
}
