using System;
using System.Collections.Generic;

namespace Healthcare.Domain.Entities;

public partial class Employee
{
    public int Id { get; set; }

    public string EmpCode { get; set; } = null!;

    public string FullName { get; set; } = null!;

    public string Department { get; set; } = null!;

    public string Designation { get; set; } = null!;

    public string Shift { get; set; } = null!;

    public decimal MonthlyGross { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual ICollection<AttendanceRecord> AttendanceRecords { get; set; } = new List<AttendanceRecord>();

    public virtual ICollection<LeaveRequest> LeaveRequests { get; set; } = new List<LeaveRequest>();
}
