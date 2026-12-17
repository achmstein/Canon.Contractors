using Canon.Projects.Application.Sites;
using Canon.Projects.Application.Sites.Commands;
using Canon.Projects.Application.Sites.Queries;
using Canon.Projects.Domain.Sites;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Canon.Projects.Web.Endpoints;

/// <summary>Request, pay or undo one stage's cheque. <c>On</c> defaults to today.</summary>
public sealed record PaymentRequest(PaymentAction Action, DateOnly? On, string? ChequeNumber, int Version,
    PaymentTrack Track = PaymentTrack.Contractor);

public class Sites : IEndpointGroup
{
    static string? IEndpointGroup.RoutePrefix => "/api/sites";

    public static void Map(RouteGroupBuilder group)
    {
        group.MapGet(GetSites);
        group.MapGet(GetSite, "{id:guid}");
        group.MapGet(GetSiteHistory, "{id:guid}/history");
        group.MapGet(ExportSites, "export");
        group.MapPost(CreateSite);
        group.MapPut(UpdateSite, "{id:guid}");
        group.MapPost(UpdatePayment, "{id:guid}/payments/{stage:int}");
        group.MapDelete(DeleteSite, "{id:guid}");
    }

    public static Task<List<SiteDto>> GetSites(ISender sender, Guid? contractorId) =>
        sender.Send(new GetSitesQuery(contractorId));

    public static Task<SiteDto> GetSite(ISender sender, Guid id) =>
        sender.Send(new GetSiteQuery(id));

    public static Task<List<SiteHistoryDto>> GetSiteHistory(ISender sender, Guid id) =>
        sender.Send(new GetSiteHistoryQuery(id));

    public static async Task<FileContentHttpResult> ExportSites(ISender sender, Guid? contractorId)
    {
        var file = await sender.Send(new ExportSitesQuery(contractorId));
        return TypedResults.File(file.Content, file.ContentType, file.FileName);
    }

    public static async Task<SiteDto> CreateSite(ISender sender, CreateSiteCommand command)
    {
        var id = await sender.Send(command);
        return await sender.Send(new GetSiteQuery(id));
    }

    public static async Task<SiteDto> UpdateSite(ISender sender, Guid id, UpdateSiteCommand command)
    {
        await sender.Send(command with { Id = id });
        return await sender.Send(new GetSiteQuery(id));
    }

    public static async Task<SiteDto> UpdatePayment(ISender sender, Guid id, int stage, PaymentRequest request)
    {
        await sender.Send(new UpdatePaymentCommand(id, stage, request.Action, request.On, request.ChequeNumber, request.Version, request.Track));
        return await sender.Send(new GetSiteQuery(id));
    }

    public static async Task<NoContent> DeleteSite(ISender sender, Guid id)
    {
        await sender.Send(new DeleteSiteCommand(id));
        return TypedResults.NoContent();
    }
}
