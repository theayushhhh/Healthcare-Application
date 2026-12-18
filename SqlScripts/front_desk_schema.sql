IF SCHEMA_ID(N'hc') IS NULL
BEGIN
    EXEC(N'CREATE SCHEMA [hc]');
END;
GO

IF OBJECT_ID(N'[hc].[Roles]', N'U') IS NULL
BEGIN
    CREATE TABLE [hc].[Roles] (
        [Id]   INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [Name] NVARCHAR(50) NOT NULL UNIQUE
    );
END;
GO

IF OBJECT_ID(N'[hc].[Users]', N'U') IS NULL
BEGIN
    CREATE TABLE [hc].[Users] (
        [Id]           INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [FullName]     NVARCHAR(100) NOT NULL,
        [Email]        NVARCHAR(150) NOT NULL UNIQUE,
        [PasswordHash] NVARCHAR(MAX) NOT NULL,
        [RoleId]       INT NOT NULL,
        [CreatedAt]    DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        CONSTRAINT [FK_Users_Roles_RoleId] FOREIGN KEY ([RoleId]) REFERENCES [hc].[Roles]([Id])
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Users_RoleId' AND object_id = OBJECT_ID(N'[hc].[Users]'))
BEGIN
    CREATE INDEX [IX_Users_RoleId] ON [hc].[Users] ([RoleId]);
END;
GO

IF OBJECT_ID(N'[hc].[Doctors]', N'U') IS NULL
BEGIN
    CREATE TABLE [hc].[Doctors] (
        [Id]             INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [UserId]         INT NOT NULL,
        [FullName]       NVARCHAR(100) NOT NULL,
        [Specialization] NVARCHAR(100) NOT NULL,
        [Phone]          NVARCHAR(20) NOT NULL,
        [Email]          NVARCHAR(150) NOT NULL,
        CONSTRAINT [FK_Doctors_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [hc].[Users]([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Doctors_UserId' AND object_id = OBJECT_ID(N'[hc].[Doctors]'))
BEGIN
    CREATE INDEX [IX_Doctors_UserId] ON [hc].[Doctors] ([UserId]);
END;
GO

IF OBJECT_ID(N'[hc].[Patients]', N'U') IS NULL
BEGIN
    CREATE TABLE [hc].[Patients] (
        [Id]                     INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [PatientCode]            NVARCHAR(30) NOT NULL UNIQUE,
        [FirstName]              NVARCHAR(80) NOT NULL,
        [LastName]               NVARCHAR(80) NOT NULL,
        [DateOfBirth]            DATETIME2 NOT NULL,
        [Gender]                 NVARCHAR(20) NOT NULL CHECK ([Gender] IN (N'Male', N'Female', N'Other')),
        [Phone]                  NVARCHAR(20) NOT NULL,
        [Email]                  NVARCHAR(150) NULL,
        [Address]                NVARCHAR(250) NOT NULL,
        [City]                   NVARCHAR(80) NOT NULL,
        [State]                  NVARCHAR(80) NOT NULL,
        [PostalCode]             NVARCHAR(20) NOT NULL,
        [EmergencyContactName]   NVARCHAR(100) NOT NULL,
        [EmergencyContactNumber] NVARCHAR(20) NOT NULL,
        [CreatedAt]              DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        [UpdatedAt]              DATETIME2 NULL
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Patients_Name' AND object_id = OBJECT_ID(N'[hc].[Patients]'))
BEGIN
    CREATE INDEX [IX_Patients_Name] ON [hc].[Patients] ([LastName], [FirstName]);
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Patients_CreatedAt' AND object_id = OBJECT_ID(N'[hc].[Patients]'))
BEGIN
    CREATE INDEX [IX_Patients_CreatedAt] ON [hc].[Patients] ([CreatedAt] DESC);
END;
GO

IF OBJECT_ID(N'[hc].[Appointments]', N'U') IS NULL
BEGIN
    CREATE TABLE [hc].[Appointments] (
        [Id]              INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [PatientId]       INT NOT NULL,
        [DoctorId]        INT NOT NULL,
        [AppointmentDate] DATETIME2 NOT NULL,
        [Reason]          NVARCHAR(250) NOT NULL,
        [Status]          NVARCHAR(30) NOT NULL DEFAULT N'Scheduled' CHECK ([Status] IN (N'Scheduled', N'Completed', N'Cancelled')),
        [CreatedAt]       DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        CONSTRAINT [FK_Appointments_Patients_PatientId] FOREIGN KEY ([PatientId]) REFERENCES [hc].[Patients]([Id]) ON DELETE CASCADE,
        CONSTRAINT [FK_Appointments_Doctors_DoctorId] FOREIGN KEY ([DoctorId]) REFERENCES [hc].[Doctors]([Id])
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Appointments_PatientId' AND object_id = OBJECT_ID(N'[hc].[Appointments]'))
BEGIN
    CREATE INDEX [IX_Appointments_PatientId] ON [hc].[Appointments] ([PatientId]);
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Appointments_DoctorId' AND object_id = OBJECT_ID(N'[hc].[Appointments]'))
BEGIN
    CREATE INDEX [IX_Appointments_DoctorId] ON [hc].[Appointments] ([DoctorId]);
END;
GO

IF OBJECT_ID(N'[hc].[PreAuthorizations]', N'U') IS NULL
BEGIN
    CREATE TABLE [hc].[PreAuthorizations] (
        [Id]                   INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [RequestNumber]        NVARCHAR(30) NOT NULL UNIQUE,
        [PatientId]            INT NOT NULL,
        [InsuranceProvider]    NVARCHAR(120) NOT NULL,
        [PolicyNumber]         NVARCHAR(80) NOT NULL,
        [MemberId]             NVARCHAR(80) NOT NULL,
        [DiagnosisInformation] NVARCHAR(500) NOT NULL,
        [RequestedProcedure]   NVARCHAR(300) NOT NULL,
        [AdditionalNotes]      NVARCHAR(500) NULL,
        [Status]               NVARCHAR(30) NOT NULL DEFAULT N'Pending' CHECK ([Status] IN (N'Pending', N'In Review', N'Approved', N'Rejected')),
        [CreatedAt]            DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        CONSTRAINT [FK_PreAuthorizations_Patients_PatientId] FOREIGN KEY ([PatientId]) REFERENCES [hc].[Patients]([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_PreAuthorizations_PatientId' AND object_id = OBJECT_ID(N'[hc].[PreAuthorizations]'))
BEGIN
    CREATE INDEX [IX_PreAuthorizations_PatientId] ON [hc].[PreAuthorizations] ([PatientId]);
END;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_PreAuthorizations_Status_CreatedAt' AND object_id = OBJECT_ID(N'[hc].[PreAuthorizations]'))
BEGIN
    CREATE INDEX [IX_PreAuthorizations_Status_CreatedAt] ON [hc].[PreAuthorizations] ([Status], [CreatedAt] DESC);
END;
GO
