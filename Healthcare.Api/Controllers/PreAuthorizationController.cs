using Healthcare.Application.DTOs;
using Healthcare.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Healthcare.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Front Desk,Admin")]
    public class PreAuthorizationController : ControllerBase
    {
        private readonly IPreAuthorizationService _preAuthService;

        public PreAuthorizationController(IPreAuthorizationService preAuthService)
        {
            _preAuthService = preAuthService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var list = await _preAuthService.GetAllAsync();
            return Ok(list);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] PreAuthorizationRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _preAuthService.CreateAsync(request);
            if (!result.Success)
            {
                return BadRequest(new { message = result.ErrorMessage });
            }

            return Ok(result.Data);
        }
    }
}
