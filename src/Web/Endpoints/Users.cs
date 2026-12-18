using Canon.Projects.Application.Users;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Canon.Projects.Web.Endpoints;

public sealed record UpdateUserRequest(string DisplayName, string Role, bool IsActive, Guid? EngineerId = null);

public sealed record ResetPasswordRequest(string Password);

public class Users : IEndpointGroup
{
    static string? IEndpointGroup.RoutePrefix => "/api/users";

    public static void Map(RouteGroupBuilder group)
    {
        group.MapGet(GetUsers);
        group.MapPost(CreateUser);
        group.MapPut(UpdateUser, "{id}");
        group.MapPost(ResetUserPassword, "{id}/reset-password");
    }

    public static Task<List<UserDto>> GetUsers(ISender sender) =>
        sender.Send(new GetUsersQuery());

    public static Task<string> CreateUser(ISender sender, CreateUserCommand command) =>
        sender.Send(command);

    public static async Task<NoContent> UpdateUser(ISender sender, string id, UpdateUserRequest request)
    {
        await sender.Send(new UpdateUserCommand(id, request.DisplayName, request.Role, request.IsActive, request.EngineerId));
        return TypedResults.NoContent();
    }

    public static async Task<NoContent> ResetUserPassword(ISender sender, string id, ResetPasswordRequest request)
    {
        await sender.Send(new ResetUserPasswordCommand(id, request.Password));
        return TypedResults.NoContent();
    }
}
