using Canon.Projects.Domain.Common;
using Canon.Projects.Domain.Sites;

namespace Canon.Projects.Domain.Epoxy;

/// <summary>
/// Epoxy delivered to the company's stores. When it comes from a supplier, the supplier is paid its
/// invoice in one cheque (100%), due as soon as the epoxy is in the stores. A negative quantity is
/// a correction and has no supplier.
/// </summary>
public class EpoxyReceipt : BaseEntity
{
    public DateOnly Date { get; set; }
    public decimal Quantity { get; set; }
    public string? Note { get; set; }
    public string? Supplier { get; set; }
    public string? InvoiceNumber { get; set; }
    public decimal? Amount { get; set; }
    public StagePayment Payment { get; private set; } = new();
    public string? CreatedBy { get; set; }
    public DateTimeOffset Created { get; set; }

    public bool HasSupplier => !string.IsNullOrWhiteSpace(Supplier);

    public void RequestCheque(DateOnly on)
    {
        EnsureSupplier();
        if (Payment.Status != PaymentStatus.NotRequested)
            throw new DomainException("AlreadyRequested", "سبق طلب شيك هذا التوريد.");
        if (on < Date)
            throw new DomainException("BeforeDelivery", "يستحق شيك الإيبوكسي عند التوريد إلى المخازن، لا قبله.");
        Payment.Request(on);
    }

    public void RecordPayment(DateOnly on, string? chequeNumber)
    {
        EnsureSupplier();
        if (Payment.Status == PaymentStatus.Paid)
            throw new DomainException("AlreadyPaid", "سبق صرف شيك هذا التوريد.");
        if (on < Date)
            throw new DomainException("BeforeDelivery", "يستحق شيك الإيبوكسي عند التوريد إلى المخازن، لا قبله.");
        if (Payment.RequestedOn is { } requested && on < requested)
            throw new DomainException("PaidBeforeRequested", "تاريخ الصرف قبل تاريخ طلب الشيك.");
        Payment.Pay(on, chequeNumber);
    }

    public void Undo()
    {
        if (Payment.Status == PaymentStatus.NotRequested)
            throw new DomainException("NothingToUndo", "لا يوجد ما يُتراجع عنه.");
        Payment.StepBack();
    }

    private void EnsureSupplier()
    {
        if (!HasSupplier)
            throw new DomainException("NoSupplier", "اكتب اسم المورد أولًا.");
    }
}
