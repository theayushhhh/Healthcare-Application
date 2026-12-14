using System.ComponentModel.DataAnnotations;

namespace Healthcare.Application.DTOs
{
    public class LoginRequest
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string Password { get; set; } = string.Empty;
    }

    public class LoginResponse
    {
        public string Token { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
    }

    public class PatientRequest
    {
        [Required(ErrorMessage = "First name is required.")]
        [MaxLength(80)]
        public string FirstName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Last name is required.")]
        [MaxLength(80)]
        public string LastName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Date of birth is required.")]
        public DateTime DateOfBirth { get; set; }

        [Required(ErrorMessage = "Gender is required.")]
        [MaxLength(20)]
        public string Gender { get; set; } = string.Empty;

        [Required(ErrorMessage = "Phone number is required.")]
        [MaxLength(20)]
        public string Phone { get; set; } = string.Empty;

        [EmailAddress(ErrorMessage = "Please enter a valid email address.")]
        [MaxLength(150)]
        public string? Email { get; set; }

        [Required(ErrorMessage = "Address is required.")]
        [MaxLength(250)]
        public string Address { get; set; } = string.Empty;

        [Required(ErrorMessage = "City is required.")]
        [MaxLength(80)]
        public string City { get; set; } = string.Empty;

        [Required(ErrorMessage = "State is required.")]
        [MaxLength(80)]
        public string State { get; set; } = string.Empty;

        [Required(ErrorMessage = "Postal code is required.")]
        [MaxLength(20)]
        public string PostalCode { get; set; } = string.Empty;

        [Required(ErrorMessage = "Emergency contact name is required.")]
        [MaxLength(100)]
        public string EmergencyContactName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Emergency contact number is required.")]
        [MaxLength(20)]
        public string EmergencyContactNumber { get; set; } = string.Empty;
    }

    public class AiExtractRequest
    {
        [Required(ErrorMessage = "Please enter patient details text.")]
        public string Text { get; set; } = string.Empty;
    }

    public class ExtractedPatientDto
    {
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string DateOfBirth { get; set; } = string.Empty;
        public string Age { get; set; } = string.Empty;
        public string Gender { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string State { get; set; } = string.Empty;
        public string PostalCode { get; set; } = string.Empty;
    }

    public class PreAuthorizationRequest
    {
        [Required(ErrorMessage = "Please select a patient.")]
        public int PatientId { get; set; }

        [Required(ErrorMessage = "Insurance provider is required.")]
        [MaxLength(120)]
        public string InsuranceProvider { get; set; } = string.Empty;

        [Required(ErrorMessage = "Policy number is required.")]
        [MaxLength(80)]
        public string PolicyNumber { get; set; } = string.Empty;

        [Required(ErrorMessage = "Member ID is required.")]
        [MaxLength(80)]
        public string MemberId { get; set; } = string.Empty;

        [Required(ErrorMessage = "Diagnosis information is required.")]
        [MaxLength(500)]
        public string DiagnosisInformation { get; set; } = string.Empty;

        [Required(ErrorMessage = "Requested procedure is required.")]
        [MaxLength(300)]
        public string RequestedProcedure { get; set; } = string.Empty;

        [MaxLength(500)]
        public string? AdditionalNotes { get; set; }
    }

    public class PreAuthorizationDto
    {
        public int Id { get; set; }
        public string RequestNumber { get; set; } = string.Empty;
        public int PatientId { get; set; }
        public string PatientCode { get; set; } = string.Empty;
        public string PatientName { get; set; } = string.Empty;
        public string InsuranceProvider { get; set; } = string.Empty;
        public string PolicyNumber { get; set; } = string.Empty;
        public string MemberId { get; set; } = string.Empty;
        public string DiagnosisInformation { get; set; } = string.Empty;
        public string RequestedProcedure { get; set; } = string.Empty;
        public string? AdditionalNotes { get; set; }
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    public class RecentPatientDto
    {
        public int Id { get; set; }
        public string PatientCode { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Gender { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    public class RecentPreAuthDto
    {
        public int Id { get; set; }
        public string RequestNumber { get; set; } = string.Empty;
        public string PatientName { get; set; } = string.Empty;
        public string InsuranceProvider { get; set; } = string.Empty;
        public string RequestedProcedure { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    public class FrontDeskDashboardDto
    {
        public int TotalPatients { get; set; }
        public int TodaysRegistrations { get; set; }
        public int TotalPreAuthorizations { get; set; }
        public int PendingPreAuthorizations { get; set; }
        public List<RecentPatientDto> RecentPatients { get; set; } = new();
        public List<RecentPreAuthDto> RecentPreAuths { get; set; } = new();
    }
}
