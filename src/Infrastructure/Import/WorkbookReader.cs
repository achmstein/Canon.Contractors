using System.Globalization;
using ClosedXML.Excel;
using Canon.Contractors.Domain.Sites;

namespace Canon.Contractors.Infrastructure.Import;

// Reads the original Contractors.xlsx: one sheet per contractor, company name in A1,
// headers in row 2 (B invoice, C A/C'S, D Lead Glass, E-H stage dates 100/90/80/60, I engineer, J contract, K site).
public static class WorkbookReader
{
    public static ParsedWorkbook Read(Stream stream, DateOnly today)
    {
        using var wb = new XLWorkbook(stream);
        var parsed = new ParsedWorkbook();
        var found = false;
        foreach (var ws in wb.Worksheets)
        {
            if (!IsContractorSheet(ws)) continue;
            found = true;
            ReadSheet(ws, parsed, today);
        }

        if (!found)
            throw new InvalidDataException("No contractor sheets found: expected 'م' in L2 and 'أسم الموقع' in K2.");
        return parsed;
    }

    private static bool IsContractorSheet(IXLWorksheet ws) =>
        Text(ws.Cell(2, 12)) == "م" && Text(ws.Cell(2, 11)).Contains("الموقع");

    private static void ReadSheet(IXLWorksheet ws, ParsedWorkbook parsed, DateOnly today)
    {
        var sheet = ws.Name.Trim();
        var contractor = Clean(Text(ws.Cell(1, 1)));
        if (contractor.Length == 0) contractor = sheet;
        var last = ws.LastRowUsed()?.RowNumber() ?? 2;
        var issues = parsed.Issues;

        for (var r = 3; r <= last; r++)
        {
            if (Text(ws.Cell(r, 1)).Equals("Tot", StringComparison.OrdinalIgnoreCase)) break;
            var siteName = Clean(Text(ws.Cell(r, 11)));
            if (siteName.Length == 0) continue;

            var acCell = ws.Cell(r, 3);
            if (acCell.IsMerged() && acCell.MergedRange().FirstCell().Address.RowNumber != r)
                issues.Add(new(sheet, r, "A/C'S", $"Merged with row {acCell.MergedRange().FirstCell().Address.RowNumber}; counted there only"));

            parsed.Rows.Add(new ImportRow
            {
                Sheet = sheet,
                Row = r,
                ContractorName = contractor,
                ContractorAlias = sheet,
                SiteName = siteName,
                ContractNumber = Clean(Text(ws.Cell(r, 10))).Replace('\\', '/'),
                EngineerName = Clean(Text(ws.Cell(r, 9))) is { Length: > 0 } e ? e : null,
                FinalInvoice = ReadDecimal(ws.Cell(r, 2), sheet, issues),
                AcUnits = ReadDecimal(acCell, sheet, issues) ?? 0,
                LeadGlass = ReadDecimal(ws.Cell(r, 4), sheet, issues) ?? 0,
                Stages = [ReadStage(ws, r, 8, Stage.S60, issues, today), ReadStage(ws, r, 7, Stage.S80, issues, today),
                          ReadStage(ws, r, 6, Stage.S90, issues, today), ReadStage(ws, r, 5, Stage.S100, issues, today)],
                Delivered = IsBlue(FillColor(ws.Cell(r, 11))),
            });
        }
    }

    // A stage cell holds the date its cheque was paid. Column A's legend: red text = cheque requested
    // (the date is the request), green fill = cheque issued (paid), a blue site name = project delivered.
    private static StageCell ReadStage(IXLWorksheet ws, int r, int column, Stage stage, List<ImportIssue> issues, DateOnly today)
    {
        var cell = ws.Cell(r, column);
        var red = !cell.IsEmpty() && IsRed(cell.Style.Font.FontColor);
        var date = ReadDate(cell, ws.Name.Trim(), $"{(int)stage}%", issues, today, quiet: red);
        return new StageCell(stage, date, red, !cell.IsEmpty());
    }

    private static XLColor? FillColor(IXLCell cell) =>
        cell.Style.Fill.PatternType == XLFillPatternValues.None ? null : cell.Style.Fill.BackgroundColor;

    private static bool IsRed(XLColor? c) =>
        c is { ColorType: XLColorType.Color } && c.Color is var x && x.R > 200 && x.G < 90 && x.B < 90;

    private static bool IsBlue(XLColor? c) => c switch
    {
        { ColorType: XLColorType.Theme } => c.ThemeColor is XLThemeColor.Accent5 or XLThemeColor.Accent1,
        { ColorType: XLColorType.Color } => c.Color is var x && x.B > 200 && x.B - x.R > 15 && x.G > 180,
        _ => false,
    };

    private static string Text(IXLCell cell)
    {
        var v = cell.Value;
        if (v.IsBlank) return "";
        if (v.IsText) return v.GetText().Trim();
        if (v.IsNumber) return v.GetNumber().ToString(CultureInfo.InvariantCulture);
        return cell.GetFormattedString().Trim();
    }

    public static string Clean(string value) =>
        string.Join(' ', value.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries));

    private static decimal? ReadDecimal(IXLCell cell, string sheet, List<ImportIssue> issues)
    {
        var v = cell.Value;
        if (v.IsBlank) return null;
        if (v.IsNumber) return (decimal)v.GetNumber();
        var t = Text(cell).Replace(",", "");
        if (t.Length == 0) return null;
        if (decimal.TryParse(t, NumberStyles.Number, CultureInfo.InvariantCulture, out var d)) return d;
        issues.Add(new(sheet, cell.Address.RowNumber, cell.Address.ColumnLetter, $"Not a number: \"{t}\" — left empty"));
        return null;
    }

    private static readonly string[] DateFormats = ["d-M-yyyy", "d/M/yyyy", "d.M.yyyy", "yyyy-M-d", "yyyy/M/d"];

    private static DateOnly? ReadDate(IXLCell cell, string sheet, string column, List<ImportIssue> issues, DateOnly today, bool quiet = false)
    {
        var v = cell.Value;
        if (v.IsBlank) return null;
        var row = cell.Address.RowNumber;
        DateOnly date;
        if (v.IsDateTime) date = DateOnly.FromDateTime(v.GetDateTime());
        else if (v.IsNumber && v.GetNumber() is > 30000 and < 2958465) date = DateOnly.FromDateTime(DateTime.FromOADate(v.GetNumber()));
        else
        {
            var t = Text(cell);
            if (t.Length == 0) return null;
            if (!DateOnly.TryParseExact(t, DateFormats, CultureInfo.InvariantCulture, DateTimeStyles.None, out date))
            {
                if (!quiet) issues.Add(new(sheet, row, column, $"Unreadable date \"{t}\" — left empty"));
                return null;
            }
            issues.Add(new(sheet, row, column, $"Text \"{t}\" converted to date"));
        }

        if (date.Year is >= 2900 and <= 2999)
        {
            var fixedDate = new DateOnly(date.Year - 900, date.Month, date.Day);
            issues.Add(new(sheet, row, column, $"Year {date.Year} corrected to {fixedDate.Year}"));
            return fixedDate;
        }

        if (date.Year < 2010 || date.Year > today.Year + 2)
            issues.Add(new(sheet, row, column, $"Unusual date {date:yyyy-MM-dd}"));
        return date;
    }
}
