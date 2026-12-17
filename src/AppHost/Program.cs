using Aspire.Hosting.Docker.Resources.ServiceNodes;

var builder = DistributedApplication.CreateBuilder(args);

// `aspire publish` turns this into docker-compose.yaml + .env (see .github/workflows/deploy.yml).
// No Aspire dashboard on the server: one small app doesn't need it, and it would be one more open port.
builder.AddDockerComposeEnvironment("projects")
    .WithDashboard(false)
    // The SQLite database and the cookie-signing keys; a named volume survives redeploys.
    .ConfigureComposeFile(file => file.AddVolume(new Volume { Name = "projects-data" }));

// The first administrator's password, used once when the database is created. On the server it
// comes from the PROJECTS_ADMIN_PASSWORD secret; locally from appsettings.Development.json.
var adminPassword = builder.AddParameter("admin-password", secret: true);

builder.AddDotnetProject("projects-web", "../Web/Web.csproj")
    .WithHttpHealthCheck("/health")
    .WithEnvironment("Seed__AdminPassword", adminPassword)
    // Behind Caddy, which ends TLS: trust X-Forwarded-Proto/For so cookies and redirects see https.
    .WithEnvironment("ASPNETCORE_FORWARDEDHEADERS_ENABLED", "true")
    .PublishAsDockerComposeService((_, service) =>
    {
        service.Image = "ghcr.io/achmstein/canon-projects:latest";
        service.Restart = "unless-stopped";
        service.AddVolume(new Volume { Name = "projects-data", Type = "volume", Source = "projects-data", Target = "/app/App_Data" });
        // Reached only through Caddy on the shared Docker network (deploy/docker-compose.proxy.yml),
        // never on a host port: that would serve the app over plain HTTP, around TLS.
        service.Ports.Clear();
    });

builder.Build().Run();
