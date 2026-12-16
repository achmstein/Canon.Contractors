using Canon.Contractors.Application.Settings;

namespace Canon.Contractors.Web.Endpoints;

public class Settings : IEndpointGroup
{
    static string? IEndpointGroup.RoutePrefix => "/api/settings";

    public static void Map(RouteGroupBuilder group)
    {
        group.MapGet(GetSettings);
        group.MapPut(UpdateSettings, "");
    }

    public static Task<SettingsDto> GetSettings(ISender sender) =>
        sender.Send(new GetSettingsQuery());

    public static async Task<SettingsDto> UpdateSettings(ISender sender, UpdateSettingsCommand command)
    {
        await sender.Send(command);
        return await sender.Send(new GetSettingsQuery());
    }
}
