IF NOT EXISTS (SELECT 1 FROM [hc].[Employees] WHERE [EmpCode] = N'A101')
BEGIN
    INSERT INTO [hc].[Employees] ([EmpCode], [FullName], [Department], [Designation], [Shift], [MonthlyGross])
    VALUES (N'A101', N'Ayush Thakur', N'Admin', N'System Administrator', N'Day', 65000);
END;
GO

IF NOT EXISTS (SELECT 1 FROM [hc].[Employees] WHERE [EmpCode] = N'F101')
BEGIN
    INSERT INTO [hc].[Employees] ([EmpCode], [FullName], [Department], [Designation], [Shift], [MonthlyGross])
    VALUES (N'F101', N'Front Desk', N'Support', N'Front Desk Coordinator', N'Day', 38000);
END;
GO

IF NOT EXISTS (SELECT 1 FROM [hc].[SalaryConfigs])
BEGIN
    INSERT INTO [hc].[SalaryConfigs] (
        [BasicPercent], [HraPercent], [OtAfterHours], [OtMultiplier], [NightAllowance],
        [PfEnabled], [PfPercent], [PfCap],
        [EsiEnabled], [EsiPercent], [EsiLimit],
        [PtEnabled], [PtAmount], [PtMinEarnings],
        [TdsEnabled], [StandardDeduction], [CessPercent]
    )
    VALUES (50, 20, 9, 2, 300, 1, 12, 1800, 1, 0.75, 21000, 1, 200, 15000, 1, 75000, 4);
END;
GO

IF NOT EXISTS (SELECT 1 FROM [hc].[SalaryComponents])
BEGIN
    INSERT INTO [hc].[SalaryComponents] ([Name], [Type], [Mode], [Value])
    VALUES
        (N'Medical Allowance', N'E', N'fix', 1500),
        (N'Conveyance Allowance', N'E', N'fix', 1600),
        (N'Staff Welfare', N'D', N'fix', 250);
END;
GO

IF NOT EXISTS (SELECT 1 FROM [hc].[PayrollRuns] WHERE [Month] = N'2026-12')
BEGIN
    INSERT INTO [hc].[PayrollRuns] ([Month], [Status])
    VALUES (N'2026-12', N'draft');
END;
GO

CREATE OR ALTER FUNCTION [hc].[fn_CalculateLopDays] (
    @AbsentDays INT,
    @HalfDays   INT
)
RETURNS DECIMAL(5, 2)
AS
BEGIN
    RETURN CAST(@AbsentDays AS DECIMAL(5, 2)) + (CAST(@HalfDays AS DECIMAL(5, 2)) * 0.5);
END;
GO

CREATE OR ALTER PROCEDURE [hc].[sp_GetHrmsMonthlySummary]
    @PayMonth CHAR(7)
AS
BEGIN
    SELECT
        e.[EmpCode],
        e.[FullName],
        e.[Department],
        SUM(CASE WHEN a.[Status] = N'P' THEN 1 ELSE 0 END) AS PresentDays,
        SUM(CASE WHEN a.[Status] = N'L' THEN 1 ELSE 0 END) AS PaidLeaveDays,
        SUM(CASE WHEN a.[Status] = N'A' THEN 1 ELSE 0 END) AS AbsentDays,
        SUM(CASE WHEN a.[Status] = N'H' THEN 1 ELSE 0 END) AS HalfDays,
        [hc].[fn_CalculateLopDays](
            SUM(CASE WHEN a.[Status] = N'A' THEN 1 ELSE 0 END),
            SUM(CASE WHEN a.[Status] = N'H' THEN 1 ELSE 0 END)
        ) AS LopDays
    FROM [hc].[Employees] e
    LEFT JOIN [hc].[AttendanceRecords] a
        ON e.[Id] = a.[EmployeeId]
        AND CONVERT(CHAR(7), a.[Date], 120) = @PayMonth
    GROUP BY e.[EmpCode], e.[FullName], e.[Department]
    ORDER BY e.[EmpCode];
END;
GO

EXEC [hc].[sp_GetHrmsMonthlySummary] @PayMonth = '2026-12';
GO

CREATE OR ALTER PROCEDURE [hc].[sp_GetPendingLeaves]
AS
BEGIN
    SELECT
        l.[Id],
        e.[EmpCode],
        e.[FullName],
        e.[Department],
        l.[LeaveType],
        l.[FromDate],
        l.[ToDate],
        l.[Reason],
        l.[Status],
        l.[CreatedAt]
    FROM [hc].[LeaveRequests] l
    INNER JOIN [hc].[Employees] e ON l.[EmployeeId] = e.[Id]
    WHERE l.[Status] IN (N'Pending', N'Withdraw Pending')
    ORDER BY l.[Id] DESC;
END;
GO

EXEC [hc].[sp_GetPendingLeaves];
GO

SELECT
    l.[Id],
    e.[EmpCode],
    e.[FullName],
    l.[LeaveType],
    l.[FromDate],
    l.[ToDate],
    l.[Status]
FROM [hc].[LeaveRequests] l
INNER JOIN [hc].[Employees] e ON l.[EmployeeId] = e.[Id]
ORDER BY l.[Id] DESC;
GO
