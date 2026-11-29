# Async и await освобождают поток

<!-- notes: Назовите результат занятия: асинхронно прочитать каталог и проверить его тестами. -->

---

## Асинхронность нужна для медленного ввода-вывода

- Синхронный поток ждёт ответ диска
- UI перестаёт реагировать
- Консольный ввод ждёт той же работы

<!-- notes: Спросите, что может делать поток во время чтения с медленного диска. -->

---

## Асинхронность не означает больше потоков

Task описывает работу и будущий результат, а не обязательно создаёт новый поток.

![Схема освобождения потока](assets/pipeline.svg)

<!-- notes: Разделите понятия асинхронной операции и параллельного вычисления. -->

---

## Task представляет будущее значение

```csharp
Task<int> task = ReadNumberAsync();
int number = await task;
```

<!-- notes: Сначала назовите тип результата Task<int>, затем оператор await. -->

---

## async разрешает await внутри метода

```csharp
public static async Task<int> ReadCountAsync(string path)
{
    string text = await File.ReadAllTextAsync(path);
    return text.Length;
}
```

<!-- notes: Покажите точку возобновления метода после чтения строки. -->

---

## До первого await метод идёт обычным способом

- Вызов запускает синхронный участок
- await приостанавливает метод
- Вызывающему коду возвращается Task

<!-- notes: Предупредите, что не весь async-метод выполняется в другом потоке. -->

---

## await возобновляет метод после готовности Task

Операция ввода-вывода завершилась, результат получил значение, следующие строки выполняются.

![Временная линия async-метода](assets/timeline.svg)

<!-- notes: Нарисуйте две стрелки: запуск метода и продолжение после await. -->

---

## Result блокирует вызывающий поток

```csharp
string text = ReadAsync().Result;
```

Использование `.Result` может создать взаимную блокировку в UI-контексте.

<!-- notes: Покажите контраст с await и поясните блокировку потока. -->

---

## await лучше .Result в асинхронной цепочке

| Блокирующий вызов | Асинхронный вызов |
|---|---|
| `.Result` | `await` |
| Поток ожидает | Поток освобождается |
| Нужен catch AggregateException | Нужен обычный catch |

<!-- notes: Спросите группу, какой вариант сохраняет асинхронную цепочку. -->

---

## Исключение сохраняется внутри Task

```csharp
try
{
    var report = await ProcessFileAsync("missing.txt");
}
catch (FileNotFoundException ex)
{
    Console.WriteLine(ex.Message);
}
```

<!-- notes: Исключение повторно выбрасывается оператором await. -->

---

## Один файл преобразуется в FileReport

```csharp
string content = await File.ReadAllTextAsync(
    fileName,
    cancellationToken);
int count = content
    .Split([' ', '\t', '\r', '\n'],
        StringSplitOptions.RemoveEmptyEntries)
    .Length;
```

<!-- notes: Объясните разделители и точку подсчёта слов. -->

---

## Отчёт связывает путь с числом слов

```csharp
public sealed record FileReport(
    string FileName,
    int WordCount);
```

Результат передается без глобального состояния.

<!-- notes: Отметьте, что тип является контрактом метода. -->

---

## Независимые файлы создают набор Task

```csharp
var tasks = fileNames.Select(fileName =>
    ProcessFileAsync(fileName, cancellationToken));
```

![Набор Task для нескольких файлов](assets/task-set.svg)

<!-- notes: Нарисуйте три строки от каталогов к трём Task. -->

---

## Task.WhenAll собирает все отчёты

```csharp
var reports = await Task.WhenAll(tasks);
```

Результат содержит один элемент для одной созданной задачи.

<!-- notes: Сначала создаются Task, затем они ждутся одним await. -->

---

## Цикл с await работает последовательно

```csharp
foreach (var file in files)
{
    await ProcessFileAsync(file);
}
```

Следующая задача начнётся после завершения предыдущей.

<!-- notes: Спросите, когда здесь возникает потеря времени. -->

---

## Сортировка делает вывод предсказуемым

```csharp
return reports
    .OrderBy(report => report.FileName,
        StringComparer.OrdinalIgnoreCase)
    .ToList();
```

Файловая система не обещает один и тот же порядок имён.

<!-- notes: Свяжите сортировку с стабильным тестом. -->

---

## CancellationToken передаёт общую отмену

```csharp
cancellationToken.ThrowIfCancellationRequested();
await File.ReadAllTextAsync(
    fileName,
    cancellationToken);
```

<!-- notes: Скажите, что отмена передается во все вызовы пакета. -->

---

## Отмена завершает работу исключением отмены

`OperationCanceledException` означает отменённую работу, а не ошибку формата файла.

![Схема отмены общей группы](assets/cancellation.svg)

<!-- notes: Не считайте отмену программной ошибкой. -->

---

## Асинхронный тест возвращает Task

```csharp
[Fact]
public async Task ProcessFileAsync_CountsWords()
{
    var report = await ProcessFileAsync(path);
    Assert.Equal(3, report.WordCount);
}
```

<!-- notes: xUnit дождётся async Task и поймает исключение. -->

---

## Тест проверяет контракт и не зависим от файла на диске

- Известный ввод в `first.txt`
- Известное число слов
- Наблюдаемый `FileReport`
- Очистка временного файла

<!-- notes: Спросите, какой результат считается наблюдаемым контрактом. -->

---

## Практика запускается одной командой

```bash
dotnet run --project \
  projects/async-file-processing/src/AsyncFileProcessor -- \
  projects/async-file-processing/sample-input
```

![Фактический вывод программы](assets/run-output.svg)

<!-- notes: Показать фактический запуск и объяснить все три строки отчёта. -->

---

## Три теста проверяют три границы модуля

```text
Passed: 3
Failed: 0
Skipped: 0
```

Проверяются чтение, сортировка и отмена.

![Фактический вывод тестов](assets/test-output.svg)

<!-- notes: Завершение с нулевым кодом подтверждает проход ворот практики. -->

---

## Task.WhenAll не заменяет проверку результата

После общего await нужно проверить имена, количество слов и стабильный порядок.

<!-- notes: Сравните сбор данных с проверкой результата тестом. -->

---

## Проверьте себя

1. Чем async отличается от параллельного вычисления?
2. Где вызывается исключение при чтении файла?
3. Когда следует выбрать `Task.WhenAll`?

<!-- notes: Дайте студентам одну минуту и попросите ответить с примером. -->

---

## Три правила асинхронной обработки

- Await вместо блокирующего Result
- WhenAll вместо последовательного цикла
- CancellationToken вместо молчаливой остановки

![Три правила асинхронного модуля](assets/recap.svg)

<!-- notes: Завершите одним контрольным вопросом о цикле с await. -->
