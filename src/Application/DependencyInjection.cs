using System.Reflection;
using Canon.Projects.Application.Common.Behaviours;
using Canon.Projects.Application.Sites;
using Microsoft.Extensions.Hosting;

namespace Microsoft.Extensions.DependencyInjection;

public static class DependencyInjection
{
    public static void AddApplicationServices(this IHostApplicationBuilder builder)
    {
        builder.Services.AddValidatorsFromAssembly(Assembly.GetExecutingAssembly());

        builder.Services.AddMediatR(cfg =>
        {
            cfg.LicenseKey = builder.Configuration["MediatR:LicenseKey"];
            cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly());
            cfg.AddOpenBehavior(typeof(UnhandledExceptionBehaviour<,>));
            cfg.AddOpenBehavior(typeof(AuthorizationBehaviour<,>));
            cfg.AddOpenBehavior(typeof(ValidationBehaviour<,>));
        });

        builder.Services.AddSingleton(TimeProvider.System);
        builder.Services.AddScoped<SiteViews>();
        builder.Services.AddScoped<Canon.Projects.Application.Common.Security.SiteScope>();
    }
}
