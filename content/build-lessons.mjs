// Authoring source for the static lesson files. Run: node content/build-lessons.mjs
// Writes public/lessons/<topic>/index.json and one JSON file per lesson: public/lessons/<topic>/<id>.json
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
const choice = (prompt, right, wrongs, explain, why) => { const o = [...wrongs]; const at = prompt.length % (wrongs.length + 1); o.splice(at, 0, right); return { type: 'choice', prompt, options: o, answer: at, explain, ...(why ? { why: why } : {}) }; };
const predict = (prompt, code, right, wrongs, explain) => { const o = [...wrongs]; const at = code.length % (wrongs.length + 1); o.splice(at, 0, right); return { type: 'predict', prompt, code, options: o, answer: at, explain }; };
const fill = (prompt, before, after, tokens, answer, explain) => ({ type: 'fill', prompt, before, after, tokens, answer, explain });
const reorder = (prompt, lines, explain) => ({ type: 'reorder', prompt, lines, explain });
const bug = (prompt, lines, b, explain) => ({ type: 'bug', prompt, lines, bug: b, explain });
const write = (prompt, starter, accept, explain) => ({ type: 'write', prompt, starter, accept, explain });
const project = (prompt, starter, requirements, explain) => ({ type: 'project', prompt, starter, requirements, explain });
const concept = (title, body, code, lang) => ({ type: 'concept', title, body, ...(code ? { code, lang } : {}) });


