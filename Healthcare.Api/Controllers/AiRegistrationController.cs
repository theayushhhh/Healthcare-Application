using Healthcare.Application.DTOs;
using Healthcare.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Healthcare.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Front Desk,Admin")]
    public class AiRegistrationController : ControllerBase
    {
        private readonly IGeminiService _geminiService;

        public AiRegistrationController(IGeminiService geminiService)
        {
            _geminiService = geminiService;
        }

        [HttpPost("extract")]
        public async Task<IActionResult> Extract([FromBody] AiExtractRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _geminiService.ExtractPatientInfoAsync(request.Text);
            if (!result.Success)
            {
                return BadRequest(new { message = result.ErrorMessage });
            }

            return Ok(result.Data);
        }
    }
}
