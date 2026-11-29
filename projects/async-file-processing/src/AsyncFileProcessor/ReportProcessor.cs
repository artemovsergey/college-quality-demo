using System.Text;

namespace AsyncFileProcessor;

public sealed record FileReport(string FileName, int WordCount);

public static class ReportProcessor
{
    public static async Task<IReadOnlyList<FileReport>> ProcessFilesAsync(
        IEnumerable<string> fileNames,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(fileNames);

        var tasks = fileNames.Select(fileName =>
            ProcessFileAsync(fileName, cancellationToken));

        var reports = await Task.WhenAll(tasks);
        return reports
            .OrderBy(report => report.FileName, StringComparer.OrdinalIgnoreCase)
            .ToList();
    }

    public static async Task<FileReport> ProcessFileAsync(
        string fileName,
        CancellationToken cancellationToken = default)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(fileName);
        cancellationToken.ThrowIfCancellationRequested();

        string content = await File.ReadAllTextAsync(fileName, cancellationToken);
        char[] separators = [' ', '\t', '\r', '\n'];
        int wordCount = content
            .Split(separators, StringSplitOptions.RemoveEmptyEntries)
            .Length;

        return new FileReport(fileName, wordCount);
    }
}
