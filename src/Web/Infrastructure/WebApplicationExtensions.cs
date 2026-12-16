using System.Reflection;

namespace Canon.Contractors.Web.Infrastructure;

public static class WebApplicationExtensions
{
    public static WebApplication MapEndpoints(this WebApplication app, Assembly assembly)
    {
        var groups = assembly.GetExportedTypes()
            .Where(t => t is { IsAbstract: false, IsInterface: false } && t.IsAssignableTo(typeof(IEndpointGroup)));

        var helper = typeof(WebApplicationExtensions).GetMethod(nameof(GetRoutePrefix), BindingFlags.NonPublic | BindingFlags.Static)!;

        foreach (var type in groups)
        {
            var prefix = helper.MakeGenericMethod(type).Invoke(null, null) as string ?? $"/api/{type.Name}";
            var group = app.MapGroup(prefix).WithTags(type.Name);
            type.GetMethod(nameof(IEndpointGroup.Map))!.Invoke(null, [group]);
        }

        return app;
    }

    private static string? GetRoutePrefix<T>() where T : IEndpointGroup => T.RoutePrefix;
}