const L = (title, type, steps) => [title, type, steps];
const UNITS = [
 ['Hello, Swift', 0, [
  L('Your first print', 'lesson', [
   concept('print shows text', 'print writes a value to the console. Text goes inside double quotes.', 'print("Hello, world")', 'swift'),
   choice('Which line prints Hi?', 'print("Hi")', ['console.log("Hi")', 'echo "Hi"', 'Print(Hi)'], 'Swift uses print( ) and text needs double quotes.'),
   fill('Make it print Hello.', 'print(', ')', ['"Hello"', 'Hello', "'Hello'"], '"Hello"', 'Swift text uses double quotes.'),
   predict('What does this print?', 'print(2 + 3)', '5', ['23', '2 + 3', 'Nothing'], 'Without quotes, 2 + 3 is maths.'),
   write('Print your name.', '// your line\n', ['print\\s*\\(\\s*"[^"]+"\\s*\\)'], 'print with text in double quotes.')]),
  L('Comments', 'lesson', [
   concept('Notes for humans', 'Two slashes start a comment. Swift ignores the rest of the line.', '// this is ignored\nprint("Shown")', 'swift'),
   predict('What does this print?', '// print("A")\nprint("B")', 'B', ['A', 'A then B', 'Nothing'], 'The first line is a comment.'),
   choice('Which line is a comment?', '// hello', ['# hello', '<!-- hello -->', '-- hello'], 'Swift comments start with //.')]),
  L('Spot the typo', 'bug', [
   concept('Read like the compiler', 'Swift is case sensitive and checks every bracket and quote.'),
   bug('Tap the broken line.', ['print("One")', 'Print("Two")', 'print("Three")'], 1, 'The function is print, lower case.'),
   bug('Tap the broken line.', ['print("Hi")', 'print("Bye)', 'print("Ok")'], 1, 'The closing quote is missing.'),
   bug('Tap the broken line.', ['print("a")', 'print("b"', 'print("c")'], 1, 'The closing bracket is missing.')]),
  L('Three lines', 'project', [
   project('Write a program that prints three lines: a greeting, your name and a goodbye.', '', [
    { text: 'Uses print at least three times', rule: '(print[\\s\\S]*){3}' }, { text: 'Prints text in quotes', rule: 'print\\s*\\(\\s*"' }], 'Three print lines, each with text.')]),
  L('Boss: Hello Swift', 'boss', [
   choice('What does print("a" + "b") show?', 'ab', ['a b', 'a+b', 'Error'], 'Adding strings joins them.'),
   predict('What does this print?', 'print(10 - 4)', '6', ['10 - 4', '14', '104'], '10 minus 4 is 6.'),
   choice('What does // do?', 'Starts a comment', ['Divides twice', 'Ends the program', 'Prints a line'], '// marks a comment.'),
   reorder('Order the lines to print 1, 2, 3.', ['print(1)', 'print(2)', 'print(3)'], 'Code runs top to bottom.')]),
 ]],
 ['Values', 3, [
  L('let and var', 'lesson', [
   concept('Name a value', 'let makes a constant. var makes a variable that can change.', 'let name = "Ada"\nvar score = 0\nscore = 1', 'swift'),
   choice('Which should be let?', 'A birth year', ['A running score', 'A counter', 'A timer'], 'let is for values that stay the same.'),
   predict('What does this print?', 'var x = 4\nx += 1\nprint(x)', '5', ['4', '41', 'x'], 'x += 1 adds one.'),
   write('Make a constant city and print it.', 'let ', ['let\\s+city\\s*=', 'print\\s*\\(\\s*city\\s*\\)'], 'let city = "...", then print(city).')]),
  L('Types', 'lesson', [
   concept('Every value has a type', 'Int is a whole number, Double has a decimal point, String is text and Bool is true or false.', 'let age: Int = 12\nlet price: Double = 2.5\nlet ok: Bool = true', 'swift'),
   choice('What type is 3.14?', 'Double', ['Int', 'String', 'Bool'], 'It has a decimal point.'),
   choice('What type is "42"?', 'String', ['Int', 'Double', 'Bool'], 'Quotes make it text.'),
   fill('Complete the type.', 'let done:', ' = false', [' Bool', ' Int', ' String'], ' Bool', 'true and false are Bool.')]),
  L('Fix the values', 'bug', [
   bug('Tap the line that will not compile.', ['let x = 1', 'x = 2', 'print(x)'], 1, 'x is let, so it cannot change.'),
   bug('Tap the line that will not compile.', ['var n: Int = 5', 'n = "six"', 'print(n)'], 1, 'n is an Int, not a String.'),
   bug('Tap the line that will not compile.', ['let a = 2', 'let a = 3', 'print(a)'], 1, 'a is already declared.')]),
  L('Profile card', 'project', [
   project('Store a name (String), an age (Int) and print both.', '', [
    { text: 'A String constant', rule: 'let\\s+\\w+\\s*(:\\s*String)?\\s*=\\s*"' }, { text: 'An Int value', rule: '(let|var)\\s+\\w+\\s*(:\\s*Int)?\\s*=\\s*\\d+' }, { text: 'Prints', rule: 'print\\s*\\(' }], 'Two constants and a print.')]),
  L('Boss: Values', 'boss', [
   predict('What does this print?', 'var a = 2\na = a * 5\nprint(a)', '10', ['2', '25', '7'], '2 times 5 is 10.'),
   choice('Which can change later?', 'var', ['let', 'const', 'fixed'], 'var values can change.'),
   choice('What type is true?', 'Bool', ['String', 'Int', 'Double'], 'true is a Bool.'),
   reorder('Order the lines so it prints 3.', ['var c = 1', 'c += 2', 'print(c)'], 'Declare, change, print.')]),
 ]],
 ['Strings', 1, [
  L('Interpolation', 'lesson', [
   concept('Values inside text', 'Put a value into text with \\( ).', 'let name = "Ada"\nprint("Hi, \\(name)!")', 'swift'),
   choice('Which puts name into text?', '"Hi \\(name)"', ['"Hi {name}"', '"Hi $name"', '"Hi %name"'], 'Swift uses \\(name).'),
   predict('What does this print?', 'let n = 3\nprint("I have \\(n) cats")', 'I have 3 cats', ['I have n cats', 'I have \\(n) cats', 'Error'], 'The value of n goes in.'),
   write('Print "Age: " followed by an age constant using interpolation.', 'let age = 12\n', ['print\\s*\\(\\s*".*\\\\\\(\\s*age\\s*\\)'], 'print("Age: \\(age)")')]),
  L('String tools', 'lesson', [
   concept('Useful properties', '.count gives the length. .uppercased() makes capitals.', 'let w = "swift"\nprint(w.count)\nprint(w.uppercased())', 'swift'),
   predict('What does this print?', 'print("code".count)', '4', ['3', 'code', '5'], 'c, o, d, e is four letters.'),
   predict('What does this print?', 'print("hi".uppercased())', 'HI', ['hi', 'Hi', 'hI'], 'uppercased makes every letter capital.')]),
  L('String bugs', 'bug', [
   bug('Tap the broken line.', ['let n = "Bo"', 'print("Hi \\(n")', 'print("Bye")'], 1, 'The interpolation bracket is not closed.'),
   bug('Tap the broken line.', ['let w = "cat"', 'print(w.Count)', 'print(w)'], 1, 'It is count, lower case.'),
   bug('Tap the broken line.', ["let s = 'hey'", 'print(s)', 'print("ok")'], 0, 'Swift strings need double quotes.')]),
  L('Name badge', 'project', [
   project('Store a first name and print "Hello, NAME! Your name has N letters." using interpolation and .count.', 'let name = ""\n', [
    { text: 'Uses interpolation', rule: '\\\\\\(' }, { text: 'Uses .count', rule: '\\.count' }, { text: 'Prints', rule: 'print\\s*\\(' }], 'Combine \\( ) and .count.')]),
  L('Boss: Strings', 'boss', [
   predict('What does this print?', 'let a = "ab"\nprint(a + a)', 'abab', ['ab', 'a+a', '4'], 'Joining two strings.'),
   predict('What does this print?', 'print("Swift".count)', '5', ['4', '6', 'Swift'], 'Five letters.'),
   choice('Which is valid Swift text?', '"hello"', ["'hello'", '`hello`', 'hello'], 'Double quotes.')]),
 ]],
 ['Decisions', 4, [
  L('if and else', 'lesson', [
   concept('Choose a path', 'if runs code when a condition is true. else runs otherwise.', 'let age = 15\nif age >= 13 {\n  print("Teen")\n} else {\n  print("Kid")\n}', 'swift'),
   predict('What does this print?', 'let x = 4\nif x > 5 {\n  print("big")\n} else {\n  print("small")\n}', 'small', ['big', 'big small', 'Nothing'], '4 is not greater than 5.'),
   choice('Which means "equal to"?', '==', ['=', '===', '=>'], '= assigns, == compares.'),
   reorder('Order the lines to make a valid if.', ['if score > 10 {', '  print("Win")', '}'], 'Condition, body, closing brace.')]),
  L('Logic', 'lesson', [
   concept('Combine conditions', '&& means both are true. || means at least one is true. ! flips true and false.', 'let sunny = true\nlet warm = false\nprint(sunny && warm)\nprint(sunny || warm)', 'swift'),
   predict('What does this print?', 'print(true && false)', 'false', ['true', 'nil', 'Error'], 'Both must be true.'),
   predict('What does this print?', 'print(!false)', 'true', ['false', '!false', 'Error'], '! flips the value.')]),
  L('Broken conditions', 'bug', [
   bug('Tap the broken line.', ['let a = 3', 'if a = 3 {', '  print("three")', '}'], 1, 'Comparing needs ==.'),
   bug('Tap the broken line.', ['let t = 20', 'if t > 15 {', '  print("warm")'], 2, 'The closing brace is missing after the body.'),
   bug('Tap the broken line.', ['let ok = true', 'if ok and true {', '  print("yes")', '}'], 1, 'Swift uses && not and.')]),
  L('Grade checker', 'project', [
   project('Store a score and print "Pass" if it is 50 or more, otherwise "Try again".', 'let score = 72\n', [
    { text: 'Uses if', rule: 'if\\s+' }, { text: 'Uses >=', rule: '>=' }, { text: 'Has an else', rule: 'else' }, { text: 'Prints', rule: 'print' }], 'if score >= 50 { ... } else { ... }')]),
  L('Boss: Decisions', 'boss', [
   predict('What does this print?', 'let n = 10\nif n % 2 == 0 {\n  print("even")\n} else {\n  print("odd")\n}', 'even', ['odd', '0', 'Error'], '10 divides by 2.'),
   predict('What does this print?', 'print(3 > 2 || false)', 'true', ['false', '3', 'Error'], 'One side is true.'),
   choice('What does != mean?', 'Not equal', ['Equal', 'Assign', 'Greater'], '!= checks they differ.')]),
 ]],
 ['Loops', 2, [
  L('for-in', 'lesson', [
   concept('Repeat things', 'for-in runs the body once for each value in a range.', 'for i in 1...3 {\n  print(i)\n}', 'swift'),
   predict('How many lines does this print?', 'for i in 1...4 {\n  print(i)\n}', '4', ['3', '5', '1'], '1, 2, 3, 4.'),
   choice('What does 1..<3 include?', '1 and 2', ['1, 2 and 3', 'Only 3', '2 and 3'], '..< stops before the end.'),
   write('Print the numbers 1 to 5 with a loop.', '', ['for\\s+\\w+\\s+in\\s+1\\s*\\.\\.\\.\\s*5', 'print'], 'for i in 1...5 { print(i) }')]),
  L('while', 'lesson', [
   concept('Repeat while true', 'while keeps going as long as its condition is true.', 'var n = 3\nwhile n > 0 {\n  print(n)\n  n -= 1\n}', 'swift'),
   predict('What is the last number printed?', 'var n = 3\nwhile n > 0 {\n  print(n)\n  n -= 1\n}', '1', ['0', '3', '2'], 'When n hits 0 the loop stops.'),
   choice('What happens if n never changes?', 'The loop never ends', ['It runs once', 'Swift fixes it', 'It prints nothing'], 'The condition stays true.')]),
  L('Loop bugs', 'bug', [
   bug('Tap the broken line.', ['for i in 1..3 {', '  print(i)', '}'], 0, 'Use ... or ..< for ranges.'),
   bug('Tap the line that causes an endless loop.', ['var k = 0', 'while k < 3 {', '  print(k)', '}'], 3, 'k never increases. Add k += 1 before the brace.'),
   bug('Tap the broken line.', ['for x on 1...3 {', '  print(x)', '}'], 0, 'It is for x in, not on.')]),
  L('Times table', 'project', [
   project('Print the 3 times table from 3 x 1 to 3 x 10 using a loop and interpolation.', '', [
    { text: 'Uses a for loop', rule: 'for\\s+\\w+\\s+in' }, { text: 'Range up to 10', rule: '10' }, { text: 'Uses interpolation', rule: '\\\\\\(' }], 'for i in 1...10 { print("3 x \\(i) = \\(3 * i)") }')]),
  L('Boss: Loops', 'boss', [
   predict('What does this print last?', 'for i in 0..<3 {\n  print(i)\n}', '2', ['3', '0', '1'], '..< stops before 3.'),
   predict('What does this print?', 'var s = 0\nfor i in 1...3 { s += i }\nprint(s)', '6', ['3', '123', '0'], '1 + 2 + 3.'),
   reorder('Order a countdown loop.', ['var n = 2', 'while n > 0 {', '  n -= 1', '}'], 'Declare, loop, change, close.')]),
 ]],
 ['Collections & functions', 5, [
  L('Arrays', 'lesson', [
   concept('Lists of values', 'An array holds many values in order. Index 0 is the first.', 'var pets = ["cat", "dog"]\npets.append("fish")\nprint(pets[0])', 'swift'),
   predict('What does this print?', 'let a = [5, 7, 9]\nprint(a[1])', '7', ['5', '9', '1'], 'Index 1 is the second item.'),
   predict('What does this print?', 'let a = [1, 2, 3]\nprint(a.count)', '3', ['2', '4', '6'], 'Three items.'),
   fill('Add "kiwi" to the array.', 'fruits.', '("kiwi")', ['append', 'push', 'add'], 'append', 'Swift arrays use append.')]),
  L('Functions', 'lesson', [
   concept('Reusable code', 'func defines a function. Parameters go in brackets, -> gives the return type.', 'func double(_ n: Int) -> Int {\n  return n * 2\n}\nprint(double(4))', 'swift'),
   predict('What does this print?', 'func add(_ a: Int, _ b: Int) -> Int {\n  return a + b\n}\nprint(add(2, 5))', '7', ['25', '2', 'Error'], '2 plus 5.'),
   choice('Which keyword defines a function?', 'func', ['function', 'def', 'fn'], 'Swift uses func.'),
   write('Write a function greet that prints "Hi".', '', ['func\\s+greet\\s*\\(\\s*\\)', 'print'], 'func greet() { print("Hi") }')]),
  L('Collection bugs', 'bug', [
   bug('Tap the broken line.', ['let a = [1, 2]', 'a.append(3)', 'print(a)'], 1, 'a is let, so it cannot change. Use var.'),
   bug('Tap the broken line.', ['func sq(_ n: Int) -> Int {', '  n * n', '}'], 1, 'Return the value with return.'),
   bug('Tap the broken line.', ['var list = [1, 2, 3]', 'print(list[3])', 'print(list[0])'], 1, 'Index 3 is out of range; the last index is 2.')]),
  L('Shopping list', 'project', [
   project('Make a var array of items, append one more, then loop over it and print each item.', 'var items = ["milk"]\n', [
    { text: 'Uses append', rule: '\\.append\\(' }, { text: 'Loops with for-in', rule: 'for\\s+\\w+\\s+in\\s+items' }, { text: 'Prints each item', rule: 'print' }], 'append, then for item in items { print(item) }')]),
  L('Boss: Final', 'boss', [
   predict('What does this print?', 'let n = [2, 4, 6]\nvar t = 0\nfor x in n { t += x }\nprint(t)', '12', ['6', '246', '3'], '2 + 4 + 6.'),
   predict('What does this print?', 'func f(_ x: Int) -> Int { return x + 1 }\nprint(f(f(1)))', '3', ['2', '1', '11'], 'f(1) is 2, f(2) is 3.'),
   choice('What is the first index of an array?', '0', ['1', '-1', 'first'], 'Arrays start at 0.'),
   reorder('Order the function.', ['func hi() {', '  print("hi")', '}', 'hi()'], 'Define, then call.')]),
 ]],
];
const dir = 'public/lessons/swift'; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
const units = UNITS.map(([title, theme, lessons], u) => ({ id: `swift-${u + 1}`, title, theme, nodes: lessons.map(([t, type, steps], i) => { const id = `swift-${u + 1}-${i + 1}`; writeFileSync(`${dir}/${id}.json`, JSON.stringify({ id, title: t, type, steps }, null, 2)); return { id, title: t, type }; }) }));
writeFileSync(`${dir}/index.json`, JSON.stringify({ topic: 'Swift', units }, null, 2));
console.log(units.length, 'units,', units.reduce((a, u) => a + u.nodes.length, 0), 'lesson files');
