using Canon.Contractors.Application.Sites;

namespace Canon.Contractors.Application.Common.Interfaces;

public interface ISitesExporter
{
    byte[] Export(IReadOnlyList<SiteView> sites, string title, DateOnly today);
}
