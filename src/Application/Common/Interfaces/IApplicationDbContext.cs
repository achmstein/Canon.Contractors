using Canon.Contractors.Application.Common.AuditLog;
using Canon.Contractors.Domain.Contractors;
using Canon.Contractors.Domain.Engineers;
using Canon.Contractors.Domain.Epoxy;
using Canon.Contractors.Domain.Settings;
using Canon.Contractors.Domain.Sites;

namespace Canon.Contractors.Application.Common.Interfaces;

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
