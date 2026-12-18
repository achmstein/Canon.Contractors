using Canon.Projects.Application.Users;

namespace Canon.Projects.Application.Common.Interfaces;

public interface IIdentityService
{
    Task<List<UserDto>> GetUsersAsync(CancellationToken cancellationToken);
    Task<string> CreateUserAsync(string userName, string displayName, string role, string password, Guid? engineerId);
    Task UpdateUserAsync(string id, string displayName, string role, bool isActive, Guid? engineerId);
    Task<Guid?> GetEngineerIdAsync(string userId);
    Task ResetPasswordAsync(string id, string password);
}
