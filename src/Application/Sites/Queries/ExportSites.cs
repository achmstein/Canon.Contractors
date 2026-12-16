using Canon.Contractors.Application.Common.Interfaces;
using Canon.Contractors.Application.Common.Models;
using Canon.Contractors.Application.Common.Security;

namespace Canon.Contractors.Application.Sites.Queries;

[Authorize]
public record ExportSitesQuery(Guid? ContractorId = null) : IRequest<ExportFile>;

public class ExportSitesQueryHandler(SiteViews views, ISitesExporter exporter, IApplicationDbContext db)
    : IRequestHandler<ExportSitesQuery, ExportFile>
{
    public async Task<ExportFile> Handle(ExportSitesQuery request, CancellationToken cancellationToken)
    {
        var sites = await views.AllAsync(cancellationToken, request.ContractorId);
        var title = "كل المواقع";
        if (request.ContractorId is { } id)
            title = await db.Contractors.Where(c => c.Id == id).Select(c => c.Name).SingleOrDefaultAsync(cancellationToken)
                    ?? throw new NotFoundException("Contractor", id);

        var today = views.Today;
        var bytes = exporter.Export(sites, title, today);
        var name = request.ContractorId is null ? "sites" : "statement";
        return new ExportFile($"{name}-{today:yyyy-MM-dd}.xlsx",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", bytes);
    }
}
