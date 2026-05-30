using Microsoft.AspNetCore.Mvc;
using TaskManagement.API.Services;
using Microsoft.AspNetCore.Authorization;

namespace TaskManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ActivityController : ControllerBase
    {
        private readonly IActivityService _activityService;

        public ActivityController(IActivityService activityService)
        {
            _activityService = activityService;
        }

        [HttpGet("recent")]
        public async Task<IActionResult> GetRecentActivities()
        {
            var activities = await _activityService.GetRecentActivitiesAsync();
            return Ok(activities);
        }

        [HttpGet]
        public async Task<IActionResult> GetActivities()
        {
            var activities = await _activityService.GetActivitesAsync();
            return Ok(activities);
        }
    }
}
