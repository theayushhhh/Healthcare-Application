using System.ComponentModel.DataAnnotations;

namespace Healthcare.Domain.Entities
{
    public class PreAuthorization
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(30)]
        public string RequestNumber { get; set; } = string.Empty;

        public int PatientId { get; set; }
        public Patient? Patient { get; set; }

        [Required]
        [MaxLength(120)]
        public string InsuranceProvider { get; set; } = string.Empty;

        [Required]
        [MaxLength(80)]
        public string PolicyNumber { get; set; } = string.Empty;

        [Required]
        [MaxLength(80)]
        public string MemberId { get; set; } = string.Empty;

        [Required]
        [MaxLength(500)]
        public string DiagnosisInformation { get; set; } = string.Empty;

        [Required]
        [MaxLength(300)]
        public string RequestedProcedure { get; set; } = string.Empty;

        [MaxLength(500)]
        public string? AdditionalNotes { get; set; }

        [Required]
        [MaxLength(30)]
        public string Status { get; set; } = "Pending";

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
