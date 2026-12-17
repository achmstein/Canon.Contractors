using Canon.Projects.Domain.Sites;

namespace Canon.Projects.Domain.Settings;

public class SystemSettings
{
    public const int SingletonId = 1;

    public int Id { get; set; } = SingletonId;
    /// <summary>A site with no cheque requested and none paid for this many days needs a follow-up.</summary>
    public int NoProgressDays { get; set; } = 90;
    /// <summary>A requested cheque not issued after this many days is overdue.</summary>
    public int ChequeOverdueDays { get; set; } = 30;
    public decimal Share60 { get; set; } = 0.6m;
    public decimal Share80 { get; set; } = 0.2m;
    public decimal Share90 { get; set; } = 0.1m;
    public decimal Share100 { get; set; } = 0.1m;
    /// <summary>Withholding tax (ضريبة المنبع) taken off each cheque, as a fraction: 0.01 is 1%.</summary>
    public decimal WithholdingTaxRate { get; set; } = 0.01m;
    public string EpoxyItemName { get; set; } = "ايبوكسي";
    public string EpoxyUnit { get; set; } = "كجم";

    /// <summary>The store's part number for epoxy, printed on the store issue request.</summary>
    public string EpoxyPartNumber { get; set; } = "1092";
    public decimal EpoxyMinimum { get; set; }

    public decimal ShareFor(Stage stage) => stage switch
    {
        Stage.S60 => Share60,
        Stage.S80 => Share80,
        Stage.S90 => Share90,
        Stage.S100 => Share100,
        _ => throw new ArgumentOutOfRangeException(nameof(stage)),
    };
}
