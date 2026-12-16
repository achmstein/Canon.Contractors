using Canon.Contractors.Application.Dashboard;

namespace Canon.Contractors.Web.Endpoints;

public class Dashboard : IEndpointGroup
{
    static string? IEndpointGroup.RoutePrefix => "/api/dashboard";

    public static void Map(RouteGroupBuilder group)
    {
        group.MapGet(GetDashboard);
    }

    public static Task<DashboardDto> GetDashboard(ISender sender) =>
        sender.Send(new GetDashboardQuery());
}
