// Authoring source for the static lesson files. Run: node content/build-lessons.mjs
// Writes public/lessons/<topic>/index.json and one JSON file per lesson: public/lessons/<topic>/<id>.json
import { extras } from './feed-extras.mjs';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import rust from './rust.mjs';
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

 ['Optionals', 3, [
  L('Maybe a value', 'lesson', [
   concept('Some values may be missing', 'An optional holds either a value or nil, which means nothing. Add ? to the type.', 'var nickname: String? = nil\nnickname = "Bo"', 'swift'),
   choice('Which type can hold nil?', 'String?', ['String', 'Int', 'Bool'], 'Only optional types, written with ?, can be nil.'),
   predict('What does this print?', 'let x: Int? = nil\nprint(x == nil)', 'true', ['false', 'nil', 'Error'], 'x holds nothing, so x == nil is true.')]),
  L('Unwrapping', 'lesson', [
   concept('Open the box safely', 'if let opens an optional only when it holds a value. ?? gives a default when it is nil.', 'let name: String? = "Ada"\nif let n = name {\n  print("Hi \\(n)")\n}', 'swift'),
   predict('What does this print?', 'let name: String? = "Ada"\nif let n = name {\n  print("Hi \\(n)")\n}', 'Hi Ada', ['Hi Optional("Ada")', 'Nothing', 'Error'], 'if let unwraps the value into n.'),
   predict('What does this print?', 'let a: Int? = nil\nprint(a ?? 5)', '5', ['nil', '0', 'Error'], '?? uses the default when the value is nil.'),
   choice('What does ?? do?', 'Gives a default when nil', ['Makes a value optional', 'Compares two values', 'Ends a loop'], '?? is the nil-coalescing operator.')]),
  L('Optional bugs', 'bug', [
   concept('Optionals and the compiler', 'Swift will not let you use an optional as if it always had a value.'),
   bug('Tap the line that will not compile.', ['let n: Int? = 4', 'print(n + 1)', 'print("done")'], 1, 'n is optional. Unwrap it before adding.'),
   bug('Tap the line that will not compile.', ['var s: String = nil', 'print(s)', 'print("ok")'], 0, 'A plain String cannot be nil. Use String?.'),
   bug('Tap the line with the bug.', ['let v: Int? = 3', 'if let x == v {', '  print(x)', '}'], 1, 'if let uses a single =, not ==.')]),
  L('Safe greeting', 'project', [
   project('Print a greeting for a nickname that might be missing. Use a default when it is nil.', 'let nickname: String? = nil\n', [
    { text: 'Unwraps with if let or ??', rule: '(if\\s+let|\\?\\?)' }, { text: 'Handles the missing case', rule: '(else|\\?\\?)' }, { text: 'Prints', rule: 'print' }], 'Either if let with an else, or nickname ?? "friend".')]),
  L('Boss: Optionals', 'boss', [
   predict('What does this print?', 'let a: Int? = 7\nprint(a ?? 0)', '7', ['0', 'nil', 'Optional(7)'], 'a has a value, so ?? keeps it.'),
   choice('What does nil mean?', 'No value', ['Zero', 'An empty string', 'An error'], 'nil is the absence of a value.'),
   predict('What does this print?', 'var n: Int? = 2\nn = nil\nprint(n ?? -1)', '-1', ['2', 'nil', '0'], 'n was set to nil, so the default is used.')]),
 ]],
 ['Dictionaries & sets', 0, [
  L('Dictionaries', 'lesson', [
   concept('Look things up by key', 'A dictionary stores key and value pairs. Reading a key gives an optional.', 'let ages = ["Ada": 36, "Bo": 5]\nprint(ages["Bo"] ?? 0)', 'swift'),
   predict('What does this print?', 'let ages = ["Ada": 36, "Bo": 5]\nprint(ages["Bo"] ?? 0)', '5', ['Optional(5)', '0', 'Bo'], 'The key Bo maps to 5.'),
   choice('A dictionary stores...', 'Key and value pairs', ['Only numbers', 'Ordered items only', 'Functions'], 'Every value has a key.'),
   fill('Read the value for the key "Ada".', 'print(ages[', '] ?? 0)', ['"Ada"', 'Ada', '0'], '"Ada"', 'The keys are strings, so use quotes.')]),
  L('Sets', 'lesson', [
   concept('Unique values only', 'A set keeps each value once and does not keep an order.', 'var tags: Set = ["a", "b", "a"]\nprint(tags.count)', 'swift'),
   predict('What does this print?', 'let t: Set = ["a", "b", "a"]\nprint(t.count)', '2', ['3', '1', 'Error'], 'The duplicate a is dropped.'),
   choice('Which is true about a set?', 'It has no duplicates', ['Items keep their order', 'It has keys', 'It is always sorted'], 'A set holds unique values.')]),
  L('Dictionary bugs', 'bug', [
   concept('Common slips', 'Constants cannot change and keys are read with square brackets.'),
   bug('Tap the line that will not compile.', ['let d = ["a": 1]', 'd["b"] = 2', 'print(d)'], 1, 'd is let, so it cannot be changed. Use var.'),
   bug('Tap the line that will not compile.', ['let d = ["x": 1]', 'print(d.x)', 'print("ok")'], 1, 'Read a key with d["x"], not d.x.'),
   bug('Tap the line that will crash.', ['var d = ["a": 1, "a": 2]', 'print(d)', 'print("ok")'], 0, 'A dictionary literal cannot repeat a key.')]),
  L('Score board', 'project', [
   project('Add a new player to the dictionary, then loop over it and print every name and score.', 'var scores = ["Ada": 10]\n', [
    { text: 'Adds a new key', rule: '\\w+\\[\\s*"[^"]+"\\s*\\]\\s*=' }, { text: 'Loops over the dictionary', rule: 'for\\s+.*\\s+in\\s+scores' }, { text: 'Prints', rule: 'print' }], 'scores["Bo"] = 7, then for (name, score) in scores { print(...) }')]),
  L('Boss: Collections', 'boss', [
   predict('What does this print?', 'let d = ["a": 1, "b": 2]\nprint(d["b"] ?? 0)', '2', ['1', 'nil', 'b'], 'Key b maps to 2.'),
   predict('What does this print?', 'print(Set([1, 1, 2]).count)', '2', ['3', '1', 'Error'], 'The set holds 1 and 2.'),
   choice('What does d["z"] give if z is missing?', 'nil', ['0', 'An error', 'An empty string'], 'A missing key returns nil.')]),
 ]],
 ['Better functions', 5, [
  L('Labels and defaults', 'lesson', [
   concept('Clearer calls', 'Argument labels make calls read like a sentence. A default value lets you skip an argument.', 'func greet(name: String, times: Int = 1) {\n  for _ in 1...times { print("Hi \\(name)") }\n}\ngreet(name: "Ada")', 'swift'),
   predict('What does this print?', 'func hi(to name: String) {\n  print("Hi \\(name)")\n}\nhi(to: "Bo")', 'Hi Bo', ['Hi to', 'Hi name', 'Error'], 'to is the label, name is used inside.'),
   choice('What does = 1 in a parameter do?', 'Sets a default value', ['Makes it required', 'Makes it a constant', 'Returns 1'], 'You may leave that argument out.')]),
  L('Return more than one', 'lesson', [
   concept('Tuples', 'A tuple groups values. Give the parts names to read them easily.', 'func minMax(_ a: [Int]) -> (min: Int, max: Int) {\n  return (a.min() ?? 0, a.max() ?? 0)\n}\nlet r = minMax([3, 9, 1])\nprint(r.max)', 'swift'),
   predict('What does this print?', 'let t = (name: "Ada", age: 36)\nprint(t.age)', '36', ['Ada', 'name', 'Error'], 'age is the second part of the tuple.'),
   predict('What does this print?', 'let p = (3, 4)\nprint(p.0 + p.1)', '7', ['34', '3', 'Error'], 'p.0 is 3 and p.1 is 4.')]),
  L('Function bugs', 'bug', [
   concept('Reading signatures', 'The first line of a function says what it needs and what it gives back.'),
   bug('Tap the line that will not compile.', ['func add(a: Int, b: Int) -> Int {', '  return a + b', '}', 'print(add(1, 2))'], 3, 'The labels are required: add(a: 1, b: 2).'),
   bug('Tap the line with the bug.', ['func f() -> Int {', '  print("x")', '}'], 1, 'The function must return an Int.'),
   bug('Tap the line with the bug.', ['func g(_ n: Int) {', '  return n * 2', '}', 'print(g(2))'], 0, 'No return type is declared. Add -> Int.')]),
  L('Temperature', 'project', [
   project('Write a function that turns Celsius into Fahrenheit (c * 9 / 5 + 32) and print the result for 100.', 'func ', [
    { text: 'Defines a function', rule: 'func\\s+\\w+\\s*\\(' }, { text: 'Returns a value', rule: 'return' }, { text: 'Calls it inside print', rule: 'print\\s*\\(\\s*\\w+\\s*\\(' }], 'func toF(_ c: Double) -> Double { return c * 9 / 5 + 32 }')]),
  L('Boss: Functions', 'boss', [
   predict('What does this print?', 'func sq(_ n: Int) -> Int { n * n }\nprint(sq(5))', '25', ['10', '55', 'Error'], '5 times 5.'),
   predict('What does this print?', 'func f(x: Int = 3) -> Int { x + 1 }\nprint(f())', '4', ['3', '1', 'Error'], 'The default 3 plus 1.'),
   choice('What does -> declare?', 'The return type', ['A loop', 'A comment', 'The parameter name'], 'It says what the function gives back.')]),
 ]],
 ['Structs', 1, [
  L('Your own type', 'lesson', [
   concept('Group data', 'A struct bundles related values into your own type.', 'struct Dog {\n  var name: String\n  var age: Int\n}\nlet d = Dog(name: "Rex", age: 3)\nprint(d.name)', 'swift'),
   predict('What does this print?', 'struct Dog {\n  var name: String\n}\nlet d = Dog(name: "Rex")\nprint(d.name)', 'Rex', ['name', 'Dog', 'Error'], 'd.name reads the property.'),
   choice('Which keyword makes a struct?', 'struct', ['class', 'type', 'object'], 'Swift uses struct.')]),
  L('Methods', 'lesson', [
   concept('Functions inside types', 'A method belongs to a type. If it changes the struct it must be marked mutating.', 'struct Counter {\n  var n = 0\n  mutating func up() { n += 1 }\n}\nvar c = Counter()\nc.up()\nprint(c.n)', 'swift'),
   predict('What does this print?', 'struct Counter {\n  var n = 0\n  mutating func up() { n += 1 }\n}\nvar c = Counter()\nc.up()\nc.up()\nprint(c.n)', '2', ['0', '1', 'Error'], 'up ran twice.'),
   choice('Why is mutating needed?', 'The method changes the struct', ['It makes it faster', 'It hides the method', 'It copies the struct'], 'Swift wants you to say when a method changes values.')]),
  L('Struct bugs', 'bug', [
   concept('Value types', 'Structs are values. Constants cannot change their properties.'),
   bug('Tap the line that will not compile.', ['struct P {', '  var x: Int', '}', 'let p = P(x: 1)', 'p.x = 2'], 4, 'p is let, so its properties cannot change.'),
   bug('Tap the line with the bug.', ['struct S {', '  var n = 0', '  func inc() { n += 1 }', '}'], 2, 'A method that changes n must be mutating.'),
   bug('Tap the line with the bug.', ['struct A {', '  var v: Int', '}', 'let a = A(3)'], 3, 'The initializer needs the label: A(v: 3).')]),
  L('Book', 'project', [
   project('Make a struct Book with a title (String) and pages (Int), create one and print its title.', 'struct ', [
    { text: 'Declares struct Book', rule: 'struct\\s+Book' }, { text: 'Has title and pages', rule: 'title\\s*:\\s*String[\\s\\S]*pages\\s*:\\s*Int|pages\\s*:\\s*Int[\\s\\S]*title\\s*:\\s*String' }, { text: 'Prints the title', rule: 'print\\s*\\(\\s*\\w+\\.title' }], 'struct Book { var title: String; var pages: Int }')]),
  L('Boss: Structs', 'boss', [
   predict('What does this print?', 'struct T { var a = 1 }\nvar x = T()\nvar y = x\ny.a = 9\nprint(x.a)', '1', ['9', '0', 'Error'], 'y is a copy, so x does not change.'),
   predict('What does this print?', 'struct R { var w = 2; var h = 3 }\nlet r = R()\nprint(r.w * r.h)', '6', ['5', '23', 'Error'], '2 times 3.'),
   choice('Structs are...', 'Copied when assigned', ['Shared by reference', 'Always constant', 'Only for numbers'], 'Structs are value types.')]),
 ]],
 ['Enums & switch', 4, [
  L('Enums', 'lesson', [
   concept('A fixed set of choices', 'An enum lists every possible case of something.', 'enum Light {\n  case red, yellow, green\n}\nlet l = Light.green\nprint(l)', 'swift'),
   predict('What does this print?', 'enum Light { case red, green }\nprint(Light.green)', 'green', ['Light.green', '1', 'Error'], 'print shows the case name.'),
   choice('An enum is for...', 'A fixed set of choices', ['Any text', 'Loops', 'Maths'], 'Each value is one of the listed cases.')]),
  L('switch', 'lesson', [
   concept('Pick by value', 'switch compares a value against cases. It must cover every possibility, so add default.', 'let n = 2\nswitch n {\ncase 1: print("one")\ncase 2: print("two")\ndefault: print("many")\n}', 'swift'),
   predict('What does this print?', 'let s = "b"\nswitch s {\ncase "a": print(1)\ncase "b": print(2)\ndefault: print(3)\n}', '2', ['1', '3', 'Nothing'], 'The case "b" matches.'),
   choice('Why add default?', 'switch must cover every value', ['It runs first', 'It is always optional', 'It repeats the switch'], 'Swift requires an exhaustive switch.')]),
  L('Switch bugs', 'bug', [
   concept('Exhaustive checks', 'The compiler checks that your switch cannot miss a case.'),
   bug('Tap the line that is missing something.', ['let n = 5', 'switch n {', 'case 1: print("one")', 'case 2: print("two")', '}'], 4, 'There is no default, so not every number is covered.'),
   bug('Tap the line with the bug.', ['enum D { case up, down }', 'let d = D.left', 'print(d)'], 1, 'left is not a case of D.'),
   bug('Tap the line with the bug.', ['let x = 3', 'switch x {', 'case 3 print("three")', 'default: print("other")', '}'], 2, 'There is a colon missing after case 3.')]),
  L('Traffic light', 'project', [
   project('Make an enum Light with red, yellow and green. Then switch on one value and print a message for each case.', 'enum ', [
    { text: 'Declares enum Light', rule: 'enum\\s+Light' }, { text: 'Has all three cases', rule: 'red[\\s\\S]*yellow[\\s\\S]*green' }, { text: 'Uses switch', rule: 'switch\\s+' }, { text: 'Prints', rule: 'print' }], 'enum plus a switch with three cases.')]),
  L('Boss: Enums', 'boss', [
   predict('What does this print?', 'enum C { case a, b }\nlet x = C.b\nswitch x {\ncase .a: print("A")\ncase .b: print("B")\n}', 'B', ['A', 'b', 'Error'], 'x is .b.'),
   predict('What does this print?', 'let n = 7\nswitch n {\ncase 1...5: print("low")\ndefault: print("high")\n}', 'high', ['low', '7', 'Error'], '7 is not in 1...5.'),
   choice('What does .a mean in case .a?', 'The enum case a', ['A property', 'A string', 'A function'], 'The type is known, so Swift lets you drop its name.')]),
 ]],
 ['Closures', 2, [
  L('Closures', 'lesson', [
   concept('Functions as values', 'A closure is a block of code you can store in a constant and call later.', 'let double = { (n: Int) -> Int in\n  return n * 2\n}\nprint(double(4))', 'swift'),
   predict('What does this print?', 'let add = { (a: Int, b: Int) -> Int in a + b }\nprint(add(2, 3))', '5', ['23', '6', 'Error'], 'The closure adds its two arguments.'),
   choice('A closure is...', 'A function without a name', ['A loop', 'A struct', 'A type'], 'You can store it and pass it around.')]),
  L('map and filter', 'lesson', [
   concept('Transform lists', 'map changes every item. filter keeps the items that pass a test. $0 is the current item.', 'let nums = [1, 2, 3, 4]\nlet big = nums.filter { $0 > 2 }\nlet sq = nums.map { $0 * $0 }\nprint(big, sq)', 'swift'),
   predict('What does this print?', 'print([1, 2, 3].map { $0 * 10 })', '[10, 20, 30]', ['[1, 2, 3]', '[10, 20]', 'Error'], 'Every item is multiplied by 10.'),
   predict('What does this print?', 'print([1, 2, 3, 4].filter { $0 % 2 == 0 })', '[2, 4]', ['[1, 3]', '[2, 4, 6]', 'Error'], 'Only the even numbers stay.')]),
  L('Closure bugs', 'bug', [
   concept('Small slips', 'Closures use braces and arrays have properties without brackets.'),
   bug('Tap the line with the bug.', ['let a = [1, 2, 3]', 'let b = a.map { $0 * 2 ', 'print(b)'], 1, 'The closing brace is missing.'),
   bug('Tap the line with the bug.', ['let n = [1, 2, 3]', 'let e = n.filter { $0 > 1 }', 'print(e.count())'], 2, 'count is a property. Write e.count.'),
   bug('Tap the line with the bug.', ['let a = [3, 1, 2]', 'let s = a.sort()', 'print(s)'], 1, 'Use sorted(), which gives back a new array.')]),
  L('Double it', 'project', [
   project('Use map to double every number in the array and print the result.', 'let nums = [1, 2, 3]\n', [
    { text: 'Uses map', rule: '\\.map\\s*[\\{\\(]' }, { text: 'Multiplies by 2', rule: '\\*\\s*2|2\\s*\\*' }, { text: 'Prints', rule: 'print' }], 'let doubled = nums.map { $0 * 2 }')]),
  L('Boss: Closures', 'boss', [
   predict('What does this print?', 'print([1, 2, 3].map { $0 + 1 })', '[2, 3, 4]', ['[1, 2, 3]', '[2, 3]', 'Error'], 'One is added to each item.'),
   predict('What does this print?', 'let f = { (a: Int, b: Int) in a + b }\nprint(f(2, 3))', '5', ['23', '6', 'Error'], 'The closure adds both numbers.'),
   choice('What is $0?', 'The first argument', ['Zero', 'The result', 'A constant named zero'], '$0 is the first value passed to the closure.')]),
 ]],
];
const EXTRA = extras({ choice, predict, bug });
const COURSES = { swift: ['Swift', UNITS], rust: ['Rust', rust({ choice, predict, fill, reorder, bug, write, project, concept })] };
for (const [slug, [topic, list]] of Object.entries(COURSES)) {
  const dir = `public/lessons/${slug}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const units = list.map(([title, theme, lessons], u) => ({ id: `${slug}-${u + 1}`, title, theme, nodes: lessons.map(([t, type, steps], i) => { const id = `${slug}-${u + 1}-${i + 1}`; writeFileSync(`${dir}/${id}.json`, JSON.stringify({ id, title: t, type, steps }, null, 2)); return { id, title: t, type }; }) }));
  // Every tap-sized step of the course in one file, for the swipe feed.
  const feed = list.flatMap(([unitTitle, theme, lessons], unit) => lessons.flatMap(([, , steps], i) => steps.map((step, k) => ({ id: `${slug}-${unit + 1}-${i + 1}-${k}`, unit, unitTitle, theme, step })).filter(c => ['concept', 'choice', 'predict', 'fill', 'bug'].includes(c.step.type))));
  EXTRA[slug].forEach(([unit, step], k) => feed.push({ id: `${slug}-${unit + 1}-x-${k}`, unit, unitTitle: list[unit][0], theme: list[unit][1], step }));
  writeFileSync(`${dir}/feed.json`, JSON.stringify(feed));
  writeFileSync(`${dir}/index.json`, JSON.stringify({ topic, units }, null, 2));
  console.log(topic, units.length, 'units,', units.reduce((a, u) => a + u.nodes.length, 0), 'lesson files');
}
