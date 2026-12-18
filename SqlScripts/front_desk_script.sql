INSERT INTO [hc].[Roles] ([Name])
SELECT v.[Name]
FROM (VALUES (N'Admin'), (N'Doctor'), (N'Patient'), (N'Front Desk')) v([Name])
WHERE NOT EXISTS (SELECT 1 FROM [hc].[Roles] r WHERE r.[Name] = v.[Name]);
GO

IF NOT EXISTS (SELECT 1 FROM [hc].[Patients] WHERE [PatientCode] = N'PAT-1001')
BEGIN
    INSERT INTO [hc].[Patients] (
        [PatientCode], [FirstName], [LastName], [DateOfBirth], [Gender], [Phone], [Email],
        [Address], [City], [State], [PostalCode], [EmergencyContactName], [EmergencyContactNumber]
    )
    VALUES
        (N'PAT-1001', N'Aarav', N'Sharma', '1992-05-14', N'Male', N'9876543210', N'aarav.sharma@example.com',
         N'14 Rajpur Road', N'Dehradun', N'Uttarakhand', N'248001', N'Sunita Sharma', N'9876543211'),
        (N'PAT-1002', N'Meera', N'Iyer', '1988-11-22', N'Female', N'9820112233', N'meera.iyer@example.com',
         N'22 MG Road', N'Bengaluru', N'Karnataka', N'560001', N'Karthik Iyer', N'9820112234'),
        (N'PAT-1003', N'Kabir', N'Singh', '2000-03-09', N'Male', N'9911223344', N'kabir.singh@example.com',
         N'88 Sector 17', N'Chandigarh', N'Chandigarh', N'160017', N'Harpreet Singh', N'9911223345');
END;
GO

IF NOT EXISTS (SELECT 1 FROM [hc].[PreAuthorizations] WHERE [RequestNumber] = N'PA-1001')
BEGIN
    INSERT INTO [hc].[PreAuthorizations] (
        [RequestNumber], [PatientId], [InsuranceProvider], [PolicyNumber], [MemberId],
        [DiagnosisInformation], [RequestedProcedure], [AdditionalNotes], [Status]
    )
    SELECT N'PA-1001', p.[Id], N'Star Health Insurance', N'SH-88990011', N'MEM-44551',
           N'Persistent knee pain - suspected meniscus tear', N'MRI Knee Joint', N'Patient scheduled for orthopedic review', N'Pending'
    FROM [hc].[Patients] p WHERE p.[PatientCode] = N'PAT-1001';

    INSERT INTO [hc].[PreAuthorizations] (
        [RequestNumber], [PatientId], [InsuranceProvider], [PolicyNumber], [MemberId],
        [DiagnosisInformation], [RequestedProcedure], [AdditionalNotes], [Status]
    )
    SELECT N'PA-1002', p.[Id], N'HDFC ERGO Health', N'HE-55667788', N'MEM-77882',
           N'Chest discomfort during exertion', N'2D Echocardiogram & Stress Test', N'Urgent cardiology evaluation requested', N'Approved'
    FROM [hc].[Patients] p WHERE p.[PatientCode] = N'PAT-1002';
END;
GO

CREATE OR ALTER FUNCTION [hc].[fn_GetPatientFullName] (
    @FirstName NVARCHAR(80),
    @LastName  NVARCHAR(80)
)
RETURNS NVARCHAR(165)
AS
BEGIN
    RETURN LTRIM(RTRIM(CONCAT(@FirstName, N' ', @LastName)));
END;
GO

CREATE OR ALTER FUNCTION [hc].[fn_GetPatientAge] (
    @DateOfBirth DATETIME2
)
RETURNS INT
AS
BEGIN
    RETURN DATEDIFF(YEAR, @DateOfBirth, GETUTCDATE())
        - CASE
            WHEN DATEADD(YEAR, DATEDIFF(YEAR, @DateOfBirth, GETUTCDATE()), @DateOfBirth) > GETUTCDATE()
            THEN 1 ELSE 0
          END;
END;
GO

CREATE OR ALTER PROCEDURE [hc].[sp_GetFrontDeskSummary]
AS
BEGIN
    SELECT
        (SELECT COUNT(*) FROM [hc].[Patients]) AS TotalPatients,
        (SELECT COUNT(*) FROM [hc].[Patients] WHERE CAST([CreatedAt] AS DATE) = CAST(GETUTCDATE() AS DATE)) AS TodaysRegistrations,
        (SELECT COUNT(*) FROM [hc].[PreAuthorizations]) AS TotalPreAuthorizations,
        (SELECT COUNT(*) FROM [hc].[PreAuthorizations] WHERE [Status] = N'Pending') AS PendingPreAuthorizations;
END;
GO

CREATE OR ALTER PROCEDURE [hc].[sp_GetActivePatients]
AS
BEGIN
    SELECT
        p.[Id],
        p.[PatientCode],
        [hc].[fn_GetPatientFullName](p.[FirstName], p.[LastName]) AS FullName,
        [hc].[fn_GetPatientAge](p.[DateOfBirth]) AS Age,
        p.[Gender],
        p.[Phone],
        p.[City],
        p.[CreatedAt]
    FROM [hc].[Patients] p
    ORDER BY p.[CreatedAt] DESC;
END;
GO

EXEC [hc].[sp_GetFrontDeskSummary];
GO

EXEC [hc].[sp_GetActivePatients];
GO

SELECT
    pa.[RequestNumber],
    p.[PatientCode],
    [hc].[fn_GetPatientFullName](p.[FirstName], p.[LastName]) AS PatientName,
    pa.[InsuranceProvider],
    pa.[RequestedProcedure],
    pa.[Status],
    pa.[CreatedAt]
FROM [hc].[PreAuthorizations] pa
INNER JOIN [hc].[Patients] p ON pa.[PatientId] = p.[Id]
ORDER BY pa.[CreatedAt] DESC;
GO
