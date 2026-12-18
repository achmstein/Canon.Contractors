using System.Security.Cryptography;
using Canon.Projects.Application.Common.Security;
using Canon.Projects.Infrastructure.Identity;
using Canon.Projects.Infrastructure.Import;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace Canon.Projects.Infrastructure.Data;

public static class InitialiserExtensions
{
    public static async Task InitialiseDatabaseAsync(this WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var initialiser = scope.ServiceProvider.GetRequiredService<ApplicationDbContextInitialiser>();
        await initialiser.InitialiseAsync();
        await initialiser.SeedAsync();
    }
}

public class ApplicationDbContextInitialiser(
    ApplicationDbContext context,
    UserManager<ApplicationUser> userManager,
    RoleManager<IdentityRole> roleManager,
    InitialImporter importer,
    IConfiguration configuration,
    IHostEnvironment environment,
    ILogger<ApplicationDbContextInitialiser> logger)
{
    public async Task InitialiseAsync()
    {
        var dataSource = context.Database.GetDbConnection().DataSource;
        if (Path.GetDirectoryName(Path.GetFullPath(dataSource)) is { } dir) Directory.CreateDirectory(dir);
        await context.Database.MigrateAsync();
    }

    public async Task SeedAsync()
    {
        foreach (var role in Roles.All)
            if (!await roleManager.RoleExistsAsync(role))
                await roleManager.CreateAsync(new IdentityRole(role));

        if (!userManager.Users.Any())
        {
            var userName = configuration["Seed:AdminUserName"] ?? "admin";
            var password = configuration["Seed:AdminPassword"];
            var generated = string.IsNullOrWhiteSpace(password);
            if (generated) password = GeneratePassword();

            var displayName = configuration["Seed:AdminDisplayName"] ?? "المدير";
            var admin = new ApplicationUser { UserName = userName, DisplayName = displayName, MustChangePassword = true };
            IdentityService.Check(await userManager.CreateAsync(admin, password!));
            IdentityService.Check(await userManager.AddToRoleAsync(admin, Roles.Admin));

            if (generated)
                logger.LogWarning("Created the first administrator '{UserName}' with password {Password} — sign in and change it.", userName, password);
            else
                logger.LogInformation("Created the first administrator '{UserName}' from Seed:AdminPassword.", userName);
        }

        var importFile = configuration["Seed:ImportFile"];
        if (!string.IsNullOrWhiteSpace(importFile) && !await context.Sites.AnyAsync())
        {
            var path = Path.GetFullPath(Path.Combine(environment.ContentRootPath, importFile));
            if (!File.Exists(path))
            {
                logger.LogWarning("Seed:ImportFile {Path} not found; starting with an empty database.", path);
                return;
            }

            var summary = await importer.ImportAsync(path, replace: false);
            logger.LogInformation("Imported {Sites} sites, {Contractors} contractors, {Engineers} engineers from {Path} ({Issues} notes).",
                summary.Sites, summary.Contractors, summary.Engineers, path, summary.Issues.Count);
            foreach (var issue in summary.Issues)
                logger.LogInformation("Import note — {Sheet} row {Row} {Column}: {Message}", issue.Sheet, issue.Row, issue.Column, issue.Message);
        }
    }

    private static string GeneratePassword()
    {
        const string chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
        var body = new string(Enumerable.Range(0, 10).Select(_ => chars[RandomNumberGenerator.GetInt32(chars.Length)]).ToArray());
        return $"{body}#7a";
    }
}
