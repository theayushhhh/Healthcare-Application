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
            if (string.IsNullOrWhiteSpace(request.Text) && string.IsNullOrWhiteSpace(request.ImageBase64))
            {
                return BadRequest(new { message = "Please provide patient text or upload an ID image (Aadhaar, PAN, etc.)." });
            }

            var result = await _geminiService.ExtractPatientInfoAsync(
                request.Text,
                request.ImageBase64,
                request.ImageMimeType);

            if (!result.Success)
            {
                return BadRequest(new { message = result.ErrorMessage });
            }

            return Ok(result.Data);
        }
    }
}
