using Canon.Contractors.Application.Common.Interfaces;
using Canon.Contractors.Domain.Settings;
using Canon.Contractors.Domain.Sites;

namespace Canon.Contractors.Application.Sites;

public sealed record SiteView(Site Site, SiteMetrics Metrics);

public sealed class SiteViews(IApplicationDbContext db, TimeProvider clock)
{
    public DateOnly Today => DateOnly.FromDateTime(clock.GetLocalNow().DateTime);

    public Task<SystemSettings> SettingsAsync(CancellationToken ct) =>
        db.Settings.AsNoTracking().SingleAsync(ct);

    public async Task<List<SiteView>> AllAsync(CancellationToken ct, Guid? contractorId = null)
    {
        var settings = await SettingsAsync(ct);
        var all = await db.Sites.AsNoTracking()
            .Include(s => s.Contractor)
            .Include(s => s.Engineer)
            .ToListAsync(ct);

        var duplicates = SiteCalculator.FindDuplicates(all);
        var today = Today;
        return all
            .Where(s => contractorId is null || s.ContractorId == contractorId)
            .OrderBy(s => s.Contractor.Name).ThenBy(s => s.SortOrder)
            .Select(s => new SiteView(s, SiteCalculator.Calculate(s, settings, today, duplicates.Contains(s.Id))))
            .ToList();
    }

    public async Task<SiteView> OneAsync(Guid id, CancellationToken ct)
    {
        var site = await db.Sites.AsNoTracking()
            .Include(s => s.Contractor)
            .Include(s => s.Engineer)
            .SingleOrDefaultAsync(s => s.Id == id, ct);
        if (site is null) throw new NotFoundException(nameof(Site), id);

        var siblings = await db.Sites.AsNoTracking()
            .Where(s => s.ContractorId == site.ContractorId && s.Id != id)
            .Select(s => new { s.Name, s.ContractNumber })
            .ToListAsync(ct);
        var key = SiteCalculator.DuplicateKey(site.Contractor.Name, site.Name, site.ContractNumber);
        var isDuplicate = siblings.Any(s => SiteCalculator.DuplicateKey(site.Contractor.Name, s.Name, s.ContractNumber) == key);

        return new SiteView(site, SiteCalculator.Calculate(site, await SettingsAsync(ct), Today, isDuplicate));
    }
}
