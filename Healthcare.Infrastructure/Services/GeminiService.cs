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

        public async Task<(bool Success, ExtractedPatientDto? Data, string? ErrorMessage)> ExtractPatientInfoAsync(string inputText)
        {
            string? apiKey = _configuration["Gemini:ApiKey"];

            if (string.IsNullOrWhiteSpace(apiKey))
            {
                return (false, null, "Gemini API key is missing. Please configure 'Gemini:ApiKey' in .NET User Secrets.");
            }

            string prompt =
                "Extract patient information from the text below and return ONLY a valid JSON object. " +
                "Use these exact JSON property names: " +
                "firstName, lastName, dateOfBirth, age, gender, phone, email, address, city, state, postalCode. " +
                "Rules: " +
                "1. Never invent or guess missing information. Use an empty string \"\" if a field is not mentioned. " +
                "2. Format dateOfBirth as YYYY-MM-DD only if an exact date is provided; otherwise leave dateOfBirth as \"\". " +
                "3. If only age is mentioned, put the number in age (for example \"25\") and leave dateOfBirth as \"\". " +
                "4. For gender, normalize to \"Male\", \"Female\", or \"Other\" if mentioned. " +
                "5. Do not include markdown formatting or code fences, return raw JSON only.\n\n" +
                "Patient text:\n" + inputText;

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
                }
            };

            string jsonBody = JsonSerializer.Serialize(requestBody);
            string url = $"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key={apiKey}";

            using var content = new StringContent(jsonBody, Encoding.UTF8, "application/json");
            HttpResponseMessage response = await _httpClient.PostAsync(url, content);
            string responseString = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                return (false, null, $"Gemini API error ({(int)response.StatusCode}): {responseString}");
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
    }
}
