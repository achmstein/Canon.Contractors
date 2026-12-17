using System.Reflection;
using Canon.Projects.Application.Common.AuditLog;
using Canon.Projects.Application.Common.Interfaces;
using Canon.Projects.Domain.Contractors;
using Canon.Projects.Domain.Engineers;
using Canon.Projects.Domain.Epoxy;
using Canon.Projects.Domain.Settings;
using Canon.Projects.Domain.Sites;
using Canon.Projects.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;

namespace Canon.Projects.Infrastructure.Data;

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
