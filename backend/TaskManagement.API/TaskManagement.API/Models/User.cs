using System.Text.Json.Serialization;

namespace TaskManagement.API.Models
{
    public class User
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Email { get; set; }
        
        [JsonIgnore]
        public string PasswordHash { get; set; }

        public int RoleId { get; set; }
        public Role Role { get; set; }

        public DateTime CreatedAt { get; set; }

        public ICollection<TaskItem> CreatedTasks { get; set; }
        public ICollection<TaskItem> AssignedTasks { get; set; }
    }
}
