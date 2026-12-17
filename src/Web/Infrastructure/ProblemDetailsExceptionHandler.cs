using Canon.Contractors.Application.Common.Exceptions;
using Canon.Contractors.Domain.Common;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Canon.Contractors.Web.Infrastructure;

public class ProblemDetailsExceptionHandler : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext httpContext, Exception exception, CancellationToken cancellationToken)
    {
        ProblemDetails? problem = exception switch
        {
            ValidationException ve => new ValidationProblemDetails(ve.Errors)
            {
                Status = StatusCodes.Status400BadRequest,
                Title = ve.Errors.Values.SelectMany(v => v).FirstOrDefault() ?? ve.Message,
            },
            ConflictException ce => Conflict(ce.Message, ce.Code),
            DomainException de => Conflict(de.Message, de.Code),
            DbUpdateConcurrencyException => Conflict("عدّل مستخدم آخر هذا الموقع. حدّث الصفحة وحاول مرة أخرى.", "Stale"),
            NotFoundException ne => new ProblemDetails { Status = StatusCodes.Status404NotFound, Title = "Not found", Detail = ne.Message },
            UnauthorizedAccessException => new ProblemDetails { Status = StatusCodes.Status401Unauthorized, Title = "Unauthorized" },
            ForbiddenAccessException => new ProblemDetails { Status = StatusCodes.Status403Forbidden, Title = "Forbidden" },
            _ => null,
        };

        if (problem is null) return false;

        httpContext.Response.StatusCode = problem.Status!.Value;
        await httpContext.Response.WriteAsJsonAsync(problem, problem.GetType(), cancellationToken);
        return true;
    }

    private static ProblemDetails Conflict(string message, string code) => new()
    {
        Status = StatusCodes.Status409Conflict,
        Title = message,
        Extensions = { ["code"] = code },
    };
}
