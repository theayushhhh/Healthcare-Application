using System.ComponentModel.DataAnnotations;

namespace Healthcare.Domain.Entities
{
    public class Patient
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(30)]
        public string PatientCode { get; set; } = string.Empty;

        [Required]
        [MaxLength(80)]
        public string FirstName { get; set; } = string.Empty;

        [Required]
        [MaxLength(80)]
        public string LastName { get; set; } = string.Empty;

        [Required]
        public DateTime DateOfBirth { get; set; }

        [Required]
        [MaxLength(20)]
        public string Gender { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string Phone { get; set; } = string.Empty;

        [MaxLength(150)]
        public string? Email { get; set; }

        [Required]
        [MaxLength(250)]
        public string Address { get; set; } = string.Empty;

        [Required]
        [MaxLength(80)]
        public string City { get; set; } = string.Empty;

        [Required]
        [MaxLength(80)]
        public string State { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string PostalCode { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string EmergencyContactName { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string EmergencyContactNumber { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
    }
}
