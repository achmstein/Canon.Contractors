using Canon.Projects.Application.Common.Exceptions;
using Canon.Projects.Application.Common.Interfaces;
using Canon.Projects.Application.Common.Security;

namespace Canon.Projects.Application.Users;

/// <summary>A user account. With an engineer, it sees and works on only that engineer's sites.</summary>
public sealed record UserDto(string Id, string UserName, string DisplayName, string Role, bool IsActive, bool IsLockedOut, Guid? EngineerId);

[Authorize(Roles = Roles.Admin)]
public record GetUsersQuery : IRequest<List<UserDto>>;

public class GetUsersQueryHandler(IIdentityService identity) : IRequestHandler<GetUsersQuery, List<UserDto>>
{
    public Task<List<UserDto>> Handle(GetUsersQuery request, CancellationToken cancellationToken) =>
        identity.GetUsersAsync(cancellationToken);
}

[Authorize(Roles = Roles.Admin)]
public record CreateUserCommand(string UserName, string DisplayName, string Role, string Password, Guid? EngineerId = null) : IRequest<string>;

public class CreateUserCommandValidator : AbstractValidator<CreateUserCommand>
{
    public CreateUserCommandValidator()
    {
        RuleFor(x => x.UserName).NotEmpty().MaximumLength(50)
            .Matches("^[a-zA-Z0-9._-]+$").WithMessage("اسم المستخدم حروف إنجليزية وأرقام فقط");
        RuleFor(x => x.DisplayName).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Role).Must(r => Roles.All.Contains(r)).WithMessage("صلاحية غير معروفة");
        RuleFor(x => x.Password).NotEmpty();
    }
}

public class CreateUserCommandHandler(IIdentityService identity) : IRequestHandler<CreateUserCommand, string>
{
    public Task<string> Handle(CreateUserCommand request, CancellationToken cancellationToken) =>
        identity.CreateUserAsync(request.UserName.Trim(), request.DisplayName.Trim(), request.Role, request.Password, request.EngineerId);
}

[Authorize(Roles = Roles.Admin)]
public record UpdateUserCommand(string Id, string DisplayName, string Role, bool IsActive, Guid? EngineerId = null) : IRequest;

public class UpdateUserCommandValidator : AbstractValidator<UpdateUserCommand>
{
    public UpdateUserCommandValidator()
    {
        RuleFor(x => x.DisplayName).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Role).Must(r => Roles.All.Contains(r)).WithMessage("صلاحية غير معروفة");
    }
}

public class UpdateUserCommandHandler(IIdentityService identity, IUser user) : IRequestHandler<UpdateUserCommand>
{
    public Task Handle(UpdateUserCommand request, CancellationToken cancellationToken)
    {
        if (request.Id == user.Id && (!request.IsActive || request.Role != Roles.Admin))
            throw new ConflictException("Self", "لا يمكنك إيقاف حسابك أو إزالة صلاحية المدير عن نفسك.");
        return identity.UpdateUserAsync(request.Id, request.DisplayName.Trim(), request.Role, request.IsActive, request.EngineerId);
    }
}

[Authorize(Roles = Roles.Admin)]
public record ResetUserPasswordCommand(string Id, string Password) : IRequest;

public class ResetUserPasswordCommandHandler(IIdentityService identity) : IRequestHandler<ResetUserPasswordCommand>
{
    public Task Handle(ResetUserPasswordCommand request, CancellationToken cancellationToken) =>
        identity.ResetPasswordAsync(request.Id, request.Password);
}
