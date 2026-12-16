using Canon.Contractors.Domain.Common;

namespace Canon.Contractors.Domain.Epoxy;

public class EpoxyReceipt : BaseEntity
{
    public DateOnly Date { get; set; }
    public decimal Quantity { get; set; }
    public string? Note { get; set; }
    public string? CreatedBy { get; set; }
    public DateTimeOffset Created { get; set; }
}
