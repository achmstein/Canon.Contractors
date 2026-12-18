using Microsoft.AspNetCore.Identity;

namespace Canon.Projects.Infrastructure.Identity;

public class ApplicationUser : IdentityUser
{
    public string DisplayName { get; set; } = "";
    public bool IsActive { get; set; } = true;
    public bool MustChangePassword { get; set; }

    /// <summary>The engineer whose sites alone this account sees and works on. None: every site.</summary>
    public Guid? EngineerId { get; set; }
}
