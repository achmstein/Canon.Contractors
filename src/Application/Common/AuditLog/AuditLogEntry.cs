namespace Canon.Contractors.Application.Common.AuditLog;

public class AuditLogEntry
{
    public Guid Id { get; set; } = Guid.CreateVersion7();
    public DateTimeOffset At { get; set; }
    public string? UserName { get; set; }
    public string EntityType { get; set; } = "";
    public Guid EntityId { get; set; }
    public string Action { get; set; } = "";
    public string? Label { get; set; }
    public string? Changes { get; set; }
}
