namespace Canon.Contractors.Application.Common.Security;

public static class Roles
{
    public const string Admin = "Admin";
    public const string Editor = "Editor";
    public const string Viewer = "Viewer";

    public const string Editors = $"{Admin},{Editor}";

    public static readonly string[] All = [Admin, Editor, Viewer];
}
