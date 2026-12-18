using Canon.Projects.Application.Common.Exceptions;
using Canon.Projects.Application.Common.Interfaces;
using Canon.Projects.Domain.Sites;

namespace Canon.Projects.Application.Common.Security;

/// <summary>
/// Which sites the signed-in user works on. An account tied to an engineer sees and changes only
/// that engineer's sites; its role still decides whether it can change them. Any other account sees all.
/// </summary>
public sealed class SiteScope(IUser user, IIdentityService identity)
{
    private Task<Guid?>? engineer;

    /// <summary>The engineer the account is tied to, or null when it sees every site.</summary>
    public Task<Guid?> EngineerAsync() =>
        engineer ??= user.Id is null ? Task.FromResult<Guid?>(null) : identity.GetEngineerIdAsync(user.Id);

    /// <summary>The site, as if it did not exist, when it is not one of the account's.</summary>
    public async Task CheckAsync(Site site)
    {
        if (await EngineerAsync() is { } e && site.EngineerId != e) throw new NotFoundException(nameof(Site), site.Id);
    }
}
