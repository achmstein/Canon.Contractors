using Canon.Projects.Application.Epoxy;
using Canon.Projects.Application.Sites.Commands;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Canon.Projects.Web.Endpoints;

public sealed record EpoxyInvoiceRequest(string? Supplier, string? InvoiceNumber, decimal? Amount);

/// <summary>Request, pay or undo the supplier's cheque for a delivery. <c>On</c> defaults to today.</summary>
public sealed record EpoxyPaymentRequest(PaymentAction Action, DateOnly? On, string? ChequeNumber);

public class Epoxy : IEndpointGroup
{
    static string? IEndpointGroup.RoutePrefix => "/api/epoxy";

    public static void Map(RouteGroupBuilder group)
    {
        group.MapGet(GetEpoxy);
        group.MapPost(AddEpoxyReceipt, "receipts");
        group.MapGet(GetEpoxyReceipt, "receipts/{id:guid}");
        group.MapPut(UpdateEpoxyInvoice, "receipts/{id:guid}/invoice");
        group.MapPost(UpdateEpoxyPayment, "receipts/{id:guid}/payment");
        group.MapDelete(DeleteEpoxyReceipt, "receipts/{id:guid}");
    }

    public static Task<EpoxyReceiptDto> GetEpoxyReceipt(ISender sender, Guid id) =>
        sender.Send(new GetEpoxyReceiptQuery(id));

    public static async Task<EpoxyReceiptDto> UpdateEpoxyInvoice(ISender sender, Guid id, EpoxyInvoiceRequest request)
    {
        await sender.Send(new UpdateEpoxyInvoiceCommand(id, request.Supplier, request.InvoiceNumber, request.Amount));
        return await sender.Send(new GetEpoxyReceiptQuery(id));
    }

    public static async Task<EpoxyReceiptDto> UpdateEpoxyPayment(ISender sender, Guid id, EpoxyPaymentRequest request)
    {
        await sender.Send(new UpdateEpoxyPaymentCommand(id, request.Action, request.On, request.ChequeNumber));
        return await sender.Send(new GetEpoxyReceiptQuery(id));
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
