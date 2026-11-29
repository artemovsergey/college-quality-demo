using AsyncFileProcessor;

string directory = args.Length == 1
    ? args[0]
    : throw new ArgumentException("Передайте каталог с текстовыми файлами.");

if (!Directory.Exists(directory))
{
    Console.Error.WriteLine($"Каталог не найден: {directory}");
    return 1;
}

var files = Directory.GetFiles(directory, "*.txt");
var totals = await ReportProcessor.ProcessFilesAsync(files);

foreach (var total in totals)
{
    Console.WriteLine($"{Path.GetFileName(total.FileName)}: {total.WordCount} слов");
}

Console.WriteLine($"Всего файлов: {totals.Count}");
Console.WriteLine($"Всего слов: {totals.Sum(item => item.WordCount)}");
return 0;
