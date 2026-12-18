using System;
using System.Collections.Generic;

namespace Healthcare.Domain.Entities;

public partial class PreAuthorization
{
    public int Id { get; set; }

    public string RequestNumber { get; set; } = null!;

    public int PatientId { get; set; }

    public string InsuranceProvider { get; set; } = null!;

    public string PolicyNumber { get; set; } = null!;

    public string MemberId { get; set; } = null!;

    public string DiagnosisInformation { get; set; } = null!;

    public string RequestedProcedure { get; set; } = null!;

    public string? AdditionalNotes { get; set; }

    public string Status { get; set; } = null!;

    public DateTime CreatedAt { get; set; }

    public virtual Patient Patient { get; set; } = null!;
}
