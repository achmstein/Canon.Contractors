using Canon.Contractors.Domain.Common;
using Canon.Contractors.Domain.Sites;

namespace Canon.Contractors.Domain.Engineers;

public class Engineer : BaseEntity
{
    public string Name { get; set; } = "";
    public bool IsActive { get; set; } = true;
    public List<Site> Sites { get; set; } = [];
}
