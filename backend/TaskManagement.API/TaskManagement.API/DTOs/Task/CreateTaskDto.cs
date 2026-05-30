namespace TaskManagement.API.DTOs.Task
{
    public class CreateTaskDto
    {
        public string Title { get; set; }
        public string Description { get; set; }
        public string Status { get; set; }
        public string Priority { get; set; }
        
        public DateTime? DueDate { get; set; }

        public int? AssignedTo { get; set; }
        public int? CategoryId { get; set; }
    }
}
