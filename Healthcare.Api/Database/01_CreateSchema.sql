IF SCHEMA_ID(N'hc') IS NULL
BEGIN
    EXEC(N'CREATE SCHEMA [hc]');
END;
GO

IF OBJECT_ID(N'[hc].[Roles]', N'U') IS NULL
BEGIN
    CREATE TABLE [hc].[Roles]
    (
        [Id] int IDENTITY(1,1) NOT NULL,
        [Name] nvarchar(50) NOT NULL,
        CONSTRAINT [PK_Roles] PRIMARY KEY ([Id])
    );
END;
GO

IF OBJECT_ID(N'[hc].[Users]', N'U') IS NULL
BEGIN
    CREATE TABLE [hc].[Users]
    (
        [Id] int IDENTITY(1,1) NOT NULL,
        [FullName] nvarchar(100) NOT NULL,
        [Email] nvarchar(150) NOT NULL,
        [PasswordHash] nvarchar(max) NOT NULL,
        [RoleId] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_Users] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Users_Roles_RoleId]
            FOREIGN KEY ([RoleId]) REFERENCES [hc].[Roles] ([Id])
            ON DELETE NO ACTION
    );
END;
GO

IF OBJECT_ID(N'[hc].[Patients]', N'U') IS NULL
BEGIN
    CREATE TABLE [hc].[Patients]
    (
        [Id] int IDENTITY(1,1) NOT NULL,
        [PatientCode] nvarchar(30) NOT NULL,
        [FirstName] nvarchar(80) NOT NULL,
        [LastName] nvarchar(80) NOT NULL,
        [DateOfBirth] datetime2 NOT NULL,
        [Gender] nvarchar(20) NOT NULL,
        [Phone] nvarchar(20) NOT NULL,
        [Email] nvarchar(150) NULL,
        [Address] nvarchar(250) NOT NULL,
        [City] nvarchar(80) NOT NULL,
        [State] nvarchar(80) NOT NULL,
        [PostalCode] nvarchar(20) NOT NULL,
        [EmergencyContactName] nvarchar(100) NOT NULL,
        [EmergencyContactNumber] nvarchar(20) NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_Patients] PRIMARY KEY ([Id])
    );
END;
GO

IF OBJECT_ID(N'[hc].[PreAuthorizations]', N'U') IS NULL
BEGIN
    CREATE TABLE [hc].[PreAuthorizations]
    (
        [Id] int IDENTITY(1,1) NOT NULL,
        [RequestNumber] nvarchar(30) NOT NULL,
        [PatientId] int NOT NULL,
        [InsuranceProvider] nvarchar(120) NOT NULL,
        [PolicyNumber] nvarchar(80) NOT NULL,
        [MemberId] nvarchar(80) NOT NULL,
        [DiagnosisInformation] nvarchar(500) NOT NULL,
        [RequestedProcedure] nvarchar(300) NOT NULL,
        [AdditionalNotes] nvarchar(500) NULL,
        [Status] nvarchar(30) NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_PreAuthorizations] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_PreAuthorizations_Patients_PatientId]
            FOREIGN KEY ([PatientId]) REFERENCES [hc].[Patients] ([Id])
            ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS
(
    SELECT 1
    FROM sys.indexes
    WHERE [name] = N'IX_Users_Email'
      AND [object_id] = OBJECT_ID(N'[hc].[Users]')
)
BEGIN
    CREATE UNIQUE INDEX [IX_Users_Email]
        ON [hc].[Users] ([Email]);
END;
GO

IF NOT EXISTS
(
    SELECT 1
    FROM sys.indexes
    WHERE [name] = N'IX_Patients_PatientCode'
      AND [object_id] = OBJECT_ID(N'[hc].[Patients]')
)
BEGIN
    CREATE UNIQUE INDEX [IX_Patients_PatientCode]
        ON [hc].[Patients] ([PatientCode]);
END;
GO

IF NOT EXISTS
(
    SELECT 1
    FROM sys.indexes
    WHERE [name] = N'IX_PreAuthorizations_RequestNumber'
      AND [object_id] = OBJECT_ID(N'[hc].[PreAuthorizations]')
)
BEGIN
    CREATE UNIQUE INDEX [IX_PreAuthorizations_RequestNumber]
        ON [hc].[PreAuthorizations] ([RequestNumber]);
END;
GO
