using Canon.Projects.Application.Sites;

namespace Canon.Projects.Application.Common.Interfaces;

public interface ISitesExporter
{
    byte[] Export(IReadOnlyList<SiteView> sites, string title, DateOnly today);
}
