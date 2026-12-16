using Canon.Contractors.Domain.Common;
using Canon.Contractors.Domain.Contractors;
using Canon.Contractors.Domain.Engineers;

namespace Canon.Contractors.Domain.Sites;

/// <summary>
/// A site a contractor works on. The contractor is paid the final invoice in four stages
/// (60%, 80%, 90%, 100%), one cheque each, in order: a stage's cheque is requested, then paid.
/// </summary>
public class Site : BaseEntity
{
    public Guid ContractorId { get; set; }
    public Contractor Contractor { get; set; } = null!;
    public Guid? EngineerId { get; set; }
    public Engineer? Engineer { get; set; }

    public string Name { get; set; } = "";
    public string ContractNumber { get; set; } = "";

    /// <summary>The final invoice (المستخلص النهائي): the total the contractor is paid across the four stages.</summary>
    public decimal? FinalInvoice { get; set; }

    /// <summary>Kept for reference; they do not change what the contractor is paid.</summary>
    public decimal LeadGlass { get; set; }
    public decimal AcUnits { get; set; }

    /// <summary>The project was handed over to the client. Independent of payments.</summary>
    public bool IsDelivered { get; set; }

    public StagePayment Payment60 { get; private set; } = new();
    public StagePayment Payment80 { get; private set; } = new();
    public StagePayment Payment90 { get; private set; } = new();
    public StagePayment Payment100 { get; private set; } = new();

    public EpoxySupply EpoxySupply { get; private set; }
    public decimal? EpoxyQuantity { get; private set; }

    public string? Notes { get; set; }

    public int SortOrder { get; set; }
    public DateTimeOffset Created { get; set; }
    public DateTimeOffset LastModified { get; set; }
    public int Version { get; set; }

    public static readonly Stage[] Stages = [Stage.S60, Stage.S80, Stage.S90, Stage.S100];

    public StagePayment Payment(Stage stage) => stage switch
    {
        Stage.S60 => Payment60,
        Stage.S80 => Payment80,
        Stage.S90 => Payment90,
        Stage.S100 => Payment100,
        _ => throw new ArgumentOutOfRangeException(nameof(stage)),
    };

    /// <summary>Ask for this stage's cheque. The stages before it must already be paid.</summary>
    public void RequestCheque(Stage stage, DateOnly on)
    {
        var payment = Payment(stage);
        if (payment.Status != PaymentStatus.NotRequested)
            throw new DomainException("AlreadyRequested", $"شيك {(int)stage}% اتطلب قبل كده.");
        EnsureEarlierStagesPaid(stage);
        payment.Request(on);
    }

    /// <summary>Record that this stage's cheque was issued. Asking for it first is optional.</summary>
    public void RecordPayment(Stage stage, DateOnly on, string? chequeNumber)
    {
        var payment = Payment(stage);
        if (payment.Status == PaymentStatus.Paid)
            throw new DomainException("AlreadyPaid", $"دفعة {(int)stage}% اتصرفت قبل كده.");
        EnsureEarlierStagesPaid(stage);
        if (payment.RequestedOn is { } requested && on < requested)
            throw new DomainException("PaidBeforeRequested", "تاريخ الصرف قبل تاريخ طلب الشيك.");
        payment.Pay(on, chequeNumber);
    }

    /// <summary>Take back the last step on a stage, to fix a mistake. Later stages must not have started.</summary>
    public void Undo(Stage stage)
    {
        var payment = Payment(stage);
        if (payment.Status == PaymentStatus.NotRequested)
            throw new DomainException("NothingToUndo", $"مفيش حاجة تترجع في دفعة {(int)stage}%.");
        var later = Stages.Where(s => s > stage).FirstOrDefault(s => Payment(s).Status != PaymentStatus.NotRequested);
        if (later != default)
            throw new DomainException("LaterStageStarted", $"ارجع دفعة {(int)later}% الأول.");
        payment.StepBack();
    }

    /// <summary>Load a stage as it was recorded elsewhere (the original sheet). No order checks.</summary>
    public void RestorePayment(Stage stage, PaymentStatus status, DateOnly? requestedOn, DateOnly? paidOn, string? chequeNumber = null) =>
        Payment(stage).Restore(status, requestedOn, paidOn, chequeNumber);

    public void SetEpoxy(EpoxySupply supply, decimal? quantity)
    {
        EpoxySupply = supply;
        EpoxyQuantity = supply == EpoxySupply.None ? null : quantity;
    }

    private void EnsureEarlierStagesPaid(Stage stage)
    {
        var unpaid = Stages.Where(s => s < stage).FirstOrDefault(s => Payment(s).Status != PaymentStatus.Paid);
        if (unpaid != default)
            throw new DomainException("EarlierStageUnpaid", $"دفعة {(int)unpaid}% لسه ما اتصرفتش. الدفعات بتتصرف بالترتيب.");
    }
}
