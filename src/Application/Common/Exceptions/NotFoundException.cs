namespace Canon.Contractors.Application.Common.Exceptions;

public class NotFoundException(string name, object key) : Exception($"{name} ({key}) was not found.");
