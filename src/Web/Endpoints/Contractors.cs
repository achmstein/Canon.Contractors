using Canon.Contractors.Application.Contractors;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Canon.Contractors.Web.Endpoints;

public class Contractors : IEndpointGroup
{
    static string? IEndpointGroup.RoutePrefix => "/api/contractors";

    public static void Map(RouteGroupBuilder group)
    {
        group.MapGet(GetContractors);
        group.MapPost(CreateContractor);
        group.MapPut(UpdateContractor, "{id:guid}");
        group.MapDelete(DeleteContractor, "{id:guid}");
    }

    public static Task<List<ContractorDto>> GetContractors(ISender sender) =>
        sender.Send(new GetContractorsQuery());

    public static Task<Guid> CreateContractor(ISender sender, CreateContractorCommand command) =>
        sender.Send(command);

    public static async Task<NoContent> UpdateContractor(ISender sender, Guid id, UpdateContractorCommand command)
    {
        await sender.Send(command with { Id = id });
        return TypedResults.NoContent();
    }

    public static async Task<NoContent> DeleteContractor(ISender sender, Guid id)
    {
        await sender.Send(new DeleteContractorCommand(id));
        return TypedResults.NoContent();
    }
}
