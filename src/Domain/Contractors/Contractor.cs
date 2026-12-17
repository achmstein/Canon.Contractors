using Canon.Projects.Domain.Common;
using Canon.Projects.Domain.Sites;

namespace Canon.Projects.Domain.Contractors;

public class Contractor : BaseEntity
{
    public string Name { get; set; } = "";
    public string? Alias { get; set; }
    public string? Phone { get; set; }
    public bool IsActive { get; set; } = true;
    public List<Site> Sites { get; set; } = [];
}
