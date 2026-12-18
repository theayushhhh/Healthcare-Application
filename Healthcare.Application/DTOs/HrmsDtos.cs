using System.ComponentModel.DataAnnotations;

namespace Healthcare.Application.DTOs
{
    public class EmployeeRequest
    {
        [Required(ErrorMessage = "Full name is required.")]
        [MinLength(2, ErrorMessage = "Full name must be at least 2 characters.")]
        [MaxLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Department is required.")]
        [MaxLength(60)]
        public string Department { get; set; } = string.Empty;

        [Required(ErrorMessage = "Designation is required.")]
        [MinLength(2, ErrorMessage = "Designation must be at least 2 characters.")]
        [MaxLength(80)]
        public string Designation { get; set; } = string.Empty;

        [Required(ErrorMessage = "Shift is required.")]
        public string Shift { get; set; } = "Day";

        [Range(1000, 10000000, ErrorMessage = "Monthly gross salary must be greater than 0.")]
        public decimal MonthlyGross { get; set; }
    }

    public class RegularizeAttendanceRequest
    {
        public int EmployeeId { get; set; }
        public DateTime Date { get; set; }

        [Required]
        public string Status { get; set; } = "P";
    }

    public class ImportAttendanceRow
    {
        public string EmpCode { get; set; } = string.Empty;
        public string Date { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
    }

    public class CreateLeaveRequest
    {
        [Required(ErrorMessage = "Please select an employee.")]
        public int EmployeeId { get; set; }

        [Required(ErrorMessage = "Leave type is required.")]
        public string LeaveType { get; set; } = "Casual";

        [Required(ErrorMessage = "From date is required.")]
        public DateTime FromDate { get; set; }

        [Required(ErrorMessage = "To date is required.")]
        public DateTime ToDate { get; set; }

        [Required(ErrorMessage = "Reason is required.")]
        [MinLength(3, ErrorMessage = "Reason must be at least 3 characters.")]
        [MaxLength(250)]
        public string Reason { get; set; } = string.Empty;
    }

    public class LeaveDecisionRequest
    {
        public bool Approve { get; set; }
    }

    public class SalaryConfigRequest
    {
        [Range(0, 100)]
        public decimal BasicPercent { get; set; }
        [Range(0, 100)]
        public decimal HraPercent { get; set; }
        [Range(1, 24)]
        public decimal OtAfterHours { get; set; }
        [Range(0, 10)]
        public decimal OtMultiplier { get; set; }
        [Range(0, 50000)]
        public decimal NightAllowance { get; set; }

        public bool PfEnabled { get; set; }
        [Range(0, 100)]
        public decimal PfPercent { get; set; }
        [Range(0, 100000)]
        public decimal PfCap { get; set; }

        public bool EsiEnabled { get; set; }
        [Range(0, 100)]
        public decimal EsiPercent { get; set; }
        [Range(0, 500000)]
        public decimal EsiLimit { get; set; }

        public bool PtEnabled { get; set; }
        [Range(0, 10000)]
        public decimal PtAmount { get; set; }
        [Range(0, 500000)]
        public decimal PtMinEarnings { get; set; }

        public bool TdsEnabled { get; set; }
        [Range(0, 1000000)]
        public decimal StandardDeduction { get; set; }
        [Range(0, 100)]
        public decimal CessPercent { get; set; }
    }

    public class SalaryComponentRequest
    {
        [Required(ErrorMessage = "Component name is required.")]
        [MinLength(2, ErrorMessage = "Component name must be at least 2 characters.")]
        [MaxLength(80)]
        public string Name { get; set; } = string.Empty;

        [Required]
        public string Type { get; set; } = "E";

        [Required]
        public string Mode { get; set; } = "fix";

        [Range(0.01, 10000000, ErrorMessage = "Value must be greater than 0.")]
        public decimal Value { get; set; }
    }

    public class PayrollStatusRequest
    {
        [Required]
        public string Month { get; set; } = string.Empty;

        [Required]
        public string Status { get; set; } = "draft";
    }

    public class PunchRequest
    {
        [Required]
        public string Action { get; set; } = "in";
    }
}
