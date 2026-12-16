using Microsoft.Extensions.Logging;

namespace Canon.Contractors.Application.Common.Behaviours;

public class UnhandledExceptionBehaviour<TRequest, TResponse>(ILogger<TRequest> logger)
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : notnull
{
    public async Task<TResponse> Handle(TRequest request, RequestHandlerDelegate<TResponse> next, CancellationToken cancellationToken)
    {
        try
        {
            return await next(cancellationToken);
        }
        catch (Exception ex) when (ex is not Exceptions.ValidationException and not Exceptions.NotFoundException
                                       and not Exceptions.ConflictException and not Exceptions.ForbiddenAccessException
                                       and not UnauthorizedAccessException and not Domain.Common.DomainException
                                       and not DbUpdateConcurrencyException and not OperationCanceledException)
        {
            logger.LogError(ex, "Unhandled exception for request {Name}", typeof(TRequest).Name);
            throw;
        }
    }
}
