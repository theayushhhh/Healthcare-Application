using System;
using System.Collections.Generic;

namespace Healthcare.Domain.Entities;

public partial class SalaryConfig
{
    public int Id { get; set; }

    public decimal BasicPercent { get; set; }

    public decimal HraPercent { get; set; }

    public decimal OtAfterHours { get; set; }

    public decimal OtMultiplier { get; set; }

    public decimal NightAllowance { get; set; }

    public bool PfEnabled { get; set; }

    public decimal PfPercent { get; set; }

    public decimal PfCap { get; set; }

    public bool EsiEnabled { get; set; }

    public decimal EsiPercent { get; set; }

    public decimal EsiLimit { get; set; }

    public bool PtEnabled { get; set; }

    public decimal PtAmount { get; set; }

    public decimal PtMinEarnings { get; set; }

    public bool TdsEnabled { get; set; }

    public decimal StandardDeduction { get; set; }

    public decimal CessPercent { get; set; }
}
