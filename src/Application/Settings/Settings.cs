using Canon.Projects.Application.Common.Interfaces;
using Canon.Projects.Application.Common.Security;
using Canon.Projects.Domain.Settings;

namespace Canon.Projects.Application.Settings;

public sealed record SettingsDto
{
    public required int NoProgressDays { get; init; }
    public required int ChequeOverdueDays { get; init; }
    public required decimal Share60 { get; init; }
    public required decimal Share80 { get; init; }
    public required decimal Share90 { get; init; }
    public required decimal Share100 { get; init; }
    public required decimal WithholdingTaxRate { get; init; }
    public required string EpoxyItemName { get; init; } = "";
    public required string EpoxyUnit { get; init; } = "";
    public required string EpoxyPartNumber { get; init; } = "";
    public required decimal EpoxyMinimum { get; init; }

    public static SettingsDto From(SystemSettings s) => new()
    {
        NoProgressDays = s.NoProgressDays,
        ChequeOverdueDays = s.ChequeOverdueDays,
        Share60 = s.Share60,
        Share80 = s.Share80,
        Share90 = s.Share90,
        Share100 = s.Share100,
        WithholdingTaxRate = s.WithholdingTaxRate,
        EpoxyItemName = s.EpoxyItemName,
        EpoxyUnit = s.EpoxyUnit,
        EpoxyPartNumber = s.EpoxyPartNumber,
        EpoxyMinimum = s.EpoxyMinimum,
    };
}

[Authorize]
public record GetSettingsQuery : IRequest<SettingsDto>;

public class GetSettingsQueryHandler(IApplicationDbContext db) : IRequestHandler<GetSettingsQuery, SettingsDto>
{
    public async Task<SettingsDto> Handle(GetSettingsQuery request, CancellationToken cancellationToken) =>
        SettingsDto.From(await db.Settings.AsNoTracking().SingleAsync(cancellationToken));
}

[Authorize(Roles = Roles.Admin)]
public record UpdateSettingsCommand : IRequest
{
    public required int NoProgressDays { get; init; }
    public required int ChequeOverdueDays { get; init; }
    public required decimal Share60 { get; init; }
    public required decimal Share80 { get; init; }
    public required decimal Share90 { get; init; }
    public required decimal Share100 { get; init; }
    public required decimal WithholdingTaxRate { get; init; }
    public required string EpoxyItemName { get; init; } = "";
    public required string EpoxyUnit { get; init; } = "";
    public required string EpoxyPartNumber { get; init; } = "";
    public required decimal EpoxyMinimum { get; init; }
}

public class UpdateSettingsCommandValidator : AbstractValidator<UpdateSettingsCommand>
{
    public UpdateSettingsCommandValidator()
    {
        RuleFor(x => x.NoProgressDays).InclusiveBetween(1, 3650);
        RuleFor(x => x.ChequeOverdueDays).InclusiveBetween(1, 3650);
        RuleFor(x => new[] { x.Share60, x.Share80, x.Share90, x.Share100 })
            .Must(s => s.All(v => v is >= 0 and <= 1))
            .OverridePropertyName("shares")
            .WithMessage("يجب أن تكون كل نسبة بين 0 و100%");
        RuleFor(x => x.Share60 + x.Share80 + x.Share90 + x.Share100)
            .Equal(1m)
            .OverridePropertyName("shares")
            .WithMessage("يجب أن يكون مجموع النسب 100%");
        RuleFor(x => x.WithholdingTaxRate).InclusiveBetween(0, 1).WithMessage("يجب أن تكون نسبة الضريبة بين 0 و100%");
        RuleFor(x => x.EpoxyItemName).NotEmpty().MaximumLength(100);
        RuleFor(x => x.EpoxyUnit).NotEmpty().MaximumLength(20);
        RuleFor(x => x.EpoxyPartNumber).MaximumLength(50);
        RuleFor(x => x.EpoxyMinimum).GreaterThanOrEqualTo(0);
    }
}

public class UpdateSettingsCommandHandler(IApplicationDbContext db) : IRequestHandler<UpdateSettingsCommand>
{
    public async Task Handle(UpdateSettingsCommand request, CancellationToken cancellationToken)
    {
        var s = await db.Settings.SingleAsync(cancellationToken);
        s.NoProgressDays = request.NoProgressDays;
        s.ChequeOverdueDays = request.ChequeOverdueDays;
        s.Share60 = request.Share60;
        s.Share80 = request.Share80;
        s.Share90 = request.Share90;
        s.Share100 = request.Share100;
        s.WithholdingTaxRate = request.WithholdingTaxRate;
        s.EpoxyItemName = request.EpoxyItemName.Trim();
        s.EpoxyUnit = request.EpoxyUnit.Trim();
        s.EpoxyPartNumber = request.EpoxyPartNumber.Trim();
        s.EpoxyMinimum = request.EpoxyMinimum;
        await db.SaveChangesAsync(cancellationToken);
    }
}
