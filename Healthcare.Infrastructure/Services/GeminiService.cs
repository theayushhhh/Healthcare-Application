using System.Text;
using System.Text.Json;
using Healthcare.Application.DTOs;
using Healthcare.Application.Interfaces;
using Microsoft.Extensions.Configuration;

namespace Healthcare.Infrastructure.Services
{
    public class GeminiService : IGeminiService
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _configuration;

        public GeminiService(HttpClient httpClient, IConfiguration configuration)
        {
            _httpClient = httpClient;
            _configuration = configuration;
        }

        public async Task<(bool Success, ExtractedPatientDto? Data, string? ErrorMessage)> ExtractPatientInfoAsync(
            string? inputText,
            string? imageBase64 = null,
            string? imageMimeType = null)
        {
            string? apiKey = _configuration["Gemini:ApiKey"];

            if (string.IsNullOrWhiteSpace(apiKey))
            {
                return (false, null, "Gemini API key is missing. Please configure 'Gemini:ApiKey' in .NET User Secrets.");
            }

            string prompt =
                "Extract patient information from the provided text and/or document image (such as Aadhaar card, PAN card, or medical slip) and return ONLY a valid JSON object. " +
                "Use these exact JSON property names: " +
                "firstName, lastName, dateOfBirth, age, gender, phone, email, address, city, state, postalCode. " +
                "Rules: " +
                "1. Never invent or guess missing information. Use an empty string \"\" if a field is not visible or not mentioned. " +
                "2. Format dateOfBirth as YYYY-MM-DD only if an exact date of birth is provided; otherwise leave dateOfBirth as \"\". " +
                "3. If only age or birth year is mentioned without full date, put age in age and leave dateOfBirth as \"\". " +
                "4. For gender, normalize to \"Male\", \"Female\", or \"Other\" if visible. " +
                "5. Do not include markdown formatting or code fences, return raw JSON only.";

            if (!string.IsNullOrWhiteSpace(inputText))
            {
                prompt += "\n\nPatient text:\n" + inputText;
            }

            var parts = new List<object>
            {
                new { text = prompt }
            };

            if (!string.IsNullOrWhiteSpace(imageBase64))
            {
                string mimeType = string.IsNullOrWhiteSpace(imageMimeType) ? "image/jpeg" : imageMimeType;
                parts.Add(new
                {
                    inline_data = new
                    {
                        mime_type = mimeType,
                        data = imageBase64
                    }
                });
            }

            var requestBody = new
            {
                contents = new[]
                {
                    new { parts }
                }
            };

            string jsonBody = JsonSerializer.Serialize(requestBody);
            string[] models = new[] { "gemini-3.5-flash-lite", "gemini-2.5-flash" };
            HttpResponseMessage? response = null;
            string responseString = string.Empty;

            foreach (string model in models)
            {
                string url = $"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={apiKey}";
                using var content = new StringContent(jsonBody, Encoding.UTF8, "application/json");
                response = await _httpClient.PostAsync(url, content);
                responseString = await response.Content.ReadAsStringAsync();

                if (response.IsSuccessStatusCode)
                {
                    break;
                }

                if ((int)response.StatusCode != 503 && (int)response.StatusCode != 429)
                {
                    break;
                }
            }

            if (response == null || !response.IsSuccessStatusCode)
            {
                int code = response == null ? 500 : (int)response.StatusCode;
                return (false, null, $"Gemini API error ({code}): {responseString}");
            }

            try
            {
                using JsonDocument doc = JsonDocument.Parse(responseString);
                string? rawText = doc.RootElement
                    .GetProperty("candidates")[0]
                    .GetProperty("content")
                    .GetProperty("parts")[0]
                    .GetProperty("text")
                    .GetString();

                if (string.IsNullOrWhiteSpace(rawText))
                {
                    return (false, null, "Gemini returned an empty response.");
                }

                string cleanedJson = rawText.Trim();
                if (cleanedJson.StartsWith("```json"))
                {
                    cleanedJson = cleanedJson.Substring(7);
                }
                else if (cleanedJson.StartsWith("```"))
                {
                    cleanedJson = cleanedJson.Substring(3);
                }
                if (cleanedJson.EndsWith("```"))
                {
                    cleanedJson = cleanedJson.Substring(0, cleanedJson.Length - 3);
                }
                cleanedJson = cleanedJson.Trim();

                var options = new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                };

                ExtractedPatientDto? extracted = JsonSerializer.Deserialize<ExtractedPatientDto>(cleanedJson, options);
                if (extracted == null)
                {
                    return (false, null, "Could not read structured patient data from Gemini response.");
                }

                return (true, extracted, null);
            }
            catch (Exception ex)
            {
                return (false, null, "Failed to parse Gemini response: " + ex.Message);
            }
        }

        public async Task<(bool Success, string? RawText, string? ErrorMessage)> AskGeminiAsync(string prompt)
        {
            string? apiKey = _configuration["Gemini:ApiKey"];

            if (string.IsNullOrWhiteSpace(apiKey))
            {
                return (false, null, "Gemini API key is missing. Please configure 'Gemini:ApiKey' in .NET User Secrets.");
            }

            var requestBody = new
            {
                contents = new[]
                {
                    new
                    {
                        parts = new[]
                        {
                            new { text = prompt }
                        }
                    }
                },
                generationConfig = new
                {
                    temperature = 0.2,
                    maxOutputTokens = 400,
                    responseMimeType = "application/json"
                }
            };

            string jsonBody = JsonSerializer.Serialize(requestBody);
            string[] models = new[] { "gemini-3.5-flash-lite", "gemini-2.5-flash" };
            HttpResponseMessage? response = null;
            string responseString = string.Empty;

            foreach (string model in models)
            {
                string url = $"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={apiKey}";
                using var content = new StringContent(jsonBody, Encoding.UTF8, "application/json");
                response = await _httpClient.PostAsync(url, content);
                responseString = await response.Content.ReadAsStringAsync();

                if (response.IsSuccessStatusCode)
                {
                    break;
                }

                if ((int)response.StatusCode != 503 && (int)response.StatusCode != 429)
                {
                    break;
                }
            }

            if (response == null || !response.IsSuccessStatusCode)
            {
                int code = response == null ? 500 : (int)response.StatusCode;
                return (false, null, $"Gemini API error ({code}): {responseString}");
            }

            try
            {
                using JsonDocument doc = JsonDocument.Parse(responseString);
                string? rawText = doc.RootElement
                    .GetProperty("candidates")[0]
                    .GetProperty("content")
                    .GetProperty("parts")[0]
                    .GetProperty("text")
                    .GetString();

                if (string.IsNullOrWhiteSpace(rawText))
                {
                    return (false, null, "Gemini returned an empty response.");
                }

                return (true, rawText.Trim(), null);
            }
            catch (Exception ex)
            {
                return (false, null, "Failed to parse Gemini response: " + ex.Message);
            }
        }
    }
}
