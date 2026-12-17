using Canon.Projects.Domain.Common;
using Canon.Projects.Domain.Sites;

namespace Canon.Projects.Domain.Engineers;

public class Engineer : BaseEntity
{
    public string Name { get; set; } = "";
    public bool IsActive { get; set; } = true;
    public List<Site> Sites { get; set; } = [];
}
