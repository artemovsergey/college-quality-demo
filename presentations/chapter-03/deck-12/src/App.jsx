import React from 'react';
import { Deck } from '@revealjs/react';
import 'reveal.js/dist/reveal.css';
import './theme.css';
import {
  TitleSlide,
  PlanSlide,
  ThesisSlide,
  CodeSlide,
  CompareSlide,
  SymptomSlide,
  StatSlide,
  QuestionSlide,
  RecapSlide,
  Notes,
} from './components.jsx';

const config = {
  width: 1280,
  height: 720,
  margin: 0,
  hash: true,
  slideNumber: true,
  controls: true,
  progress: true,
};

export default function App() {
  return (
    <Deck config={config}>
      <section>
        <TitleSlide
          title="Async и await освобождают поток"
          subtitle="МДК 01.04 · лекция 12"
          meta="Асинхронная обработка текстовых файлов"
        />
        <Notes>Назовите результат: через два часа студент запускает асинхронную обработку каталога.</Notes>
      </section>

      <section>
        <PlanSlide items={[
          'Почему асинхронность нужна при чтении файлов',
          'Как работают Task, async и await',
          'Как собрать пакет Task.WhenAll',
          'Как отменить и проверить работу',
        ]} />
        <Notes>Маршрут объяснения идёт от симптома к тесту.</Notes>
      </section>

      <section>
        <ThesisSlide
          claim="Долгое чтение замораживает последовательный поток"
          points={[
            'Синхронный поток ждёт ответ хранилища',
            'В UI окно перестаёт реагировать',
            'В консоли ввод и вывод ждут той же работы',
          ]}
          caption="Проблема появляется при любой медленной операции ввода-вывода"
        />
        <Notes>Спросите, что может делать поток во время чтения диска.</Notes>
      </section>

      <section>
        <ThesisSlide
          claim="Асинхронность освобождает поток до готовности результата"
          points={[
            'Операция ввода-вывода идёт без блокировки потока',
            'Метод временно приостанавливается',
            'После готовности он возобновляется',
          ]}
        />
        <Notes>Не называйте асинхронность синонимом дополнительного потока.</Notes>
      </section>

      <section>
        <CodeSlide
          claim="Task возвращает обещание получить результат"
          lang="csharp"
          code={'Task<int> task = ReadNumberAsync();\nint number = await task;\n\nConsole.WriteLine(number);'}
          note="Task<T> переносит результат или исключение"
        />
        <Notes>Спросите, что вернёт ReadNumberAsync до await.</Notes>
      </section>

      <section>
        <CodeSlide
          claim="async разрешает оператор await внутри метода"
          lang="csharp"
          code={'public static async Task<int> ReadCountAsync(string path)\n{\n    string text = await File.ReadAllTextAsync(path);\n    return text.Length;\n}'}
          note="Метод возобновляется после готовности строки"
        />
        <Notes>Покажите код целиком и назовите точку возобновления.</Notes>
      </section>

      <section>
        <ThesisSlide
          claim="До первого await метод выполняется обычным способом"
          points={[
            'Вызов запускает синхронный участок',
            'await приостанавливает метод',
            'Вместо результата вызывающему коду отдаётся Task',
          ]}
        />
        <Notes>Предупредите: не весь async-метод выполняется в другом потоке.</Notes>
      </section>

      <section>
        <SymptomSlide
          claim="Result блокирует асинхронный вызов"
          message="Процесс ждёт результат; UI-контекст не возобновляет continuation"
          why="Task.Wait и Task.Result блокируют поток до завершения операции"
          fix="Передайте асинхронность до точки входа через await"
        />
        <Notes>Дайте студентам назвать типичный симптом перед объяснением исправления.</Notes>
      </section>

      <section>
        <CompareSlide
          claim="await освобождает поток; Result держит поток занятым"
          bad={{
            code: 'string text = ReadAsync().Result;',
            why: 'Блокирует вызывающий поток',
          }}
          good={{
            code: 'string text = await ReadAsync();',
            why: 'Возобновляет метод после готовности',
          }}
        />
        <Notes>Сравните обе строки в терминале или IDE.</Notes>
      </section>

      <section>
        <CodeSlide
          claim="Один файл возвращает имя и число слов"
          lang="csharp"
          code={`string content = await File.ReadAllTextAsync(
    fileName,
    cancellationToken);

char[] separators = [' ', '\\t', '\\r', '\\n'];
int count = content
    .Split(separators, StringSplitOptions.RemoveEmptyEntries)
    .Length;

return new FileReport(fileName, count);`}
          note="Метод описывает наблюдаемый отчёт"
        />
        <Notes>Объясните разделители и счётчик слов.</Notes>
      </section>

      <section>
        <ThesisSlide
          claim="Исключение сохраняется внутри Task"
          points={[
            'Task завершился ошибкой',
            'await повторно выбрасывает исключение',
            'try/catch перехватывает исходную ошибку',
          ]}
        />
        <Notes>Покажите, что исключение возникает в месте await.</Notes>
      </section>

      <section>
        <CodeSlide
          claim="Независимые файлы превращаются в набор Task"
          lang="csharp"
          code={'var tasks = fileNames.Select(fileName =>\n    ProcessFileAsync(fileName, cancellationToken));\n\nvar reports = await Task.WhenAll(tasks);'}
          note="Когда вызовы созданы, они могут ожидать одновременно"
        />
        <Notes>Нарисуйте три стрелки от набора имён к трём Task.</Notes>
      </section>

      <section>
        <ThesisSlide
          claim="Последовательный await ждёт файл за файлом"
          points={[
            'Первый Task завершается',
            'Только затем начинается следующий',
            'Когда задачи независимы, это лишнее время',
          ]}
        />
        <Notes>Попросите назвать разницу с Task.WhenAll.</Notes>
      </section>

      <section>
        <StatSlide
          value="3"
          unit="файла"
          caption="В наборе образца по одному отчёту на первый, второй и третий файл"
        />
        <Notes>Свяжите набор данных с фактическим запуском практики.</Notes>
      </section>

      <section>
        <ThesisSlide
          claim="Сортировка делает асинхронный вывод предсказуемым"
          points={[
            'Файловая система не гарантирует порядок',
            'OrderBy сортирует отчёты',
            'Тест не зависит от случайного перебора',
          ]}
        />
        <Notes>Покажите разницу ответа до и после сортировки.</Notes>
      </section>

      <section>
        <CodeSlide
          claim="CancellationToken передаёт общую отмену"
          lang="csharp"
          code={'cancellationToken.ThrowIfCancellationRequested();\nawait File.ReadAllTextAsync(\n    fileName,\n    cancellationToken);'}
          note="Отмена возвращается как OperationCanceledException"
        />
        <Notes>Объясните, что отмена — правило работы, а не строка вывода.</Notes>
      </section>

      <section>
        <CodeSlide
          claim="Асинхронный тест также возвращает Task"
          lang="csharp"
          code={'[Fact]\npublic async Task ProcessFileAsync_CountsWords()\n{\n    var report = await ProcessFileAsync(path);\n    Assert.Equal(3, report.WordCount);\n}'}
          note="xUnit ждёт асинхронный тест до завершения"
        />
        <Notes>Спросите, что поймает runner при исключении внутри Task.</Notes>
      </section>

      <section>
        <QuestionSlide
          question="Чем цикл с await отличается от Task.WhenAll?"
          answer="Цикл с await запускает и ждёт операции последовательно; WhenAll ждёт группу уже созданных независимых задач."
        />
        <Notes>Дайте паузу на ответ и попросите объяснить оба варианта словами.</Notes>
      </section>

      <section>
        <ThesisSlide
          claim="Практика завершает работу фактическим запуском"
          points={[
            'Приложение читает три тестовых файла',
            'Вывод содержит три отчёта',
            'Тесты проверяют чтение, сортировку и отмену',
          ]}
        />
        <Notes>Перейдите к live-run или фактическому снимку вывода.</Notes>
      </section>

      <section>
        <RecapSlide
          points={[
            'Task переносит будущий результат',
            'await возобновляет async-метод',
            'WhenAll собирает независимые задачи',
            'CancellationToken и тесты делают границы проверяемыми',
          ]}
        />
        <Notes>Завершите одним контрольным вопросом о цикле с await.</Notes>
      </section>
    </Deck>
  );
}
