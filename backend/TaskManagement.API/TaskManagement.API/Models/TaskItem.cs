namespace TaskManagement.API.Models
{
    public class TaskItem
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }

        public string Status { get; set; }
        public string Priority { get; set; }

        public DateTime CreatedAt { get; set; }
        public DateTime? DueDate { get; set; }

        public int CreatedBy { get; set; }
        public User CreatedByUser { get; set; }

        public int AssignedTo { get; set; }
        public User AssignedToUser { get; set; }

        public int? CategoryId { get; set; }
        public Category Category { get; set; }
    }
}