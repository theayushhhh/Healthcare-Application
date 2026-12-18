using System;
using System.Collections.Generic;
using Healthcare.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Healthcare.Infrastructure.Data;

public partial class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Appointment> Appointments { get; set; }

    public virtual DbSet<AttendanceRecord> AttendanceRecords { get; set; }

    public virtual DbSet<Doctor> Doctors { get; set; }

    public virtual DbSet<Employee> Employees { get; set; }

    public virtual DbSet<LeaveRequest> LeaveRequests { get; set; }

    public virtual DbSet<Patient> Patients { get; set; }

    public virtual DbSet<PayrollRun> PayrollRuns { get; set; }

    public virtual DbSet<PreAuthorization> PreAuthorizations { get; set; }

    public virtual DbSet<Role> Roles { get; set; }

    public virtual DbSet<SalaryComponent> SalaryComponents { get; set; }

    public virtual DbSet<SalaryConfig> SalaryConfigs { get; set; }

    public virtual DbSet<User> Users { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("portal");

        modelBuilder.Entity<Appointment>(entity =>
        {
            entity.ToTable("Appointments", "hc");

            entity.HasIndex(e => e.DoctorId, "IX_Appointments_DoctorId");

            entity.HasIndex(e => e.PatientId, "IX_Appointments_PatientId");

            entity.Property(e => e.Reason).HasMaxLength(250);
            entity.Property(e => e.Status).HasMaxLength(30);

            entity.HasOne(d => d.Doctor).WithMany(p => p.Appointments)
                .HasForeignKey(d => d.DoctorId)
                .OnDelete(DeleteBehavior.ClientSetNull);

            entity.HasOne(d => d.Patient).WithMany(p => p.Appointments).HasForeignKey(d => d.PatientId);
        });

        modelBuilder.Entity<AttendanceRecord>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PK__Attendan__3214EC071EA13DEF");

            entity.ToTable("AttendanceRecords", "hc");

            entity.HasIndex(e => new { e.EmployeeId, e.Date }, "UQ_Attendance_Emp_Date").IsUnique();

            entity.Property(e => e.HoursWorked).HasColumnType("decimal(6, 2)");
            entity.Property(e => e.InTime).HasMaxLength(10);
            entity.Property(e => e.OutTime).HasMaxLength(10);
            entity.Property(e => e.Status).HasMaxLength(10);

            entity.HasOne(d => d.Employee).WithMany(p => p.AttendanceRecords)
                .HasForeignKey(d => d.EmployeeId)
                .HasConstraintName("FK__Attendanc__Emplo__1B93E30A");
        });

        modelBuilder.Entity<Doctor>(entity =>
        {
            entity.ToTable("Doctors", "hc");

            entity.HasIndex(e => e.UserId, "IX_Doctors_UserId");

            entity.Property(e => e.Email).HasMaxLength(150);
            entity.Property(e => e.FullName).HasMaxLength(100);
            entity.Property(e => e.Phone).HasMaxLength(20);
            entity.Property(e => e.Specialization).HasMaxLength(100);

            entity.HasOne(d => d.User).WithMany(p => p.Doctors).HasForeignKey(d => d.UserId);
        });

        modelBuilder.Entity<Employee>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PK__Employee__3214EC0777F6E5EF");

            entity.ToTable("Employees", "hc");

            entity.HasIndex(e => e.EmpCode, "UQ__Employee__7DA847CA7A93A84E").IsUnique();

            entity.Property(e => e.Department).HasMaxLength(60);
            entity.Property(e => e.Designation).HasMaxLength(80);
            entity.Property(e => e.EmpCode).HasMaxLength(20);
            entity.Property(e => e.FullName).HasMaxLength(100);
            entity.Property(e => e.MonthlyGross).HasColumnType("decimal(18, 2)");
            entity.Property(e => e.Shift).HasMaxLength(20);
        });

        modelBuilder.Entity<LeaveRequest>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PK__LeaveReq__3214EC07516E8ACD");

            entity.ToTable("LeaveRequests", "hc");

            entity.Property(e => e.LeaveType).HasMaxLength(30);
            entity.Property(e => e.Reason).HasMaxLength(250);
            entity.Property(e => e.Status).HasMaxLength(20);

            entity.HasOne(d => d.Employee).WithMany(p => p.LeaveRequests)
                .HasForeignKey(d => d.EmployeeId)
                .HasConstraintName("FK__LeaveRequ__Emplo__1E704FB5");
        });

        modelBuilder.Entity<Patient>(entity =>
        {
            entity.ToTable("Patients", "hc");

            entity.HasIndex(e => e.PatientCode, "IX_Patients_PatientCode").IsUnique();

            entity.Property(e => e.Address).HasMaxLength(250);
            entity.Property(e => e.City).HasMaxLength(80);
            entity.Property(e => e.Email).HasMaxLength(150);
            entity.Property(e => e.EmergencyContactName).HasMaxLength(100);
            entity.Property(e => e.EmergencyContactNumber).HasMaxLength(20);
            entity.Property(e => e.FirstName).HasMaxLength(80);
            entity.Property(e => e.Gender).HasMaxLength(20);
            entity.Property(e => e.LastName).HasMaxLength(80);
            entity.Property(e => e.PatientCode).HasMaxLength(30);
            entity.Property(e => e.Phone).HasMaxLength(20);
            entity.Property(e => e.PostalCode).HasMaxLength(20);
            entity.Property(e => e.State).HasMaxLength(80);
        });

        modelBuilder.Entity<PayrollRun>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PK__PayrollR__3214EC07ACE4D305");

            entity.ToTable("PayrollRuns", "hc");

            entity.HasIndex(e => e.Month, "UQ__PayrollR__FA94A162A244C189").IsUnique();

            entity.Property(e => e.Month).HasMaxLength(10);
            entity.Property(e => e.Status).HasMaxLength(20);
        });

        modelBuilder.Entity<PreAuthorization>(entity =>
        {
            entity.ToTable("PreAuthorizations", "hc");

            entity.HasIndex(e => e.PatientId, "IX_PreAuthorizations_PatientId");

            entity.HasIndex(e => e.RequestNumber, "IX_PreAuthorizations_RequestNumber").IsUnique();

            entity.Property(e => e.AdditionalNotes).HasMaxLength(500);
            entity.Property(e => e.DiagnosisInformation).HasMaxLength(500);
            entity.Property(e => e.InsuranceProvider).HasMaxLength(120);
            entity.Property(e => e.MemberId).HasMaxLength(80);
            entity.Property(e => e.PolicyNumber).HasMaxLength(80);
            entity.Property(e => e.RequestNumber).HasMaxLength(30);
            entity.Property(e => e.RequestedProcedure).HasMaxLength(300);
            entity.Property(e => e.Status).HasMaxLength(30);

            entity.HasOne(d => d.Patient).WithMany(p => p.PreAuthorizations).HasForeignKey(d => d.PatientId);
        });

        modelBuilder.Entity<Role>(entity =>
        {
            entity.ToTable("Roles", "hc");

            entity.Property(e => e.Name).HasMaxLength(50);
        });

        modelBuilder.Entity<SalaryComponent>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PK__SalaryCo__3214EC0751D73F52");

            entity.ToTable("SalaryComponents", "hc");

            entity.Property(e => e.Mode).HasMaxLength(10);
            entity.Property(e => e.Name).HasMaxLength(80);
            entity.Property(e => e.Type).HasMaxLength(5);
            entity.Property(e => e.Value).HasColumnType("decimal(12, 2)");
        });

        modelBuilder.Entity<SalaryConfig>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PK__SalaryCo__3214EC0759DF3329");

            entity.ToTable("SalaryConfigs", "hc");

            entity.Property(e => e.BasicPercent).HasColumnType("decimal(6, 2)");
            entity.Property(e => e.CessPercent).HasColumnType("decimal(6, 2)");
            entity.Property(e => e.EsiLimit).HasColumnType("decimal(10, 2)");
            entity.Property(e => e.EsiPercent).HasColumnType("decimal(6, 2)");
            entity.Property(e => e.HraPercent).HasColumnType("decimal(6, 2)");
            entity.Property(e => e.NightAllowance).HasColumnType("decimal(10, 2)");
            entity.Property(e => e.OtAfterHours).HasColumnType("decimal(6, 2)");
            entity.Property(e => e.OtMultiplier).HasColumnType("decimal(6, 2)");
            entity.Property(e => e.PfCap).HasColumnType("decimal(10, 2)");
            entity.Property(e => e.PfPercent).HasColumnType("decimal(6, 2)");
            entity.Property(e => e.PtAmount).HasColumnType("decimal(10, 2)");
            entity.Property(e => e.PtMinEarnings).HasColumnType("decimal(10, 2)");
            entity.Property(e => e.StandardDeduction).HasColumnType("decimal(12, 2)");
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.ToTable("Users", "hc");

            entity.HasIndex(e => e.Email, "IX_Users_Email").IsUnique();

            entity.HasIndex(e => e.RoleId, "IX_Users_RoleId");

            entity.Property(e => e.Email).HasMaxLength(150);
            entity.Property(e => e.FullName).HasMaxLength(100);

            entity.HasOne(d => d.Role).WithMany(p => p.Users)
                .HasForeignKey(d => d.RoleId)
                .OnDelete(DeleteBehavior.ClientSetNull);
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
