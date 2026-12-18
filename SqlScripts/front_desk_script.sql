INSERT INTO [hc].[Roles] ([Name])
SELECT v.[Name]
FROM (VALUES (N'Admin'), (N'Doctor'), (N'Patient'), (N'Front Desk')) v([Name])
WHERE NOT EXISTS (SELECT 1 FROM [hc].[Roles] r WHERE r.[Name] = v.[Name]);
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
