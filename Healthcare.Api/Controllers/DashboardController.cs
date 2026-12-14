using Healthcare.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Healthcare.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Front Desk,Admin")]
    public class DashboardController : ControllerBase
    {
        private readonly IDashboardService _dashboardService;

        public DashboardController(IDashboardService dashboardService)
        {
            _dashboardService = dashboardService;
        }

        [HttpGet("frontdesk")]
        public async Task<IActionResult> GetFrontDeskSummary()
        {
            var summary = await _dashboardService.GetFrontDeskSummaryAsync();
            return Ok(summary);
        }
    }
}
