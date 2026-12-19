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
  python: { title: 'Python', unit: 'Python basics', lessons: [
    ['Say hello with print', 'lesson', [
      concept('print shows text', 'The print function writes whatever you give it to the screen. Text goes inside quotes.', 'print("Hello, world")', 'python'),
      choice('Which line prints the word Hi?', 'print("Hi")', ['show("Hi")', 'print Hi', 'echo("Hi")'], 'print needs parentheses, and text needs quotes.'),
      fill('Complete the line so it prints Hello.', 'print(', ')', ['"Hello"', 'Hello', '"Hello'], '"Hello"', 'Text must be wrapped in matching quotes.'),
      predict('What does this print?', 'print(2 + 3)', '5', ['23', '2 + 3', 'Nothing'], 'Without quotes, 2 + 3 is maths, so Python prints 5.'),
      write('Write one line that prints your name.', '# your line here\n', ['print\\s*\\(\\s*["\'][^"\']+["\']\\s*\\)'], 'Use print with a quoted piece of text.')]],
    ['Store values in variables', 'lesson', [
      concept('A variable is a name for a value', 'You make a variable with =. Later you can use the name instead of the value.', 'age = 30\nprint(age)', 'python'),
      choice('Which line makes a variable called score with the value 10?', 'score = 10', ['10 = score', 'score == 10', 'set score 10'], 'The name goes on the left of a single =.'),
      reorder('Put these lines in an order that works.', ['name = "Ada"', 'greeting = "Hi " + name', 'print(greeting)'], 'A variable must exist before you use it.'),
      predict('What does this print?', 'x = 4\nx = x + 1\nprint(x)', '5', ['4', '41', 'x'], 'x is changed to 5 before it is printed.'),
      write('Create a variable called age with a number, then print it.', 'age = \n', ['age\\s*=\\s*\\d+', 'print\\s*\\(\\s*age\\s*\\)'], 'Make age equal to a number, then print(age).')]],
    ['Find the bug', 'bug', [
      concept('Bugs are normal', 'Most bugs are small: a missing quote, a missing bracket, a wrong name. Read each line like the computer would.'),
      bug('One line has a bug. Tap it.', ['name = "Sam"', 'print("Hello, " + name', 'print("Bye")'], 1, 'The bracket on line 2 is never closed.'),
      bug('Tap the line that will fail.', ['total = 5', 'print(totl)', 'print("done")'], 1, 'totl is a typo, so Python does not know that name.'),
      bug('Tap the line with the bug.', ['word = "cat', 'print(word)', 'print("ok")'], 0, 'The string on line 1 is missing its closing quote.')]],
    ['Greeter project', 'project', [
      concept('Build a tiny greeter', 'You will ask for a name and greet the person. input() asks a question and gives you back what they typed.', 'name = input("Name? ")\nprint("Hi " + name)', 'python'),
      project('Write a program that asks for a name and greets that person.', 'name = \n', [
        { text: 'Uses input()', rule: 'input\\s*\\(' }, { text: 'Stores the answer in a variable', rule: '\\w+\\s*=\\s*input' }, { text: 'Prints a greeting', rule: 'print\\s*\\(' }], 'input gets the name, a variable keeps it, print greets.')]],
    ['Boss: basics check', 'boss', [
      concept('Boss round', 'Five quick questions using everything so far.'),
      choice('What does print("a" + "b") show?', 'ab', ['a b', 'a+b', 'Error'], 'Adding two strings joins them.'),
      predict('What does this print?', 'n = 3\nprint(n * 2)', '6', ['32', 'n * 2', '5'], '3 times 2 is 6.'),
      choice('What is wrong with print("Hi)?', 'The closing quote is missing', ['print is spelled wrong', 'Nothing', 'Brackets are not allowed'], 'Every opening quote needs a closing one.'),
      reorder('Order the lines so the program prints 10.', ['a = 4', 'b = 6', 'print(a + b)'], 'Define both variables first, then add.')]],
  ] },
  javascript: { title: 'JavaScript', unit: 'JavaScript basics', lessons: [
    ['Log to the console', 'lesson', [
      concept('console.log shows output', 'console.log writes a value to the browser console. It is the first tool you will use to see what your code does.', 'console.log("Hello")', 'javascript'),
      choice('Which line writes Hi to the console?', 'console.log("Hi")', ['print("Hi")', 'console("Hi")', 'log.console("Hi")'], 'In JavaScript the function is console.log.'),
      fill('Complete the line.', 'console.', '("Hello");', ['log', 'print', 'say'], 'log', 'The method that writes to the console is log.'),
      predict('What does this log?', 'console.log(4 * 2);', '8', ['42', '4 * 2', 'undefined'], 'Without quotes it is a calculation.'),
      write('Write a line that logs your name.', '// your line\n', ['console\\.log\\s*\\(\\s*["\'`][^"\'`]+["\'`]\\s*\\)'], 'Call console.log with some quoted text.')]],
    ['let and const', 'lesson', [
      concept('Two ways to name a value', 'Use const for values that will not change and let for values that will.', 'const name = "Ada";\nlet score = 0;\nscore = score + 1;', 'javascript'),
      choice('Which value should use const?', 'A birthday that never changes', ['A running score', 'A counter in a loop', 'A value you reassign'], 'const is for values you do not reassign.'),
      reorder('Order the lines so this works.', ['let total = 1;', 'total = total + 2;', 'console.log(total);'], 'Declare first, change second, then log.'),
      predict('What does this log?', 'let n = 2;\nn = n * 5;\nconsole.log(n);', '10', ['2', '25', 'n'], 'n becomes 10 before it is logged.'),
      write('Declare a const called city and log it.', 'const \n', ['const\\s+city\\s*=', 'console\\.log\\s*\\(\\s*city\\s*\\)'], 'const city = "...", then console.log(city).')]],
    ['Find the bug', 'bug', [
      concept('Reading errors', 'The console shows an error message and a line number. Start there.'),
      bug('Tap the buggy line.', ['const a = 3;', 'conole.log(a);', 'console.log("ok");'], 1, 'conole is a typo for console.'),
      bug('Tap the line that fails.', ['const x = 1;', 'x = 2;', 'console.log(x);'], 1, 'A const value cannot be reassigned.'),
      bug('Tap the buggy line.', ['let msg = "hi;', 'console.log(msg);', 'console.log("end");'], 0, 'The string is missing its closing quote.')]],
    ['Tip calculator project', 'project', [
      concept('Small calculator', 'You will compute a tip from a bill. Multiplication uses *.', 'const bill = 40;\nconst tip = bill * 0.1;', 'javascript'),
      project('Compute a 10 percent tip on a bill and log it.', 'const bill = 50;\n', [
        { text: 'Defines a tip value', rule: '(const|let)\\s+tip' }, { text: 'Multiplies the bill', rule: 'bill\\s*\\*' }, { text: 'Logs the result', rule: 'console\\.log' }], 'Multiply bill by 0.1, store it, log it.')]],
    ['Boss: basics check', 'boss', [
      concept('Boss round', 'Show what you know about logging and variables.'),
      choice('What does console.log("a" + 1) show?', 'a1', ['a 1', '1', 'Error'], 'Adding text and a number joins them as text.'),
      predict('What does this log?', 'const a = 5;\nconsole.log(a - 2);', '3', ['52', '7', 'a - 2'], '5 minus 2 is 3.'),
      choice('Which keyword makes a value that can change?', 'let', ['const', 'fixed', 'static'], 'let allows reassignment.'),
      reorder('Order the lines so it logs 7.', ['const a = 3;', 'const b = 4;', 'console.log(a + b);'], 'Define first, use second.')]],
  ] },
  sql: { title: 'SQL', unit: 'SQL basics', lessons: [
    ['SELECT your first rows', 'lesson', [
      concept('SELECT reads data', 'A table is rows and columns. SELECT picks columns and FROM says which table.', 'SELECT name FROM users;', 'sql'),
      choice('Which query reads the name column from users?', 'SELECT name FROM users;', ['GET name FROM users;', 'SELECT users FROM name;', 'READ name users;'], 'The shape is SELECT columns FROM table.'),
      fill('Complete the query.', 'SELECT * ', ' users;', ['FROM', 'IN', 'OF'], 'FROM', 'FROM names the table.'),
      reorder('Put the query in order.', ['SELECT email', 'FROM users', 'LIMIT 5;'], 'SELECT, then FROM, then LIMIT.'),
      write('Write a query that selects all columns from a table called books.', '', ['select\\s+\\*\\s+from\\s+books'], 'Use SELECT * FROM books.')]],
    ['Filter with WHERE', 'lesson', [
      concept('WHERE keeps matching rows', 'WHERE filters rows by a condition, such as a number or a piece of text.', "SELECT * FROM users WHERE age > 30;", 'sql'),
      choice('Which query returns users older than 30?', 'SELECT * FROM users WHERE age > 30;', ['SELECT * FROM users IF age > 30;', 'SELECT * FROM users HAVING age;', 'SELECT age > 30 FROM users;'], 'WHERE comes after FROM.'),
      predict('If ages are 25, 31, 40, how many rows come back?', 'SELECT * FROM users\nWHERE age > 30;', '2', ['1', '3', '0'], '31 and 40 are above 30.'),
      fill('Complete the filter.', "SELECT * FROM users WHERE name ", " 'Ada';", ['=', '=>', ':'], '=', 'Use a single = to compare in SQL.'),
      write('Select all rows from orders where total is more than 100.', '', ['select', 'from\\s+orders', 'where\\s+total\\s*>\\s*100'], 'SELECT * FROM orders WHERE total > 100.')]],
    ['Find the bug', 'bug', [
      concept('SQL errors', 'Typos in keywords and missing pieces cause most SQL errors.'),
      bug('Tap the buggy line.', ['SELECT name', 'FORM users', 'WHERE age > 18;'], 1, 'FORM is a typo for FROM.'),
      bug('Tap the buggy line.', ['SELECT *', 'FROM users', "WHERE name == 'Ada';"], 2, 'SQL compares with a single =.'),
      bug('Tap the buggy line.', ['SELECT id,', 'FROM users;', 'LIMIT 3'], 0, 'A trailing comma after id expects another column.')]],
    ['Top customers project', 'project', [
      concept('Sort and limit', 'ORDER BY sorts rows and DESC puts the biggest first. LIMIT keeps only the first few.', 'SELECT name FROM customers\nORDER BY spent DESC\nLIMIT 3;', 'sql'),
      project('Write a query for the three customers who spent the most.', 'SELECT \n', [
        { text: 'Selects from customers', rule: 'from\\s+customers' }, { text: 'Sorts biggest first', rule: 'order\\s+by\\s+\\w+\\s+desc' }, { text: 'Limits to 3', rule: 'limit\\s+3' }], 'ORDER BY spent DESC then LIMIT 3.')]],
    ['Boss: basics check', 'boss', [
      concept('Boss round', 'Five questions on SELECT, WHERE and sorting.'),
      choice('Which clause filters rows?', 'WHERE', ['SELECT', 'LIMIT', 'FROM'], 'WHERE filters.'),
      choice('Which keyword sorts biggest first?', 'ORDER BY ... DESC', ['SORT BIG', 'ORDER BY ... UP', 'GROUP DESC'], 'DESC means descending.'),
      predict('How many rows does this return from a table with 10 rows?', 'SELECT * FROM t LIMIT 4;', '4', ['10', '6', '0'], 'LIMIT 4 stops at four rows.'),
      reorder('Order the clauses.', ['SELECT name', 'FROM users', 'WHERE age > 20', 'ORDER BY name;'], 'SELECT, FROM, WHERE, ORDER BY.')]],
  ] },
};
const themes = { python: 0, javascript: 2, sql: 1 };
for (const [slug, t] of Object.entries(T)) {
  const dir = `public/lessons/${slug}`; mkdirSync(dir, { recursive: true });
  const nodes = t.lessons.map(([title, type, steps], i) => { const id = `${slug}-1-${i + 1}`; writeFileSync(`${dir}/${id}.json`, JSON.stringify({ id, title, type, steps }, null, 2)); return { id, title, type }; });
  writeFileSync(`${dir}/index.json`, JSON.stringify({ topic: t.title, units: [{ id: `${slug}-1`, title: t.unit, theme: themes[slug], nodes }] }, null, 2));
}
console.log('lesson files written');
