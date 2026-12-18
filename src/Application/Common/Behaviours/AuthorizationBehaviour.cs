using System.Reflection;
using Canon.Projects.Application.Common.Exceptions;
using Canon.Projects.Application.Common.Interfaces;
using Canon.Projects.Application.Common.Security;

namespace Canon.Projects.Application.Common.Behaviours;

public class AuthorizationBehaviour<TRequest, TResponse>(IUser user, SiteScope scope) : IPipelineBehavior<TRequest, TResponse>
    where TRequest : notnull
{
    public async Task<TResponse> Handle(TRequest request, RequestHandlerDelegate<TResponse> next, CancellationToken cancellationToken)
    {
        var attributes = request.GetType().GetCustomAttributes<AuthorizeAttribute>().ToList();
        if (attributes.Count == 0) return await next(cancellationToken);

        if (user.Id is null) throw new UnauthorizedAccessException();

        foreach (var roles in attributes.Select(a => a.Roles).Where(r => !string.IsNullOrWhiteSpace(r)))
        {
            var allowed = roles.Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
            if (!allowed.Any(user.Roles.Contains)) throw new ForbiddenAccessException();
        }

        if (attributes.Any(a => a.AllSites) && await scope.EngineerAsync() is not null) throw new ForbiddenAccessException();

        return await next(cancellationToken);
    }
}
