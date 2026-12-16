using System.Security.Claims;
using Canon.Contractors.Application.Common.Interfaces;

namespace Canon.Contractors.Web.Services;

public class CurrentUser(IHttpContextAccessor accessor) : IUser
{
    private ClaimsPrincipal? Principal => accessor.HttpContext?.User;

    public string? Id => Principal?.FindFirstValue(ClaimTypes.NameIdentifier);

    public string? UserName => Principal?.Identity?.Name;

    public IReadOnlyList<string> Roles =>
        Principal?.FindAll(ClaimTypes.Role).Select(c => c.Value).ToList() ?? [];
}
