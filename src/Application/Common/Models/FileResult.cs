namespace Canon.Contractors.Application.Common.Models;

public sealed record ExportFile(string FileName, string ContentType, byte[] Content);
