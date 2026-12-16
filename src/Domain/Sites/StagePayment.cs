namespace Canon.Contractors.Domain.Sites;

/// <summary>
/// One stage's cheque: requested on a date, then paid (issued) on a date, with its number.
/// Changed only through <see cref="Site"/>, which keeps the stages in order.
/// </summary>
public sealed class StagePayment
{
    public PaymentStatus Status { get; private set; }
    public DateOnly? RequestedOn { get; private set; }
    public DateOnly? PaidOn { get; private set; }
    public string? ChequeNumber { get; private set; }

    internal void Request(DateOnly on)
    {
        Status = PaymentStatus.Requested;
        RequestedOn = on;
    }

    internal void Pay(DateOnly on, string? chequeNumber)
    {
        Status = PaymentStatus.Paid;
        PaidOn = on;
        ChequeNumber = chequeNumber;
    }

    /// <summary>One step back: paid → requested (or not requested, if it never was), requested → not requested.</summary>
    internal void StepBack()
    {
        if (Status == PaymentStatus.Paid)
        {
            Status = RequestedOn is null ? PaymentStatus.NotRequested : PaymentStatus.Requested;
            PaidOn = null;
            ChequeNumber = null;
        }
        else
        {
            Status = PaymentStatus.NotRequested;
            RequestedOn = null;
        }
    }

    internal void Restore(PaymentStatus status, DateOnly? requestedOn, DateOnly? paidOn, string? chequeNumber) =>
        (Status, RequestedOn, PaidOn, ChequeNumber) = (status, requestedOn, paidOn, chequeNumber);
}
