using System;
using System.Collections.Generic;

namespace Healthcare.Domain.Entities;

public partial class PayrollRun
{
    public int Id { get; set; }

    public string Month { get; set; } = null!;

    public string Status { get; set; } = null!;

    public DateTime UpdatedAt { get; set; }
}
