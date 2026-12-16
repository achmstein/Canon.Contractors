using Canon.Contractors.Application.Epoxy;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Canon.Contractors.Web.Endpoints;

public class Epoxy : IEndpointGroup
{
    static string? IEndpointGroup.RoutePrefix => "/api/epoxy";

    public static void Map(RouteGroupBuilder group)
    {
        group.MapGet(GetEpoxy);
        group.MapPost(AddEpoxyReceipt, "receipts");
        group.MapDelete(DeleteEpoxyReceipt, "receipts/{id:guid}");
    }

    public static Task<EpoxyDto> GetEpoxy(ISender sender) =>
        sender.Send(new GetEpoxyQuery());

    public static Task<Guid> AddEpoxyReceipt(ISender sender, AddEpoxyReceiptCommand command) =>
        sender.Send(command);

    public static async Task<NoContent> DeleteEpoxyReceipt(ISender sender, Guid id)
    {
        await sender.Send(new DeleteEpoxyReceiptCommand(id));
        return TypedResults.NoContent();
    }
}
