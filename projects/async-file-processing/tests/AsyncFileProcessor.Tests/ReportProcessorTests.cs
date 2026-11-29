namespace AsyncFileProcessor.Tests;

using System.Text;
using AsyncFileProcessor;

public sealed class ReportProcessorTests
{
    [Fact]
    public async Task ProcessFileAsync_CountsWords()
    {
        string path = Path.GetTempFileName();
        await File.WriteAllTextAsync(path, "async await Task", Encoding.UTF8);

        try
        {
            var report = await ReportProcessor.ProcessFileAsync(path);

            Assert.Equal(3, report.WordCount);
        }
        finally
        {
            File.Delete(path);
        }
    }

    [Fact]
    public async Task ProcessFilesAsync_SortsReportsByFileName()
    {
        string directory = Path.Combine(
            Path.GetTempPath(),
            Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(directory);
        string aPath = Path.Combine(directory, "a.txt");
        string bPath = Path.Combine(directory, "b.txt");
        await File.WriteAllTextAsync(aPath, "два слова");
        await File.WriteAllTextAsync(bPath, "одно");

        try
        {
            var reports = await ReportProcessor.ProcessFilesAsync([bPath, aPath]);

            Assert.Equal("a.txt", Path.GetFileName(reports[0].FileName));
            Assert.Equal("b.txt", Path.GetFileName(reports[1].FileName));
        }
        finally
        {
            Directory.Delete(directory, recursive: true);
        }
    }

    [Fact]
    public async Task ProcessFileAsync_PassesCancellation()
    {
        using var source = new CancellationTokenSource();
        source.Cancel();

        await Assert.ThrowsAsync<OperationCanceledException>(() =>
            ReportProcessor.ProcessFileAsync("missing.txt", source.Token));
    }
}
