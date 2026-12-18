using System;
using System.Collections.Generic;

namespace Healthcare.Domain.Entities;

public partial class Patient
{
    public int Id { get; set; }

    public string PatientCode { get; set; } = null!;

    public string FirstName { get; set; } = null!;

    public string LastName { get; set; } = null!;

    public DateTime DateOfBirth { get; set; }

    public string Gender { get; set; } = null!;

    public string Phone { get; set; } = null!;

    public string? Email { get; set; }

    public string Address { get; set; } = null!;

    public string City { get; set; } = null!;

    public string State { get; set; } = null!;

    public string PostalCode { get; set; } = null!;

    public string EmergencyContactName { get; set; } = null!;

    public string EmergencyContactNumber { get; set; } = null!;

    public DateTime CreatedAt { get; set; }

    public DateTime? UpdatedAt { get; set; }

    public virtual ICollection<Appointment> Appointments { get; set; } = new List<Appointment>();

    public virtual ICollection<PreAuthorization> PreAuthorizations { get; set; } = new List<PreAuthorization>();
}
