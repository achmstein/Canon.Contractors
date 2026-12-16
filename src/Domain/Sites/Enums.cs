namespace Canon.Contractors.Domain.Sites;

/// <summary>The four payment stages of a site. Each is paid to the contractor by its own cheque.</summary>
public enum Stage
{
    S60 = 60,
    S80 = 80,
    S90 = 90,
    S100 = 100,
}

/// <summary>Where one stage's cheque stands: not asked for yet, asked for, or paid (issued).</summary>
public enum PaymentStatus
{
    NotRequested = 0,
    Requested = 1,
    Paid = 2,
}

/// <summary>Where a site stands overall, derived from its four cheques.</summary>
public enum SitePhase
{
    /// <summary>No cheque paid or requested yet.</summary>
    NotStarted = 0,
    /// <summary>Some stages paid; the next cheque has not been requested.</summary>
    InProgress = 1,
    /// <summary>A cheque was requested and is waiting to be issued.</summary>
    AwaitingCheque = 2,
    /// <summary>All four stages paid.</summary>
    Completed = 3,
}

public enum EpoxySupply
{
    None = 0,
    OnUs = 1,
    OnContractor = 2,
}

/// <summary>Things on a site that need someone's attention, most urgent first.</summary>
public enum SiteAlert
{
    /// <summary>A cheque was requested and has waited longer than the allowed days.</summary>
    ChequeOverdue,
    /// <summary>No cheque has moved for longer than the allowed days, and none is requested.</summary>
    NoProgress,
    /// <summary>The final invoice is missing, so stage amounts are unknown.</summary>
    MissingInvoice,
    Duplicate,
    EpoxyQuantityMissing,
}
