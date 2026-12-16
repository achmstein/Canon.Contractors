using System.Diagnostics.CodeAnalysis;
using System.Runtime.CompilerServices;

namespace Canon.Contractors.Web.Infrastructure;

// Endpoint names come from the handler's method name; they become the OpenAPI operationId the NSwag client uses.
public static class EndpointRouteBuilderExtensions
{
    public static RouteHandlerBuilder MapGet(this IEndpointRouteBuilder builder, Delegate handler, [StringSyntax("Route")] string pattern = "") =>
        builder.MapGet(pattern, handler).WithName(NameOf(handler));

    public static RouteHandlerBuilder MapPost(this IEndpointRouteBuilder builder, Delegate handler, [StringSyntax("Route")] string pattern = "") =>
        builder.MapPost(pattern, handler).WithName(NameOf(handler));

    public static RouteHandlerBuilder MapPut(this IEndpointRouteBuilder builder, Delegate handler, [StringSyntax("Route")] string pattern) =>
        builder.MapPut(pattern, handler).WithName(NameOf(handler));

    public static RouteHandlerBuilder MapDelete(this IEndpointRouteBuilder builder, Delegate handler, [StringSyntax("Route")] string pattern) =>
        builder.MapDelete(pattern, handler).WithName(NameOf(handler));

    private static string NameOf(Delegate handler)
    {
        if (handler.Method.IsDefined(typeof(CompilerGeneratedAttribute), false) || handler.Method.Name.Contains('<'))
            throw new ArgumentException("Endpoint handlers must be named methods.", nameof(handler));
        return handler.Method.Name;
    }
}
