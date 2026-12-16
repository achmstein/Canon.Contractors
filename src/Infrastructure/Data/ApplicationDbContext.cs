using System.Reflection;
using Canon.Contractors.Application.Common.AuditLog;
using Canon.Contractors.Application.Common.Interfaces;
using Canon.Contractors.Domain.Contractors;
using Canon.Contractors.Domain.Engineers;
using Canon.Contractors.Domain.Epoxy;
using Canon.Contractors.Domain.Settings;
using Canon.Contractors.Domain.Sites;
using Canon.Contractors.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;

namespace Canon.Contractors.Infrastructure.Data;

public class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
    : IdentityDbContext<ApplicationUser>(options), IApplicationDbContext
{
    public DbSet<Site> Sites => Set<Site>();
    public DbSet<Contractor> Contractors => Set<Contractor>();
    public DbSet<Engineer> Engineers => Set<Engineer>();
    public DbSet<SystemSettings> Settings => Set<SystemSettings>();
    public DbSet<EpoxyReceipt> EpoxyReceipts => Set<EpoxyReceipt>();
    public DbSet<AuditLogEntry> AuditLogEntries => Set<AuditLogEntry>();

    public bool SuppressAudit { get; set; }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.ApplyConfigurationsFromAssembly(Assembly.GetExecutingAssembly());
    }
}
