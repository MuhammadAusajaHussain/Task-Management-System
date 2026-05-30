using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using System.Threading.Tasks;
using TaskManagement.API.DTOs.Task;
using TaskManagement.API.Models;
using TaskManagement.API.Services;

namespace TaskManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TaskController : ControllerBase
    {
        private readonly TaskService _taskService;
        
        public TaskController(TaskService taskService)
        {
            _taskService = taskService;
        }

        // Getting Tasks (Admin sees all tasks, User sees their own)
        [HttpGet]
        public IActionResult GetTasks()
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier).Value);
            var role = User.FindFirst(ClaimTypes.Role).Value;

            if (role == "Admin")
            {
                return Ok(_taskService.GetAllTasks());
            }

            return Ok(_taskService.GetTasksByUser(userId));
        }

        // Get Task by Id
        [HttpGet("{id}")]
        public IActionResult GetTask(int id)
        {
            var task = _taskService.GetTaskById(id);

            if (task == null)
            {
                return NotFound();
            }

            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier).Value);
            var role = User.FindFirst(ClaimTypes.Role).Value;

            if (role != "Admin" && task.AssignedTo != userId)
            {
                return Forbid();
            }

            return Ok(task);
        }

        // Create Task
        [HttpPost]
        public async Task<IActionResult> CreateTask(CreateTaskDto dto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier).Value);

            if (dto.DueDate.HasValue && dto.DueDate.Value <= DateTime.Now)
            {
                return BadRequest("Due date must be in the future");
            }

            var validStatuses = new[] { "Pending", "InProgress", "Completed" };

            if (!validStatuses.Contains(dto.Status))
            {
                return BadRequest("Invalid status");
            }

            var validPriority = new[] { "Low", "Medium", "High" };

            if (!validPriority.Contains(dto.Priority))
            {
                return BadRequest("Invalid priority");
            }

            var task = new TaskItem
            {
                Title = dto.Title,
                Description = dto.Description,
                Status = dto.Status,
                Priority = dto.Priority,
                DueDate = dto.DueDate,
                AssignedTo = dto.AssignedTo ?? 0,
                CategoryId = dto.CategoryId,
                CreatedBy = userId,
                CreatedAt = DateTime.Now
            };

            var created = await _taskService.CreateTask(task);
            return Ok(created);
        }

        // Update Task
        [HttpPut("{id}")]
        public IActionResult UpdateTask(int id, UpdateTaskDto dto)
        {
            var existing = _taskService.GetTaskById(id);

            if (existing == null)
            {
                return NotFound();
            }

            if (dto.DueDate.HasValue && dto.DueDate.Value <= DateTime.Now)
            {
                return BadRequest("Due date must be in the future");
            }

            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier).Value);
            var role = User.FindFirst(ClaimTypes.Role).Value;

            if (role != "Admin" && existing.CreatedBy != userId)
            {
                return Forbid();
            }

            var validStatuses = new[] { "Pending", "InProgress", "Completed" };

            if (!validStatuses.Contains(dto.Status))
            {
                return BadRequest("Invalid status");
            }

            var validPriority = new[] { "Low", "Medium", "High" };

            if (!validPriority.Contains(dto.Priority))
            {
                return BadRequest("Invalid priority");
            }

            existing.Title = dto.Title;
            existing.Description = dto.Description;
            existing.Status = dto.Status;
            existing.Priority = dto.Priority;
            existing.DueDate = dto.DueDate;
            existing.AssignedTo = dto.AssignedTo ?? existing.AssignedTo;
            existing.CategoryId = dto.CategoryId;

            var success = _taskService.UpdateTask(existing, userId, role);

            if (!success)
            {
                return BadRequest();
            }

            return Ok(existing);
        }
        [HttpDelete("{id}")]
        public IActionResult DeleteTask(int id)
        {
            var task = _taskService.GetTaskById(id);
            if (task == null) return NotFound();

            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier).Value);
            var role = User.FindFirst(ClaimTypes.Role).Value;

            var success = _taskService.DeleteTask(id, userId, role);

            if (!success)
                return Forbid(); // or NotFound() depending on preference

            return Ok("Task deleted");

        }

        // Retrieving Task Stats
        [HttpGet("stats")]
        public IActionResult GetStats()
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier).Value);
            var role = User.FindFirst(ClaimTypes.Role).Value;

            var stats = _taskService.GetTaskStats(userId, role);

            return Ok(stats);
        }

        [HttpPost("{id}/complete")]
        public async Task<IActionResult> CompleteTask(int id)
        {
            try
            {
                var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier).Value);
                var success = await _taskService.CompleteTaskAsync(id, userId);

                if (!success) return BadRequest("Unable to complete task. Ensure it is assigned to you.");

                return Ok("Notification sent to admin for review. Task status will be updated upon admin approval.");
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }
    }
}
