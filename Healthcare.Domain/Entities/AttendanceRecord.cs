using System;
using System.Collections.Generic;

namespace Healthcare.Domain.Entities;

public partial class AttendanceRecord
{
    public int Id { get; set; }

    public int EmployeeId { get; set; }

    public DateTime Date { get; set; }

    public string Status { get; set; } = null!;

    public string? InTime { get; set; }

    public string? OutTime { get; set; }

    public decimal HoursWorked { get; set; }

    public bool IsLate { get; set; }

    public bool IsManualOverride { get; set; }

    public virtual Employee Employee { get; set; } = null!;
}
