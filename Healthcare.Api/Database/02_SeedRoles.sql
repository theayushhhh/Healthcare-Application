SET XACT_ABORT ON;

IF OBJECT_ID(N'[hc].[Roles]', N'U') IS NULL
BEGIN
    ;THROW 50000, N'Run 01_CreateSchema.sql before seeding roles.', 1;
END;
GO

BEGIN TRANSACTION;

INSERT INTO [hc].[Roles] ([Name])
SELECT [seed].[Name]
FROM
(
    VALUES
        (N'Admin'),
        (N'Doctor'),
        (N'Patient'),
        (N'Front Desk')
) AS [seed] ([Name])
WHERE NOT EXISTS
(
    SELECT 1
    FROM [hc].[Roles] AS [role]
    WHERE [role].[Name] = [seed].[Name]
);

COMMIT TRANSACTION;
GO
