using Canon.Projects.Application.Common.Interfaces;
using Canon.Projects.Application.Common.Security;
using Canon.Projects.Application.Epoxy;
using Canon.Projects.Application.Sites;
using Canon.Projects.Domain.Sites;

namespace Canon.Projects.Application.Today;

public sealed record TodayDto(IReadOnlyList<TodayTask> Tasks);

/// <summary>The day's work: what needs the user now, what waits on others, and what is coming up.</summary>
[Authorize]
public record GetTodayQuery : IRequest<TodayDto>;

public class GetTodayQueryHandler(SiteViews views, IApplicationDbContext db) : IRequestHandler<GetTodayQuery, TodayDto>
{
    public async Task<TodayDto> Handle(GetTodayQuery request, CancellationToken cancellationToken)
    {
        var all = await views.AllAsync(cancellationToken);
        var settings = await views.SettingsAsync(cancellationToken);
        var receipts = await db.EpoxyReceipts.AsNoTracking().ToListAsync(cancellationToken);
        var used = all.Where(v => v.Site.EpoxySupply == EpoxySupply.OnUs).Sum(v => v.Site.EpoxyQuantity ?? 0);
        var epoxy = EpoxySummary.From(settings, receipts.Sum(r => r.Quantity), used);
        return new TodayDto(TodayTasks.Build(all, receipts, epoxy, settings, views.Today));
    }
}
