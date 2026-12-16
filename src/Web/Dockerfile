# Canon.Contractors — the web app (API + React client) in one image.
# Build from the repository root:  docker build -f src/Web/Dockerfile -t canon-contractors .

# 1. The React client
# Stages 1 and 2 run on the build machine: their output (JS, framework-dependent IL) runs on any CPU.
FROM --platform=$BUILDPLATFORM node:22-alpine AS client
WORKDIR /client
COPY src/Web/ClientApp/package.json src/Web/ClientApp/package-lock.json src/Web/ClientApp/.npmrc ./
RUN npm ci
COPY src/Web/ClientApp/ ./
RUN npm run build

# 2. The .NET server
FROM --platform=$BUILDPLATFORM mcr.microsoft.com/dotnet/sdk:11.0 AS server
WORKDIR /src
COPY global.json nuget.config Directory.Build.props Directory.Packages.props ./
COPY src/Domain/Domain.csproj src/Domain/
COPY src/Application/Application.csproj src/Application/
COPY src/Infrastructure/Infrastructure.csproj src/Infrastructure/
COPY src/ServiceDefaults/ServiceDefaults.csproj src/ServiceDefaults/
COPY src/Web/Web.csproj src/Web/
RUN dotnet restore src/Web/Web.csproj
COPY src/ src/
# The client comes from stage 1; the OpenAPI document is only for regenerating the client's API code.
RUN dotnet publish src/Web/Web.csproj -c Release -o /app --no-restore \
    -p:SkipClientBuild=true -p:OpenApiGenerateDocuments=false -p:UseAppHost=false

# 3. Runtime, for the target platform (the server is linux/arm64)
FROM mcr.microsoft.com/dotnet/aspnet:11.0
WORKDIR /app
COPY --from=server /app ./
COPY --from=client /client/dist ./wwwroot
# The database and the sign-in keys live in App_Data, mounted as a volume; the app runs as the
# image's non-root user, which must own the folder before Docker copies it into a new volume.
RUN mkdir -p /app/App_Data && chown "$APP_UID" /app/App_Data
USER $APP_UID
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "Canon.Contractors.Web.dll"]
