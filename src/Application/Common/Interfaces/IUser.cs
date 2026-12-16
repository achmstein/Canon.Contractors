namespace Canon.Contractors.Application.Common.Interfaces;

public interface IUser
{
    string? Id { get; }
    string? UserName { get; }
    IReadOnlyList<string> Roles { get; }
}
