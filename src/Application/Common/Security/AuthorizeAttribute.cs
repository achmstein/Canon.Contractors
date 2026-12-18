namespace Canon.Projects.Application.Common.Security;

[AttributeUsage(AttributeTargets.Class, AllowMultiple = true, Inherited = true)]
public class AuthorizeAttribute : Attribute
{
    public string Roles { get; set; } = string.Empty;

    /// <summary>Company-wide: refused to an account that sees only one engineer's sites.</summary>
    public bool AllSites { get; set; }
}
