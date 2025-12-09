using FoodFinderAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FoodFinderAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize] // User must be logged in
    public class AIController : ControllerBase
    {
        private readonly IAIService _aiService;

        public AIController(IAIService aiService)
        {
            _aiService = aiService;
        }

        [HttpPost("ask")]
        public async Task<ActionResult<string>> Ask([FromBody] AskRequest request)
        {
            // Get user ID from JWT token
            var userId = uint.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier).Value);

            var response = await _aiService.ProcessUserQuery(request.Message, userId);

            return Ok(new { response });
        }
    }

    public class AskRequest
    {
        public string Message { get; set; }
    }
}