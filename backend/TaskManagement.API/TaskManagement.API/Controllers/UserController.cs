using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TaskManagement.API.DTOs.User;
using TaskManagement.API.Models;
using TaskManagement.API.Services;

namespace TaskManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class UserController : ControllerBase
    {
        private readonly UserService _userService;
        
        public UserController(UserService userService)
        {
            _userService = userService;
        }

        // Admin: Get All Users
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public IActionResult GetUsers()
        {
            var currentUserId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier).Value);
            var users = _userService.GetAllUsers(currentUserId);

            return Ok(users);
        }

        // Admin: Get user detail
        [HttpGet("{id}")]
        [Authorize(Roles = "Admin")]
        public IActionResult GetUser(int id)
        {
            var user = _userService.GetUserById(id);
            if (user == null)
            {
                return NotFound();
            }

            return Ok(user);
        }

        // Admin: Create user
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateUser(CreateUserDto dto)
        {
            var user = new User
            {
                Name = dto.Name,
                Email = dto.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                RoleId = dto.RoleId,
                CreatedAt = DateTime.Now
            };

            var created = await _userService.CreateUser(user);

            return Ok(created);
        }

        // Admin: Update any user
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public IActionResult UpdateUser(int id, AdminUpdateUserDto dto)
        {
            var success = _userService.AdminUpdateUser(id, dto.Name, dto.Email, dto.RoleId, dto.Password);

            if (!success) return NotFound();

            return Ok("User updated by admin");
        }

        // Admin: Delete any user
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public IActionResult DeleteUser(int id)
        {
            if (id == int.Parse(User.FindFirst(ClaimTypes.NameIdentifier).Value))
            {
                return BadRequest("Admin cannot delete themselves");
            }

            try
            {
                var adminId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier).Value);
                var success = _userService.DeleteUser(id, adminId);
                if (!success) return NotFound();
                return Ok("User deleted and their tasks were reassigned to you.");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        // User: Get own profile
        [HttpGet("profile")]
        public IActionResult GetProfile()
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier).Value);
            var user = _userService.GetUserById(userId);

            return Ok(user);
        }

        // User: Update own profile
        [HttpPut("profile")]
        public IActionResult UpdateProfile(UpdateUserDto dto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier).Value);

            var success = _userService.UpdateUser(userId, dto.Name, dto.Email, dto.Password);

            if (!success) return NotFound();

            return Ok("Profile updated");
        }
    }
}
