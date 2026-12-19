IF SCHEMA_ID(N'hc') IS NULL
BEGIN
    EXEC(N'CREATE SCHEMA [hc]');
END;
GO

IF OBJECT_ID(N'[hc].[Employees]', N'U') IS NULL
BEGIN
    CREATE TABLE [hc].[Employees] (
        [Id]           INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [EmpCode]      NVARCHAR(20) NOT NULL UNIQUE,
        [FullName]     NVARCHAR(100) NOT NULL,
        [Department]   NVARCHAR(60) NOT NULL,
        [Designation]  NVARCHAR(80) NOT NULL,
        [Shift]        NVARCHAR(20) NOT NULL DEFAULT N'Day' CHECK ([Shift] IN (N'Day', N'Night')),
        [MonthlyGross] DECIMAL(18, 2) NOT NULL CHECK ([MonthlyGross] > 0),
        [CreatedAt]    DATETIME2 NOT NULL DEFAULT GETUTCDATE()
    );
END;
GO

IF OBJECT_ID(N'[hc].[AttendanceRecords]', N'U') IS NULL
BEGIN
    CREATE TABLE [hc].[AttendanceRecords] (
        [Id]               INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [EmployeeId]       INT NOT NULL,
        [Date]             DATETIME2 NOT NULL,
        [Status]           NVARCHAR(10) NOT NULL CHECK ([Status] IN (N'P', N'A', N'H', N'L', N'WO', N'HO', N'F')),
        [InTime]           NVARCHAR(10) NULL,
        [OutTime]          NVARCHAR(10) NULL,
        [HoursWorked]      DECIMAL(6, 2) NOT NULL DEFAULT 0,
        [IsLate]           BIT NOT NULL DEFAULT 0,
        [IsManualOverride] BIT NOT NULL DEFAULT 0,
        CONSTRAINT [FK_AttendanceRecords_Employees] FOREIGN KEY ([EmployeeId]) REFERENCES [hc].[Employees]([Id]) ON DELETE CASCADE,
        CONSTRAINT [UQ_Attendance_Emp_Date] UNIQUE ([EmployeeId], [Date])
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_AttendanceRecords_Date' AND object_id = OBJECT_ID(N'[hc].[AttendanceRecords]'))
BEGIN
    CREATE INDEX [IX_AttendanceRecords_Date] ON [hc].[AttendanceRecords] ([Date] DESC);
END;
GO

IF OBJECT_ID(N'[hc].[LeaveRequests]', N'U') IS NULL
BEGIN
    CREATE TABLE [hc].[LeaveRequests] (
        [Id]         INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [EmployeeId] INT NOT NULL,
        [LeaveType]  NVARCHAR(30) NOT NULL CHECK ([LeaveType] IN (N'Sick', N'Casual', N'Earned', N'Unpaid')),
        [FromDate]   DATETIME2 NOT NULL,
        [ToDate]     DATETIME2 NOT NULL,
        [Reason]     NVARCHAR(250) NOT NULL,
        [Status]     NVARCHAR(20) NOT NULL DEFAULT N'Pending' CHECK ([Status] IN (N'Pending', N'Approved', N'Rejected', N'Withdraw Pending', N'Withdrawn')),
        [CreatedAt]  DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        CONSTRAINT [FK_LeaveRequests_Employees] FOREIGN KEY ([EmployeeId]) REFERENCES [hc].[Employees]([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_LeaveRequests_Employee_Status' AND object_id = OBJECT_ID(N'[hc].[LeaveRequests]'))
BEGIN
    CREATE INDEX [IX_LeaveRequests_Employee_Status] ON [hc].[LeaveRequests] ([EmployeeId], [Status]);
END;
GO

IF OBJECT_ID(N'[hc].[SalaryConfigs]', N'U') IS NULL
BEGIN
    CREATE TABLE [hc].[SalaryConfigs] (
        [Id]                INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [BasicPercent]      DECIMAL(6, 2) NOT NULL DEFAULT 50,
        [HraPercent]        DECIMAL(6, 2) NOT NULL DEFAULT 20,
        [OtAfterHours]      DECIMAL(6, 2) NOT NULL DEFAULT 9,
        [OtMultiplier]      DECIMAL(6, 2) NOT NULL DEFAULT 2,
        [NightAllowance]    DECIMAL(10, 2) NOT NULL DEFAULT 300,
        [PfEnabled]         BIT NOT NULL DEFAULT 1,
        [PfPercent]         DECIMAL(6, 2) NOT NULL DEFAULT 12,
        [PfCap]             DECIMAL(10, 2) NOT NULL DEFAULT 1800,
        [EsiEnabled]        BIT NOT NULL DEFAULT 1,
        [EsiPercent]        DECIMAL(6, 2) NOT NULL DEFAULT 0.75,
        [EsiLimit]          DECIMAL(10, 2) NOT NULL DEFAULT 21000,
        [PtEnabled]         BIT NOT NULL DEFAULT 1,
        [PtAmount]          DECIMAL(10, 2) NOT NULL DEFAULT 200,
        [PtMinEarnings]     DECIMAL(10, 2) NOT NULL DEFAULT 15000,
        [TdsEnabled]        BIT NOT NULL DEFAULT 1,
        [StandardDeduction] DECIMAL(12, 2) NOT NULL DEFAULT 75000,
        [CessPercent]       DECIMAL(6, 2) NOT NULL DEFAULT 4
    );
END;
GO

IF OBJECT_ID(N'[hc].[SalaryComponents]', N'U') IS NULL
BEGIN
    CREATE TABLE [hc].[SalaryComponents] (
        [Id]    INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [Name]  NVARCHAR(80) NOT NULL,
        [Type]  NVARCHAR(5) NOT NULL CHECK ([Type] IN (N'E', N'D')),
        [Mode]  NVARCHAR(10) NOT NULL CHECK ([Mode] IN (N'fix', N'pct')),
        [Value] DECIMAL(12, 2) NOT NULL CHECK ([Value] > 0)
    );
END;
GO

IF OBJECT_ID(N'[hc].[PayrollRuns]', N'U') IS NULL
BEGIN
    CREATE TABLE [hc].[PayrollRuns] (
        [Id]        INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [Month]     NVARCHAR(10) NOT NULL UNIQUE,
        [Status]    NVARCHAR(20) NOT NULL DEFAULT N'draft' CHECK ([Status] IN (N'draft', N'locked', N'approved', N'paid')),
        [UpdatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE()
    );
END;
GO
