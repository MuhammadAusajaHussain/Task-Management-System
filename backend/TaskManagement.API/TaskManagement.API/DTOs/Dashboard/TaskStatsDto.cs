namespace TaskManagement.API.DTOs.Dashboard
{
    public class TaskStatsDto
    {
        public int Pending { get; set; }
        public int InProgress { get; set; }
        public int Completed { get; set; }
    }
}
