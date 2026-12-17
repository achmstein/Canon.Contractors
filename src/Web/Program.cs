using Canon.Contractors.Infrastructure.Data;
using Canon.Contractors.Infrastructure.Identity;
using Canon.Contractors.Infrastructure.Import;
using Scalar.AspNetCore;

var importing = args is ["import", ..];
var builder = WebApplication.CreateBuilder(importing ? [] : args);

builder.AddServiceDefaults();
builder.AddApplicationServices();
builder.AddInfrastructureServices();
builder.AddWebServices();

var app = builder.Build();

// The build-time OpenAPI generator boots the app to read its endpoints; it has no database to migrate.
var generatingOpenApi = System.Reflection.Assembly.GetEntryAssembly()?.GetName().Name == "GetDocument.Insider";

if (importing)
{
    return await ImportCommand.RunAsync(app, args);
}

if (!generatingOpenApi)
{
    await app.InitialiseDatabaseAsync();
}

app.UseExceptionHandler(_ => { });

if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
}

app.UseFileServer();

// CSRF defence on top of the SameSite=Strict cookie: a call that changes data must carry the header
// only the app's own script sets; a form posted from another site cannot add it.
app.Use(async (context, next) =>
{
    var request = context.Request;
    if (request.Path.StartsWithSegments("/api")
        && !HttpMethods.IsGet(request.Method) && !HttpMethods.IsHead(request.Method) && !HttpMethods.IsOptions(request.Method)
        && !request.Headers.ContainsKey("X-Requested-With"))
    {
        context.Response.StatusCode = StatusCodes.Status400BadRequest;
        return;
    }
    await next();
});

app.UseAuthentication();
app.UseAuthorization();

// Until a new account (or one whose password was reset) sets its own password, only the account
// endpoints answer: the temporary password the administrator chose can't be used for anything else.
app.Use(async (context, next) =>
{
    if (context.User.HasClaim(ApplicationClaimsFactory.MustChangePassword, "true")
        && context.Request.Path.StartsWithSegments("/api")
        && !context.Request.Path.StartsWithSegments("/api/account"))
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        await context.Response.WriteAsJsonAsync(new { title = "غيّر كلمة السر أولًا.", status = 403, code = "MustChangePassword" });
        return;
    }
    await next();
});

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi().AllowAnonymous();
    app.MapScalarApiReference().AllowAnonymous();
}

app.MapDefaultEndpoints();
app.MapEndpoints(typeof(Program).Assembly);

app.MapFallbackToFile("index.html").AllowAnonymous();

app.Run();
return 0;

internal static class ImportCommand
{
    // dotnet run --project src/Web -- import <file.xlsx> [--replace]
    public static async Task<int> RunAsync(WebApplication app, string[] args)
    {
        if (args.Length < 2)
        {
            Console.Error.WriteLine("Usage: import <Contractors.xlsx> [--replace]");
            return 2;
        }

        await app.InitialiseDatabaseAsync();
        using var scope = app.Services.CreateScope();
        var importer = scope.ServiceProvider.GetRequiredService<InitialImporter>();
        try
        {
            var summary = await importer.ImportAsync(Path.GetFullPath(args[1]), args.Contains("--replace"));
            Console.WriteLine($"Imported {summary.Sites} sites, {summary.Contractors} contractors, {summary.Engineers} engineers.");
            Console.WriteLine($"  Cheques paid: {summary.PaidCheques}, requested (red): {summary.RequestedCheques}, delivered sites (blue): {summary.Delivered}");
            foreach (var issue in summary.Issues)
                Console.WriteLine($"  {issue.Sheet} row {issue.Row} {issue.Column}: {issue.Message}");
            return 0;
        }
        catch (Exception ex) when (ex is InvalidOperationException or InvalidDataException or FileNotFoundException)
        {
            Console.Error.WriteLine(ex.Message);
            return 1;
        }
    }
}
