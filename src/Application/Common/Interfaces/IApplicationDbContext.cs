using Canon.Projects.Application.Common.AuditLog;
using Canon.Projects.Domain.Contractors;
using Canon.Projects.Domain.Engineers;
using Canon.Projects.Domain.Epoxy;
using Canon.Projects.Domain.Settings;
using Canon.Projects.Domain.Sites;

namespace Canon.Projects.Application.Common.Interfaces;

public interface IApplicationDbContext
{
    DbSet<Site> Sites { get; }
    DbSet<Contractor> Contractors { get; }
    DbSet<Engineer> Engineers { get; }
    DbSet<SystemSettings> Settings { get; }
    DbSet<EpoxyReceipt> EpoxyReceipts { get; }
    DbSet<AuditLogEntry> AuditLogEntries { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken);
}
