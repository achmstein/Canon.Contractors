using Canon.Contractors.Domain.Common;
using Canon.Contractors.Domain.Sites;

namespace Canon.Contractors.Domain.Contractors;

public class Contractor : BaseEntity
{
    public string Name { get; set; } = "";
    public string? Alias { get; set; }
    public string? Phone { get; set; }
    public bool IsActive { get; set; } = true;
    public List<Site> Sites { get; set; } = [];
}
