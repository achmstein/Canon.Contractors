using Canon.Projects.Application.Common;
using Canon.Projects.Application.Common.Exceptions;
using Canon.Projects.Application.Common.Interfaces;
using Canon.Projects.Application.Common.Security;
using Canon.Projects.Domain.Contractors;

namespace Canon.Projects.Application.Contractors;

public sealed record ContractorDto(Guid Id, string Name, string? Alias, string? Phone, bool IsActive, int Sites);

[Authorize]
public record GetContractorsQuery : IRequest<List<ContractorDto>>;

public class GetContractorsQueryHandler(IApplicationDbContext db) : IRequestHandler<GetContractorsQuery, List<ContractorDto>>
{
    public Task<List<ContractorDto>> Handle(GetContractorsQuery request, CancellationToken cancellationToken) =>
        db.Contractors.AsNoTracking()
            .OrderBy(c => c.Name)
            .Select(c => new ContractorDto(c.Id, c.Name, c.Alias, c.Phone, c.IsActive, c.Sites.Count))
            .ToListAsync(cancellationToken);
}

public abstract record ContractorFields
{
    public string Name { get; init; } = "";
    public string? Alias { get; init; }
    public string? Phone { get; init; }
    public bool IsActive { get; init; } = true;
}

public class ContractorFieldsValidator<T> : AbstractValidator<T> where T : ContractorFields
{
    public ContractorFieldsValidator(IApplicationDbContext db, Func<T, Guid?> self)
    {
        RuleFor(x => x.Name).NotEmpty().WithMessage("اكتب الاسم").MaximumLength(200);
        RuleFor(x => x.Alias).MaximumLength(100);
        RuleFor(x => x.Phone).MaximumLength(50);
        RuleFor(x => x)
            .MustAsync(async (x, ct) =>
            {
                var name = Text.Clean(x.Name);
                var id = self(x);
                return !await db.Contractors.AnyAsync(c => c.Name == name && c.Id != id, ct);
            })
            .OverridePropertyName("name")
            .WithMessage("الاسم مستخدم من قبل");
    }
}

[Authorize(Roles = Roles.Editors, AllSites = true)]
public record CreateContractorCommand : ContractorFields, IRequest<Guid>;

public class CreateContractorCommandValidator(IApplicationDbContext db)
    : ContractorFieldsValidator<CreateContractorCommand>(db, _ => null);

public class CreateContractorCommandHandler(IApplicationDbContext db) : IRequestHandler<CreateContractorCommand, Guid>
{
    public async Task<Guid> Handle(CreateContractorCommand request, CancellationToken cancellationToken)
    {
        var entity = new Contractor
        {
            Name = Text.Clean(request.Name)!,
            Alias = Text.Clean(request.Alias),
            Phone = Text.Clean(request.Phone),
            IsActive = request.IsActive,
        };
        db.Contractors.Add(entity);
        await db.SaveChangesAsync(cancellationToken);
        return entity.Id;
    }
}

[Authorize(Roles = Roles.Editors, AllSites = true)]
public record UpdateContractorCommand : ContractorFields, IRequest
{
    public Guid Id { get; init; }
}

public class UpdateContractorCommandValidator(IApplicationDbContext db)
    : ContractorFieldsValidator<UpdateContractorCommand>(db, x => x.Id);

public class UpdateContractorCommandHandler(IApplicationDbContext db) : IRequestHandler<UpdateContractorCommand>
{
    public async Task Handle(UpdateContractorCommand request, CancellationToken cancellationToken)
    {
        var entity = await db.Contractors.FindAsync([request.Id], cancellationToken)
                     ?? throw new NotFoundException(nameof(Contractor), request.Id);
        entity.Name = Text.Clean(request.Name)!;
        entity.Alias = Text.Clean(request.Alias);
        entity.Phone = Text.Clean(request.Phone);
        entity.IsActive = request.IsActive;
        await db.SaveChangesAsync(cancellationToken);
    }
}

[Authorize(Roles = Roles.Admin)]
public record DeleteContractorCommand(Guid Id) : IRequest;

public class DeleteContractorCommandHandler(IApplicationDbContext db) : IRequestHandler<DeleteContractorCommand>
{
    public async Task Handle(DeleteContractorCommand request, CancellationToken cancellationToken)
    {
        var entity = await db.Contractors.FindAsync([request.Id], cancellationToken)
                     ?? throw new NotFoundException(nameof(Contractor), request.Id);
        if (await db.Sites.AnyAsync(s => s.ContractorId == request.Id, cancellationToken))
            throw new ConflictException("HasSites", "للمقاول مواقع مسجلة. أوقفه بدلًا من حذفه.");
        db.Contractors.Remove(entity);
        await db.SaveChangesAsync(cancellationToken);
    }
}
