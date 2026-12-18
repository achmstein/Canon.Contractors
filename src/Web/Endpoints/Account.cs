using System.Security.Claims;
using Canon.Projects.Application.Common.Exceptions;
using Canon.Projects.Application.Common.Security;
using Canon.Projects.Infrastructure.Identity;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;

namespace Canon.Projects.Web.Endpoints;

public sealed record SignInRequest(string UserName, string Password);

public sealed record ChangePasswordRequest(string CurrentPassword, string NewPassword);

/// <summary>The signed-in user. With an engineer, the app shows only that engineer's sites.</summary>
public sealed record MeDto(string Id, string UserName, string DisplayName, string Role, bool MustChangePassword, Guid? EngineerId);

public class Account : IEndpointGroup
{
    static string? IEndpointGroup.RoutePrefix => "/api/account";

    public static void Map(RouteGroupBuilder group)
    {
        group.MapPost(SignIn, "sign-in").AllowAnonymous();
        group.MapPost(SignOut, "sign-out").AllowAnonymous();
        group.MapGet(GetMe, "me");
        group.MapPost(ChangePassword, "change-password");
    }

    public static async Task<Results<Ok<MeDto>, ProblemHttpResult>> SignIn(
        SignInRequest request, SignInManager<ApplicationUser> signIn, UserManager<ApplicationUser> users)
    {
        var user = await users.FindByNameAsync(request.UserName.Trim());
        if (user is null || !user.IsActive) return Invalid();

        var result = await signIn.PasswordSignInAsync(user, request.Password, isPersistent: true, lockoutOnFailure: true);
        if (result.IsLockedOut)
            return TypedResults.Problem("أُغلق الحساب مؤقتًا بعد محاولات كثيرة. حاول بعد 15 دقيقة.", statusCode: StatusCodes.Status423Locked);
        if (!result.Succeeded) return Invalid();

        return TypedResults.Ok(await ToMe(user, users));
    }

    public static async Task<NoContent> SignOut(SignInManager<ApplicationUser> signIn)
    {
        await signIn.SignOutAsync();
        return TypedResults.NoContent();
    }

    public static async Task<MeDto> GetMe(ClaimsPrincipal principal, UserManager<ApplicationUser> users)
    {
        var user = await users.GetUserAsync(principal);
        if (user is not { IsActive: true }) throw new UnauthorizedAccessException();
        return await ToMe(user, users);
    }

    public static async Task<MeDto> ChangePassword(
        ChangePasswordRequest request, ClaimsPrincipal principal, UserManager<ApplicationUser> users, SignInManager<ApplicationUser> signIn)
    {
        var user = await users.GetUserAsync(principal) ?? throw new UnauthorizedAccessException();
        if (request.NewPassword == request.CurrentPassword)
            throw new ValidationException("newPassword", "اختر كلمة سر جديدة مختلفة عن الحالية.");
        IdentityService.Check(await users.ChangePasswordAsync(user, request.CurrentPassword, request.NewPassword));
        user.MustChangePassword = false;
        IdentityService.Check(await users.UpdateAsync(user));
        await signIn.RefreshSignInAsync(user);
        return await ToMe(user, users);
    }

    private static ProblemHttpResult Invalid() =>
        TypedResults.Problem("اسم المستخدم أو كلمة السر غير صحيحة.", statusCode: StatusCodes.Status401Unauthorized);

    private static async Task<MeDto> ToMe(ApplicationUser user, UserManager<ApplicationUser> users) =>
        new(user.Id, user.UserName!, user.DisplayName, (await users.GetRolesAsync(user)).FirstOrDefault() ?? Roles.Viewer, user.MustChangePassword, user.EngineerId);
}
