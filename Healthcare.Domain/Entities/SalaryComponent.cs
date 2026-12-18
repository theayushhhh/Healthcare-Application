using System;
using System.Collections.Generic;

namespace Healthcare.Domain.Entities;

public partial class SalaryComponent
{
    public int Id { get; set; }

    public string Name { get; set; } = null!;

    public string Type { get; set; } = null!;

    public string Mode { get; set; } = null!;

    public decimal Value { get; set; }
}
