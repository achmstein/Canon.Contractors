using Canon.Projects.Application.Today;

namespace Canon.Projects.Web.Endpoints;

public class Today : IEndpointGroup
{
    static string? IEndpointGroup.RoutePrefix => "/api/today";

    public static void Map(RouteGroupBuilder group)
    {
        group.MapGet(GetToday);
    }

    public static Task<TodayDto> GetToday(ISender sender) =>
        sender.Send(new GetTodayQuery());
}
