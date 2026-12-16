using Canon.Contractors.Application.Common;
using Canon.Contractors.Application.Common.Interfaces;
using Canon.Contractors.Application.Common.Security;
using Canon.Contractors.Domain.Epoxy;
using Canon.Contractors.Domain.Settings;
using Canon.Contractors.Domain.Sites;

namespace Canon.Contractors.Application.Epoxy;

public enum EpoxyState
{
    Available,
    Low,
    Empty,
    Shortage,
}

public sealed record EpoxySummary(string ItemName, string Unit, decimal Received, decimal Used, decimal Balance, decimal Minimum, EpoxyState State)
{
    public static EpoxySummary From(SystemSettings settings, decimal received, decimal used)
    {
        var balance = received - used;
        var state = balance < 0 ? EpoxyState.Shortage
            : balance == 0 ? EpoxyState.Empty
            : balance <= settings.EpoxyMinimum ? EpoxyState.Low
            : EpoxyState.Available;
        return new EpoxySummary(settings.EpoxyItemName, settings.EpoxyUnit, received, used, balance, settings.EpoxyMinimum, state);
    }
}

public sealed record EpoxyReceiptDto(Guid Id, DateOnly Date, decimal Quantity, string? Note, string? CreatedBy);

public sealed record EpoxyUsage(string Name, int Sites, decimal Quantity);

public sealed record EpoxySiteDto(Guid Id, string Name, string ContractorName, string? EngineerName, decimal? Quantity);

public sealed record EpoxyDto(
    EpoxySummary Summary,
    IReadOnlyList<EpoxyReceiptDto> Receipts,
    IReadOnlyList<EpoxyUsage> ByContractor,
    IReadOnlyList<EpoxyUsage> ByEngineer,
    IReadOnlyList<EpoxySiteDto> Sites);

[Authorize]
public record GetEpoxyQuery : IRequest<EpoxyDto>;

public class GetEpoxyQueryHandler(IApplicationDbContext db) : IRequestHandler<GetEpoxyQuery, EpoxyDto>
{
    public async Task<EpoxyDto> Handle(GetEpoxyQuery request, CancellationToken cancellationToken)
    {
        var settings = await db.Settings.AsNoTracking().SingleAsync(cancellationToken);
        var sites = await db.Sites.AsNoTracking()
            .Include(s => s.Contractor).Include(s => s.Engineer)
            .Where(s => s.EpoxySupply == EpoxySupply.OnUs)
            .ToListAsync(cancellationToken);
        var receipts = await db.EpoxyReceipts.AsNoTracking().ToListAsync(cancellationToken);

        var summary = EpoxySummary.From(settings, receipts.Sum(r => r.Quantity), sites.Sum(s => s.EpoxyQuantity ?? 0));

        return new EpoxyDto(
            summary,
            receipts.OrderByDescending(r => r.Date).ThenByDescending(r => r.Created)
                .Select(r => new EpoxyReceiptDto(r.Id, r.Date, r.Quantity, r.Note, r.CreatedBy)).ToList(),
            Usage(sites, s => s.Contractor.Name),
            Usage(sites, s => s.Engineer?.Name ?? "—"),
            sites.OrderBy(s => s.Contractor.Name).ThenBy(s => s.Name)
                .Select(s => new EpoxySiteDto(s.Id, s.Name, s.Contractor.Name, s.Engineer?.Name, s.EpoxyQuantity)).ToList());
    }

    private static List<EpoxyUsage> Usage(List<Site> sites, Func<Site, string> key) =>
        sites.GroupBy(key)
            .Select(g => new EpoxyUsage(g.Key, g.Count(), g.Sum(s => s.EpoxyQuantity ?? 0)))
            .OrderByDescending(u => u.Quantity)
            .ToList();
}

[Authorize(Roles = Roles.Editors)]
public record AddEpoxyReceiptCommand(DateOnly Date, decimal Quantity, string? Note) : IRequest<Guid>;

public class AddEpoxyReceiptCommandValidator : AbstractValidator<AddEpoxyReceiptCommand>
{
    public AddEpoxyReceiptCommandValidator()
    {
        RuleFor(x => x.Quantity).NotEqual(0).WithMessage("اكتب الكمية");
        RuleFor(x => x.Note).MaximumLength(500);
    }
}

public class AddEpoxyReceiptCommandHandler(IApplicationDbContext db, IUser user, TimeProvider clock)
    : IRequestHandler<AddEpoxyReceiptCommand, Guid>
{
    public async Task<Guid> Handle(AddEpoxyReceiptCommand request, CancellationToken cancellationToken)
    {
        var entity = new EpoxyReceipt
        {
            Date = request.Date,
            Quantity = request.Quantity,
            Note = Text.Clean(request.Note),
            CreatedBy = user.UserName,
            Created = clock.GetUtcNow(),
        };
        db.EpoxyReceipts.Add(entity);
        await db.SaveChangesAsync(cancellationToken);
        return entity.Id;
    }
}

[Authorize(Roles = Roles.Admin)]
public record DeleteEpoxyReceiptCommand(Guid Id) : IRequest;

public class DeleteEpoxyReceiptCommandHandler(IApplicationDbContext db) : IRequestHandler<DeleteEpoxyReceiptCommand>
{
    public async Task Handle(DeleteEpoxyReceiptCommand request, CancellationToken cancellationToken)
    {
        var entity = await db.EpoxyReceipts.FindAsync([request.Id], cancellationToken)
                     ?? throw new NotFoundException(nameof(EpoxyReceipt), request.Id);
        db.EpoxyReceipts.Remove(entity);
        await db.SaveChangesAsync(cancellationToken);
    }
}
