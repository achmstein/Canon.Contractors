using Canon.Contractors.Domain.Sites;

namespace Canon.Contractors.Infrastructure.Import;

public sealed record ImportIssue(string Sheet, int Row, string? Column, string Message);

public sealed class ImportRow
{
    public required string Sheet { get; init; }
    public required int Row { get; init; }
    public required string ContractorName { get; init; }
    public required string ContractorAlias { get; init; }
    public required string SiteName { get; init; }
    public string ContractNumber { get; init; } = "";
    public string? EngineerName { get; init; }

    /// <summary>The 60/80/90/100% cells, in that order.</summary>
    public required IReadOnlyList<StageCell> Stages { get; init; }

    public decimal LeadGlass { get; init; }
    public decimal AcUnits { get; init; }
    public decimal? FinalInvoice { get; init; }

    /// <summary>The site name is coloured blue: the project was handed over.</summary>
    public bool Delivered { get; init; }
}

/// <summary>
/// A stage cell from the sheet. A date means the stage's cheque was paid that day; in red, it was
/// only requested that day. Red text that is not a date ("?") is a request with no date.
/// </summary>
public sealed record StageCell(Stage Stage, DateOnly? Date, bool Red, bool HasText);

public sealed class ParsedWorkbook
{
    public List<ImportRow> Rows { get; } = [];
    public List<ImportIssue> Issues { get; } = [];
}

public sealed record ImportSummary(
    int Contractors,
    int Engineers,
    int Sites,
    int PaidCheques,
    int RequestedCheques,
    int Delivered,
    IReadOnlyList<ImportIssue> Issues);
