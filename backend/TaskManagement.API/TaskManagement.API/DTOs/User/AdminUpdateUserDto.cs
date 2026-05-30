namespace TaskManagement.API.DTOs.User
{
    public class AdminUpdateUserDto
    {
        public string Name { get; set; }
        public string Email { get; set; }
        public int RoleId { get; set; }
        public string? Password { get; set; }
    }
}
