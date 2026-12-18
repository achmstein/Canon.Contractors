using Canon.Projects.Application.Common;
using Canon.Projects.Application.Common.Exceptions;
using Canon.Projects.Application.Common.Interfaces;
using Canon.Projects.Application.Common.Security;
using Canon.Projects.Domain.Engineers;

namespace Canon.Projects.Application.Engineers;

public sealed record EngineerDto(Guid Id, string Name, bool IsActive, int Sites);

[Authorize]
public record GetEngineersQuery : IRequest<List<EngineerDto>>;

public class GetEngineersQueryHandler(IApplicationDbContext db) : IRequestHandler<GetEngineersQuery, List<EngineerDto>>
{
    public Task<List<EngineerDto>> Handle(GetEngineersQuery request, CancellationToken cancellationToken) =>
        db.Engineers.AsNoTracking()
            .OrderBy(e => e.Name)
            .Select(e => new EngineerDto(e.Id, e.Name, e.IsActive, e.Sites.Count))
            .ToListAsync(cancellationToken);
}

public abstract record EngineerFields
{
    public string Name { get; init; } = "";
    public bool IsActive { get; init; } = true;
}

public class EngineerFieldsValidator<T> : AbstractValidator<T> where T : EngineerFields
{
    public EngineerFieldsValidator(IApplicationDbContext db, Func<T, Guid?> self)
    {
        RuleFor(x => x.Name).NotEmpty().WithMessage("اكتب الاسم").MaximumLength(100);
        RuleFor(x => x)
            .MustAsync(async (x, ct) =>
            {
                var name = Text.Clean(x.Name);
                var id = self(x);
                return !await db.Engineers.AnyAsync(e => e.Name == name && e.Id != id, ct);
            })
            .OverridePropertyName("name")
            .WithMessage("الاسم مستخدم من قبل");
    }
}

[Authorize(Roles = Roles.Editors, AllSites = true)]
public record CreateEngineerCommand : EngineerFields, IRequest<Guid>;

public class CreateEngineerCommandValidator(IApplicationDbContext db)
    : EngineerFieldsValidator<CreateEngineerCommand>(db, _ => null);

public class CreateEngineerCommandHandler(IApplicationDbContext db) : IRequestHandler<CreateEngineerCommand, Guid>
{
    public async Task<Guid> Handle(CreateEngineerCommand request, CancellationToken cancellationToken)
    {
        var entity = new Engineer { Name = Text.Clean(request.Name)!, IsActive = request.IsActive };
        db.Engineers.Add(entity);
        await db.SaveChangesAsync(cancellationToken);
        return entity.Id;
    }
}

[Authorize(Roles = Roles.Editors, AllSites = true)]
public record UpdateEngineerCommand : EngineerFields, IRequest
{
    public Guid Id { get; init; }
}

public class UpdateEngineerCommandValidator(IApplicationDbContext db)
    : EngineerFieldsValidator<UpdateEngineerCommand>(db, x => x.Id);

public class UpdateEngineerCommandHandler(IApplicationDbContext db) : IRequestHandler<UpdateEngineerCommand>
{
    public async Task Handle(UpdateEngineerCommand request, CancellationToken cancellationToken)
    {
        var entity = await db.Engineers.FindAsync([request.Id], cancellationToken)
                     ?? throw new NotFoundException(nameof(Engineer), request.Id);
        entity.Name = Text.Clean(request.Name)!;
        entity.IsActive = request.IsActive;
        await db.SaveChangesAsync(cancellationToken);
    }
}

[Authorize(Roles = Roles.Admin)]
public record DeleteEngineerCommand(Guid Id) : IRequest;

public class DeleteEngineerCommandHandler(IApplicationDbContext db) : IRequestHandler<DeleteEngineerCommand>
{
    public async Task Handle(DeleteEngineerCommand request, CancellationToken cancellationToken)
    {
        var entity = await db.Engineers.FindAsync([request.Id], cancellationToken)
                     ?? throw new NotFoundException(nameof(Engineer), request.Id);
        if (await db.Sites.AnyAsync(s => s.EngineerId == request.Id, cancellationToken))
            throw new ConflictException("HasSites", "للمهندس مواقع مسجلة. أوقفه بدلًا من حذفه.");
        db.Engineers.Remove(entity);
        await db.SaveChangesAsync(cancellationToken);
    }
}
