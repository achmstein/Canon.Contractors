using Canon.Contractors.Application.Users;

namespace Canon.Contractors.Application.Common.Interfaces;

public interface IIdentityService
{
    Task<List<UserDto>> GetUsersAsync(CancellationToken cancellationToken);
    Task<string> CreateUserAsync(string userName, string displayName, string role, string password);
    Task UpdateUserAsync(string id, string displayName, string role, bool isActive);
    Task ResetPasswordAsync(string id, string password);
}
