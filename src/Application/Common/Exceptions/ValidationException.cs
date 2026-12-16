using FluentValidation.Results;

namespace Canon.Contractors.Application.Common.Exceptions;

public class ValidationException() : Exception("One or more validation failures have occurred.")
{
    public ValidationException(IEnumerable<ValidationFailure> failures) : this()
    {
        Errors = failures
            .GroupBy(e => CamelCase(e.PropertyName), e => e.ErrorMessage)
            .ToDictionary(g => g.Key, g => g.ToArray());
    }

    public ValidationException(string property, string message) : this()
    {
        Errors = new Dictionary<string, string[]> { [property] = [message] };
    }

    private static string CamelCase(string name) =>
        string.IsNullOrEmpty(name) ? "" : char.ToLowerInvariant(name[0]) + name[1..];

    public IDictionary<string, string[]> Errors { get; } = new Dictionary<string, string[]>();
}
