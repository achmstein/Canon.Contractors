using Canon.Contractors.Application.Engineers;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Canon.Contractors.Web.Endpoints;

public class Engineers : IEndpointGroup
{
    static string? IEndpointGroup.RoutePrefix => "/api/engineers";

    public static void Map(RouteGroupBuilder group)
    {
        group.MapGet(GetEngineers);
        group.MapPost(CreateEngineer);
        group.MapPut(UpdateEngineer, "{id:guid}");
        group.MapDelete(DeleteEngineer, "{id:guid}");
    }

    public static Task<List<EngineerDto>> GetEngineers(ISender sender) =>
        sender.Send(new GetEngineersQuery());

    public static Task<Guid> CreateEngineer(ISender sender, CreateEngineerCommand command) =>
        sender.Send(command);

    public static async Task<NoContent> UpdateEngineer(ISender sender, Guid id, UpdateEngineerCommand command)
    {
        await sender.Send(command with { Id = id });
        return TypedResults.NoContent();
    }

    public static async Task<NoContent> DeleteEngineer(ISender sender, Guid id)
    {
        await sender.Send(new DeleteEngineerCommand(id));
        return TypedResults.NoContent();
    }
}
