using Healthcare.Domain.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace Healthcare.Infrastructure.Data
{
    public static class DbSeeder
    {
        public static async Task SeedAsync(AppDbContext db, IConfiguration configuration)
        {
            if (!await db.Roles.AnyAsync())
            {
                db.Roles.AddRange(
                    new Role { Name = "Admin" },
                    new Role { Name = "Doctor" },
                    new Role { Name = "Patient" },
                    new Role { Name = "Front Desk" }
                );
                await db.SaveChangesAsync();
            }

            var hasher = new PasswordHasher<User>();

            var adminRole = await db.Roles.FirstAsync(r => r.Name == "Admin");
            var doctorRole = await db.Roles.FirstAsync(r => r.Name == "Doctor");
            var patientRole = await db.Roles.FirstAsync(r => r.Name == "Patient");
            var frontDeskRole = await db.Roles.FirstAsync(r => r.Name == "Front Desk");

            var configuredUsers = new List<(string Name, string? Email, string? Password, int RoleId)>
            {
                ("Ayush Thakur", configuration["SeedUsers:AdminEmail"], configuration["SeedUsers:AdminPassword"], adminRole.Id),
                ("Dr. Ananya Verma", configuration["SeedUsers:DoctorEmail"], configuration["SeedUsers:DoctorPassword"], doctorRole.Id),
                ("Rohan Mehta", configuration["SeedUsers:PatientEmail"], configuration["SeedUsers:PatientPassword"], patientRole.Id),
                ("Front Desk", configuration["SeedUsers:FrontDeskEmail"], configuration["SeedUsers:FrontDeskPassword"], frontDeskRole.Id)
            };

            foreach (var item in configuredUsers)
            {
                if (string.IsNullOrWhiteSpace(item.Email) || string.IsNullOrWhiteSpace(item.Password))
                {
                    continue;
                }

                var existingUser = await db.Users.FirstOrDefaultAsync(u => u.RoleId == item.RoleId);
                if (existingUser == null)
                {
                    var newUser = new User
                    {
                        FullName = item.Name,
                        Email = item.Email.Trim(),
                        RoleId = item.RoleId
                    };
                    newUser.PasswordHash = hasher.HashPassword(newUser, item.Password);
                    db.Users.Add(newUser);
                }
                else
                {
                    existingUser.FullName = item.Name;
                    existingUser.Email = item.Email.Trim();
                    existingUser.PasswordHash = hasher.HashPassword(existingUser, item.Password);
                }
            }

            await db.SaveChangesAsync();

            if (!await db.Patients.AnyAsync())
            {
                var p1 = new Patient
                {
                    PatientCode = "PAT-1001",
                    FirstName = "Aarav",
                    LastName = "Sharma",
                    DateOfBirth = new DateTime(1992, 5, 14),
                    Gender = "Male",
                    Phone = "9876543210",
                    Email = "aarav.sharma@example.com",
                    Address = "14 Rajpur Road",
                    City = "Dehradun",
                    State = "Uttarakhand",
                    PostalCode = "248001",
                    EmergencyContactName = "Sunita Sharma",
                    EmergencyContactNumber = "9876543211",
                    CreatedAt = DateTime.UtcNow.AddDays(-2)
                };

                var p2 = new Patient
                {
                    PatientCode = "PAT-1002",
                    FirstName = "Meera",
                    LastName = "Iyer",
                    DateOfBirth = new DateTime(1988, 11, 22),
                    Gender = "Female",
                    Phone = "9820112233",
                    Email = "meera.iyer@example.com",
                    Address = "22 MG Road",
                    City = "Bengaluru",
                    State = "Karnataka",
                    PostalCode = "560001",
                    EmergencyContactName = "Karthik Iyer",
                    EmergencyContactNumber = "9820112234",
                    CreatedAt = DateTime.UtcNow.AddDays(-1)
                };

                var p3 = new Patient
                {
                    PatientCode = "PAT-1003",
                    FirstName = "Kabir",
                    LastName = "Singh",
                    DateOfBirth = new DateTime(2000, 3, 9),
                    Gender = "Male",
                    Phone = "9911223344",
                    Email = "kabir.singh@example.com",
                    Address = "88 Sector 17",
                    City = "Chandigarh",
                    State = "Chandigarh",
                    PostalCode = "160017",
                    EmergencyContactName = "Harpreet Singh",
                    EmergencyContactNumber = "9911223345",
                    CreatedAt = DateTime.UtcNow
                };

                db.Patients.AddRange(p1, p2, p3);
                await db.SaveChangesAsync();

                db.PreAuthorizations.AddRange(
                    new PreAuthorization
                    {
                        RequestNumber = "PA-1001",
                        PatientId = p1.Id,
                        InsuranceProvider = "Star Health Insurance",
                        PolicyNumber = "SH-88990011",
                        MemberId = "MEM-44551",
                        DiagnosisInformation = "Persistent knee pain - suspected meniscus tear",
                        RequestedProcedure = "MRI Knee Joint",
                        AdditionalNotes = "Patient scheduled for orthopedic review",
                        Status = "Pending",
                        CreatedAt = DateTime.UtcNow.AddDays(-1)
                    },
                    new PreAuthorization
                    {
                        RequestNumber = "PA-1002",
                        PatientId = p2.Id,
                        InsuranceProvider = "HDFC ERGO Health",
                        PolicyNumber = "HE-55667788",
                        MemberId = "MEM-77882",
                        DiagnosisInformation = "Chest discomfort during exertion",
                        RequestedProcedure = "2D Echocardiogram & Stress Test",
                        AdditionalNotes = "Urgent cardiology evaluation requested",
                        Status = "Approved",
                        CreatedAt = DateTime.UtcNow
                    }
                );
                await db.SaveChangesAsync();
            }

            await SeedHrmsAsync(db);
        }

        private static async Task SeedHrmsAsync(AppDbContext db)
        {
            if (!await db.SalaryConfigs.AnyAsync())
            {
                db.SalaryConfigs.Add(new SalaryConfig());
                await db.SaveChangesAsync();
            }

            if (!await db.PayrollRuns.AnyAsync())
            {
                db.PayrollRuns.Add(new PayrollRun { Month = "2026-12", Status = "draft" });
                await db.SaveChangesAsync();
            }

            if (await db.Employees.AnyAsync(e => e.EmpCode == "E101" || e.EmpCode == "H101"))
            {
                await db.Database.ExecuteSqlRawAsync("DELETE FROM [hc].[LeaveRequests]; DELETE FROM [hc].[AttendanceRecords]; DELETE FROM [hc].[Employees];");
            }

            if (!await db.Employees.AnyAsync())
            {
                var employees = new List<Employee>
                {
                    new Employee { EmpCode = "A101", FullName = "Ayush Thakur", Department = "Admin", Designation = "System Admin", Shift = "Day", MonthlyGross = 85000 },
                    new Employee { EmpCode = "F101", FullName = "Front Desk", Department = "Front Desk", Designation = "Front Desk Executive", Shift = "Day", MonthlyGross = 35000 }
                };

                db.Employees.AddRange(employees);
                await db.SaveChangesAsync();
            }
        }
    }
}
