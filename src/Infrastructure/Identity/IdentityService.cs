using Canon.Contractors.Application.Common.Exceptions;
using Canon.Contractors.Application.Common.Interfaces;
using Canon.Contractors.Application.Common.Security;
using Canon.Contractors.Application.Users;
using Microsoft.AspNetCore.Identity;

namespace Canon.Contractors.Infrastructure.Identity;

public class IdentityService(UserManager<ApplicationUser> users) : IIdentityService
{
    public async Task<List<UserDto>> GetUsersAsync(CancellationToken cancellationToken)
    {
        var list = await users.Users.OrderBy(u => u.UserName).ToListAsync(cancellationToken);
        var result = new List<UserDto>(list.Count);
        foreach (var u in list) result.Add(await ToDto(u));
        return result;
    }

    public async Task<string> CreateUserAsync(string userName, string displayName, string role, string password)
    {
        var user = new ApplicationUser { UserName = userName, DisplayName = displayName, MustChangePassword = true };
        Check(await users.CreateAsync(user, password));
        Check(await users.AddToRoleAsync(user, role));
        return user.Id;
    }

    public async Task UpdateUserAsync(string id, string displayName, string role, bool isActive)
    {
        var user = await users.FindByIdAsync(id) ?? throw new NotFoundException("User", id);
        var roleChanged = await SetRole(user, role);
        var deactivated = user.IsActive && !isActive;
        user.DisplayName = displayName;
        user.IsActive = isActive;
        Check(await users.UpdateAsync(user));
        if (roleChanged || deactivated) await users.UpdateSecurityStampAsync(user);
    }

    public async Task ResetPasswordAsync(string id, string password)
    {
        var user = await users.FindByIdAsync(id) ?? throw new NotFoundException("User", id);
        var token = await users.GeneratePasswordResetTokenAsync(user);
        Check(await users.ResetPasswordAsync(user, token, password));
        user.MustChangePassword = true;
        await users.SetLockoutEndDateAsync(user, null);
        await users.ResetAccessFailedCountAsync(user);
        Check(await users.UpdateAsync(user));
    }

    public async Task<UserDto> ToDto(ApplicationUser user) =>
        new(user.Id, user.UserName!, user.DisplayName, (await users.GetRolesAsync(user)).FirstOrDefault() ?? Roles.Viewer,
            user.IsActive, await users.IsLockedOutAsync(user));

    private async Task<bool> SetRole(ApplicationUser user, string role)
    {
        var current = await users.GetRolesAsync(user);
        if (current.Count == 1 && current[0] == role) return false;
        Check(await users.RemoveFromRolesAsync(user, current));
        Check(await users.AddToRoleAsync(user, role));
        return true;
    }

    public static void Check(IdentityResult result)
    {
        if (result.Succeeded) return;
        var field = result.Errors.Any(e => e.Code.Contains("UserName", StringComparison.Ordinal)) ? "userName" : "password";
        throw new ValidationException(field, string.Join(" ", result.Errors.Select(Translate)));
    }

    public static string Translate(IdentityError e) => e.Code switch
    {
        "PasswordTooShort" => "يجب ألا تقل كلمة السر عن 8 أحرف.",
        "PasswordRequiresDigit" => "يجب أن تحتوي على رقم.",
        "PasswordRequiresLower" => "يجب أن تحتوي على حرف إنجليزي صغير.",
        "PasswordRequiresUpper" => "يجب أن تحتوي على حرف إنجليزي كبير.",
        "PasswordRequiresNonAlphanumeric" => "يجب أن تحتوي على رمز.",
        "PasswordMismatch" => "كلمة السر الحالية غير صحيحة.",
        "DuplicateUserName" => "اسم المستخدم مستخدم من قبل.",
        "InvalidUserName" => "اسم المستخدم حروف إنجليزية وأرقام فقط.",
        _ => e.Description,
    };
}
