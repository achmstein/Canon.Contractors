using System.Text.Json;
using Canon.Contractors.Application.Common.Interfaces;
using Canon.Contractors.Application.Common.Security;
using Canon.Contractors.Domain.Sites;

namespace Canon.Contractors.Application.Sites.Queries;

[Authorize]
public record GetSitesQuery(Guid? ContractorId = null) : IRequest<List<SiteDto>>;

public class GetSitesQueryHandler(SiteViews views) : IRequestHandler<GetSitesQuery, List<SiteDto>>
{
    public async Task<List<SiteDto>> Handle(GetSitesQuery request, CancellationToken cancellationToken) =>
        (await views.AllAsync(cancellationToken, request.ContractorId)).Select(SiteDto.From).ToList();
}

[Authorize]
public record GetSiteQuery(Guid Id) : IRequest<SiteDto>;

public class GetSiteQueryHandler(SiteViews views) : IRequestHandler<GetSiteQuery, SiteDto>
{
    public async Task<SiteDto> Handle(GetSiteQuery request, CancellationToken cancellationToken) =>
        SiteDto.From(await views.OneAsync(request.Id, cancellationToken));
}

public sealed record SiteChangeDto(string Field, string? From, string? To);

public sealed record SiteHistoryDto(Guid Id, DateTimeOffset At, string? UserName, string Action, IReadOnlyList<SiteChangeDto> Changes);

[Authorize]
public record GetSiteHistoryQuery(Guid Id) : IRequest<List<SiteHistoryDto>>;

public class GetSiteHistoryQueryHandler(IApplicationDbContext db) : IRequestHandler<GetSiteHistoryQuery, List<SiteHistoryDto>>
{
    public async Task<List<SiteHistoryDto>> Handle(GetSiteHistoryQuery request, CancellationToken cancellationToken)
    {
        var entries = await db.AuditLogEntries.AsNoTracking()
            .Where(a => a.EntityType == nameof(Site) && a.EntityId == request.Id)
            .ToListAsync(cancellationToken);

        return entries
            .OrderByDescending(a => a.At)
            .Take(100)
            .Select(a => new SiteHistoryDto(a.Id, a.At, a.UserName, a.Action, Parse(a.Changes)))
            .ToList();
    }

    private static List<SiteChangeDto> Parse(string? json)
    {
        if (string.IsNullOrEmpty(json)) return [];
        var map = JsonSerializer.Deserialize<Dictionary<string, string?[]>>(json) ?? [];
        return map.Select(kv => new SiteChangeDto(kv.Key, kv.Value.ElementAtOrDefault(0), kv.Value.ElementAtOrDefault(1))).ToList();
    }
}
