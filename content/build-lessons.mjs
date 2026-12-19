// Authoring source for the static lesson files. Run: node content/build-lessons.mjs
// Writes public/lessons/<topic>/index.json and one JSON file per lesson: public/lessons/<topic>/<id>.json
import { mkdirSync, writeFileSync } from 'node:fs';
const choice = (prompt, right, wrongs, explain, why) => { const o = [...wrongs]; const at = prompt.length % (wrongs.length + 1); o.splice(at, 0, right); return { type: 'choice', prompt, options: o, answer: at, explain, ...(why ? { why: why } : {}) }; };
const predict = (prompt, code, right, wrongs, explain) => { const o = [...wrongs]; const at = code.length % (wrongs.length + 1); o.splice(at, 0, right); return { type: 'predict', prompt, code, options: o, answer: at, explain }; };
const fill = (prompt, before, after, tokens, answer, explain) => ({ type: 'fill', prompt, before, after, tokens, answer, explain });
const reorder = (prompt, lines, explain) => ({ type: 'reorder', prompt, lines, explain });
const bug = (prompt, lines, b, explain) => ({ type: 'bug', prompt, lines, bug: b, explain });
const write = (prompt, starter, accept, explain) => ({ type: 'write', prompt, starter, accept, explain });
const project = (prompt, starter, requirements, explain) => ({ type: 'project', prompt, starter, requirements, explain });
const concept = (title, body, code, lang) => ({ type: 'concept', title, body, ...(code ? { code, lang } : {}) });

const T = {
  swift: { title: 'Swift', unit: 'Swift basics', lessons: [
    ['Say hello with print', 'lesson', [
      concept('print shows text', 'The print function writes a value to the console. Text goes inside double quotes.', 'print("Hello, world")', 'swift'),
      choice('Which line prints the word Hi?', 'print("Hi")', ['console.log("Hi")', 'echo "Hi"', 'Print(Hi)'], 'Swift uses print with parentheses, and text needs double quotes.'),
      fill('Complete the line so it prints Hello.', 'print(', ')', ['"Hello"', 'Hello', "'Hello'"], '"Hello"', 'Swift text uses double quotes, not single quotes.'),
      predict('What does this print?', 'print(2 + 3)', '5', ['23', '2 + 3', 'Nothing'], 'Without quotes, 2 + 3 is maths, so Swift prints 5.'),
      write('Write one line that prints your name.', '// your line here\n', ['print\\s*\\(\\s*"[^"]+"\\s*\\)'], 'Use print with some text in double quotes.')]],
    ['let and var', 'lesson', [
      concept('Two ways to name a value', 'Use let for a value that never changes and var for a value that can change.', 'let name = "Ada"\nvar score = 0\nscore = score + 1', 'swift'),
      choice('Which value should be declared with let?', 'A birth year', ['A running score', 'A counter that goes up', 'A value you will reassign'], 'let is for values that stay the same.'),
      reorder('Put these lines in an order that works.', ['var total = 1', 'total = total + 2', 'print(total)'], 'Declare it first, change it, then print it.'),
      predict('What does this print?', 'var x = 4\nx += 1\nprint(x)', '5', ['4', '41', 'x'], 'x += 1 adds one, so x is 5.'),
      write('Declare a constant called city with some text, then print it.', 'let \n', ['let\\s+city\\s*=\\s*"', 'print\\s*\\(\\s*city\\s*\\)'], 'let city = "...", then print(city).')]],
    ['Find the bug', 'bug', [
      concept('Reading compiler errors', 'Swift checks your code before it runs and points at the line with the problem. Read each line like the compiler would.'),
      bug('One line has a bug. Tap it.', ['let name = "Sam"', 'print("Hi, \\(name"', 'print("Bye")'], 1, 'The closing bracket of print is missing.'),
      bug('Tap the line that will not compile.', ['let x = 1', 'x = 2', 'print(x)'], 1, 'x is a let constant, so it cannot be changed. Use var.'),
      bug('Tap the line with the bug.', ['var word = "cat"', 'Print(word)', 'print("ok")'], 1, 'Swift is case sensitive. The function is print, not Print.')]],
    ['Greeting project', 'project', [
      concept('Build a greeting', 'String interpolation puts a value inside text with \\( ). It saves you from joining strings by hand.', 'let name = "Ada"\nprint("Hello, \\(name)!")', 'swift'),
      project('Write a program that stores a name and prints a greeting using string interpolation.', 'let \n', [
        { text: 'Stores a name with let', rule: 'let\\s+\\w+\\s*=\\s*"' }, { text: 'Uses string interpolation', rule: '\\\\\\(' }, { text: 'Prints the greeting', rule: 'print\\s*\\(' }], 'let keeps the name, \\( ) puts it in the text, print shows it.')]],
    ['Boss: basics check', 'boss', [
      concept('Boss round', 'Five questions on print, let, var and interpolation.'),
      choice('What does print("a" + "b") show?', 'ab', ['a b', 'a+b', 'Error'], 'Adding two strings joins them.'),
      predict('What does this print?', 'let n = 3\nprint(n * 2)', '6', ['32', 'n * 2', '5'], '3 times 2 is 6.'),
      choice('Which syntax puts the value of name inside text?', '"Hi \\(name)"', ['"Hi {name}"', '"Hi $name"', '"Hi %name"'], 'Swift uses backslash and brackets: \\(name).'),
      reorder('Order the lines so the program prints 10.', ['let a = 4', 'let b = 6', 'print(a + b)'], 'Define both constants first, then add.')]],
  ] },
};
const themes = { swift: 2 };
for (const [slug, t] of Object.entries(T)) {
  const dir = `public/lessons/${slug}`; mkdirSync(dir, { recursive: true });
  const nodes = t.lessons.map(([title, type, steps], i) => { const id = `${slug}-1-${i + 1}`; writeFileSync(`${dir}/${id}.json`, JSON.stringify({ id, title, type, steps }, null, 2)); return { id, title, type }; });
  writeFileSync(`${dir}/index.json`, JSON.stringify({ topic: t.title, units: [{ id: `${slug}-1`, title: t.unit, theme: themes[slug], nodes }] }, null, 2));
}
console.log('lesson files written');
