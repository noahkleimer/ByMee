// Rust course: [unit title, theme, levels]. Built by content/build-lessons.mjs.
export default function rust({ choice, predict, fill, reorder, bug, write, project, concept }) {
  const L = (title, type, steps) => [title, type, steps];
  const c = (t, b, code) => concept(t, b, code, code ? 'rust' : undefined);
  return [
 ['Hello, Rust', 2, [
  L('Your first println!', 'lesson', [
   c('println! shows text', 'Every Rust program starts in main. println! writes a line. The ! means it is a macro.', 'fn main() {\n    println!("Hello, world");\n}'),
   choice('Which line prints Hi?', 'println!("Hi");', ['print("Hi")', 'console.log("Hi");', 'println("Hi");'], 'println! needs the exclamation mark.'),
   fill('Make it print Hello.', 'println!(', ');', ['"Hello"', 'Hello', "'Hello'"], '"Hello"', 'Text goes in double quotes.'),
   predict('What does this print?', 'println!("{}", 2 + 3);', '5', ['23', '2 + 3', '{}'], 'The {} is replaced by the value 5.'),
   write('Print your name.', 'fn main() {\n    \n}', ['println!\\s*\\(\\s*"[^"]+"\\s*\\)'], 'println!("your name");')]),
  L('Placeholders', 'lesson', [
   c('Fill the braces', 'Each {} takes the next value after the text.', 'let n = 3;\nprintln!("I have {} cats", n);'),
   predict('What does this print?', 'let a = 4;\nprintln!("a is {}", a);', 'a is 4', ['a is {}', 'a is a', 'Error'], '{} becomes the value of a.'),
   predict('What does this print?', 'println!("{}-{}", 1, 2);', '1-2', ['-1', '12', '{}-{}'], 'Each {} takes one value, in order.')]),
  L('Spot the typo', 'bug', [
   c('The compiler helps you', 'Rust checks everything before it runs and points at the broken line.'),
   bug('Tap the broken line.', ['fn main() {', '    println("Hi");', '}'], 1, 'println is a macro, so it needs a !.'),
   bug('Tap the broken line.', ['println!("One");', 'println!("Two")', 'println!("Three");'], 1, 'The semicolon is missing.'),
   bug('Tap the broken line.', ['func main() {', '    println!("Go");', '}'], 0, 'Functions start with fn.')]),
  L('Three lines', 'project', [
   project('Write a program that prints three lines.', 'fn main() {\n    \n}', [
    { text: 'Has a main function', rule: 'fn\\s+main\\s*\\(\\s*\\)' }, { text: 'Uses println! three times', rule: '(println![\\s\\S]*){3}' }], 'Three println! lines inside main.')]),
  L('Boss: Hello Rust', 'boss', [
   choice('Where does a Rust program start?', 'In main', ['In the first line', 'In println', 'In start'], 'main is the entry point.'),
   predict('What does this print?', 'println!("{}", 10 - 4);', '6', ['10 - 4', '14', '104'], '10 minus 4 is 6.'),
   choice('What does the ! in println! mean?', 'It is a macro', ['It is loud', 'It can fail', 'It is private'], 'Macros are called with a !.'),
   reorder('Order the program.', ['fn main() {', '    println!("Hi");', '}'], 'Signature, body, closing brace.')]),
 ]],
 ['Variables', 4, [
  L('let and mut', 'lesson', [
   c('Fixed unless you say mut', 'let makes a value that cannot change. let mut makes one that can.', 'let name = "Ada";\nlet mut score = 0;\nscore += 1;'),
   choice('Which one can change?', 'let mut x = 1;', ['let x = 1;', 'const X: i32 = 1;', 'let x: i32 = 1;'], 'Only mut bindings can change.'),
   predict('What does this print?', 'let mut x = 4;\nx += 1;\nprintln!("{}", x);', '5', ['4', '41', 'Error'], 'x was mutable, so adding 1 works.')]),
  L('Types', 'lesson', [
   c('Every value has a type', 'i32 is a whole number, f64 has a decimal point, bool is true or false, &str is text.', 'let age: i32 = 12;\nlet price: f64 = 2.5;\nlet ok: bool = true;'),
   choice('What type is 3.14?', 'f64', ['i32', 'bool', '&str'], 'It has a decimal point.'),
   choice('What type is "42"?', '&str', ['i32', 'f64', 'bool'], 'Quotes make it text.'),
   fill('Complete the type.', 'let done:', ' = false;', [' bool', ' i32', ' f64'], ' bool', 'true and false are bool.')]),
  L('Fix the values', 'bug', [
   c('Immutability first', 'Changing a value you did not mark mut is a compile error.'),
   bug('Tap the line that will not compile.', ['let x = 1;', 'x = 2;', 'println!("{}", x);'], 1, 'x is not mut.'),
   bug('Tap the line that will not compile.', ['let mut n: i32 = 5;', 'n = "six";', 'println!("{}", n);'], 1, 'n is an i32, not text.'),
   bug('Tap the line that will not compile.', ['let a: i32 = 2;', 'let b: f64 = 1.5;', 'let c = a + b;'], 2, 'You cannot add i32 and f64 directly.')]),
  L('Score keeper', 'project', [
   project('Make a mutable score, add 10 to it and print it.', 'fn main() {\n    \n}', [
    { text: 'A mutable variable', rule: 'let\\s+mut\\s+\\w+' }, { text: 'Adds to it', rule: '\\+=|=\\s*\\w+\\s*\\+' }, { text: 'Prints it', rule: 'println!' }], 'let mut score = 0; score += 10; println!("{}", score);')]),
  L('Boss: Variables', 'boss', [
   predict('What does this print?', 'let x = 5;\nlet x = x * 2;\nprintln!("{}", x);', '10', ['5', 'Error', '25'], 'A second let shadows the first x.'),
   choice('Which keyword allows change?', 'mut', ['var', 'change', 'dyn'], 'let mut.'),
   choice('What type is true?', 'bool', ['i32', '&str', 'f64'], 'true is a bool.'),
   reorder('Order the lines so it prints 3.', ['let mut c = 1;', 'c += 2;', 'println!("{}", c);'], 'Declare, change, print.')]),
 ]],
 ['Control flow', 0, [
  L('if and else', 'lesson', [
   c('Choose a path', 'No brackets are needed around the condition, but braces are.', 'let age = 15;\nif age >= 13 {\n    println!("Teen");\n} else {\n    println!("Kid");\n}'),
   predict('What does this print?', 'let x = 4;\nif x > 5 {\n    println!("big");\n} else {\n    println!("small");\n}', 'small', ['big', 'Nothing', 'Error'], '4 is not greater than 5.'),
   predict('What does this print?', 'let n = 3;\nlet w = if n % 2 == 0 { "even" } else { "odd" };\nprintln!("{}", w);', 'odd', ['even', '3', 'Error'], 'if can produce a value.')]),
  L('Loops', 'lesson', [
   c('Repeat things', 'for walks over a range. 1..4 stops before 4, 1..=4 includes it.', 'for i in 1..=3 {\n    println!("{}", i);\n}'),
   predict('What is printed last?', 'for i in 1..4 {\n    println!("{}", i);\n}', '3', ['4', '1', '0'], '1..4 stops before 4.'),
   choice('Which loop runs until break?', 'loop', ['for', 'if', 'match'], 'loop repeats until you break.')]),
  L('Loop bugs', 'bug', [
   c('Endless loops', 'A while loop needs something that changes its condition.'),
   bug('Tap the broken line.', ['let n = 3;', 'if n = 3 {', '    println!("three");', '}'], 1, 'Comparing needs ==.'),
   bug('Tap the line that causes an endless loop.', ['let mut k = 0;', 'while k < 3 {', '    println!("{}", k);', '}'], 3, 'k never grows. Add k += 1 before the brace.'),
   bug('Tap the broken line.', ['for i on 1..3 {', '    println!("{}", i);', '}'], 0, 'It is for i in.')]),
  L('Countdown', 'project', [
   project('Count down from 3 with a while loop, then print "Go".', 'fn main() {\n    let mut n = 3;\n    \n}', [
    { text: 'Uses while', rule: 'while\\s+' }, { text: 'Counts down', rule: '-=\\s*1|=\\s*n\\s*-\\s*1' }, { text: 'Prints Go', rule: 'println!\\s*\\(\\s*"Go' }], 'while n > 0 { println!("{}", n); n -= 1; }')]),
  L('Boss: Control flow', 'boss', [
   predict('What does this print?', 'let mut s = 0;\nfor i in 1..=3 {\n    s += i;\n}\nprintln!("{}", s);', '6', ['3', '123', '0'], '1 + 2 + 3.'),
   predict('What does this print?', 'println!("{}", 3 > 2 || false);', 'true', ['false', '3', 'Error'], 'One side is true.'),
   choice('What does != mean?', 'Not equal', ['Equal', 'Assign', 'Greater'], '!= checks they differ.')]),
 ]],
 ['Ownership', 5, [
  L('Who owns it', 'lesson', [
   c('One owner at a time', 'A String has one owner. Assigning it to another name moves it, and the old name stops working.', 'let a = String::from("hi");\nlet b = a;\n// a can no longer be used'),
   choice('After let b = a; (a is a String), which works?', 'println!("{}", b);', ['println!("{}", a);', 'a.push(\'x\');', 'let c = a;'], 'The String moved to b.'),
   choice('How do you keep both usable?', 'let b = a.clone();', ['let b = a;', 'let b = move a;', 'let a = b;'], 'clone makes a second copy.')]),
  L('Borrowing', 'lesson', [
   c('Lend with &', 'A reference lets a function read a value without taking it.', 'fn len(s: &String) -> usize {\n    s.len()\n}\nlet name = String::from("Bo");\nprintln!("{} {}", len(&name), name);'),
   predict('What does this print?', 'fn len(s: &String) -> usize {\n    s.len()\n}\nlet n = String::from("Bo");\nprintln!("{} {}", len(&n), n);', '2 Bo', ['Bo 2', '2', 'Error'], 'n was only borrowed.'),
   fill('Borrow name instead of moving it.', 'greet(', 'name);', ['&', '*', '!'], '&', '& makes a reference.')]),
  L('Borrow bugs', 'bug', [
   c('The borrow checker', 'It stops you using a value that has moved or changing one that is only lent.'),
   bug('Tap the line that will not compile.', ['let a = String::from("x");', 'let b = a;', 'println!("{}", a);'], 2, 'a moved into b.'),
   bug('Tap the line that will not compile.', ['let s = String::from("hi");', 'let r = &s;', "r.push('!');"], 2, 'r is a shared reference and cannot change s.'),
   bug('Tap the line that will not compile.', ['let mut v = vec![1];', 'let first = &v[0];', 'v.push(2);', 'println!("{}", first);'], 2, 'v is still borrowed by first.')]),
  L('Borrow a word', 'project', [
   project('Write a function that takes &str and prints it, then call it.', 'fn show() {\n}\n\nfn main() {\n    \n}', [
    { text: 'Takes a reference', rule: 'fn\\s+\\w+\\s*\\(\\s*\\w+\\s*:\\s*&' }, { text: 'Prints inside', rule: 'println!' }, { text: 'Calls it from main', rule: 'main[\\s\\S]*\\w+\\s*\\(\\s*[&"]' }], 'fn show(w: &str) { println!("{}", w); } and show("hi");')]),
  L('Boss: Ownership', 'boss', [
   predict('What does this print?', 'let a = 5;\nlet b = a;\nprintln!("{} {}", a, b);', '5 5', ['5', 'Error', '0 5'], 'Numbers are copied, not moved.'),
   choice('What does &mut give you?', 'A reference you can change through', ['A copy', 'A new owner', 'A constant'], 'It is a mutable borrow.'),
   choice('When is a value dropped?', 'When its owner goes out of scope', ['After every line', 'Never', 'When you print it'], 'Rust frees it automatically.')]),
 ]],
 ['Structs & enums', 1, [
  L('Structs', 'lesson', [
   c('Your own type', 'A struct groups named fields.', 'struct Dog {\n    name: String,\n    age: u32,\n}\nlet d = Dog { name: String::from("Rex"), age: 3 };\nprintln!("{}", d.name);'),
   choice('How do you read the field age of d?', 'd.age', ['d[age]', 'd->age', 'age(d)'], 'Use a dot.'),
   predict('What does this print?', 'struct P { x: i32 }\nlet p = P { x: 7 };\nprintln!("{}", p.x);', '7', ['x', 'P', 'Error'], 'p.x is 7.')]),
  L('match', 'lesson', [
   c('Cover every case', 'match compares a value against patterns. _ catches everything else.', 'let n = 2;\nmatch n {\n    1 => println!("one"),\n    2 => println!("two"),\n    _ => println!("many"),\n}'),
   predict('What does this print?', 'let n = 9;\nmatch n {\n    1 => println!("one"),\n    _ => println!("other"),\n}', 'other', ['one', '9', 'Error'], '_ matches the rest.'),
   choice('What must a match do?', 'Cover every possible value', ['Have two arms', 'Return text', 'End with break'], 'match is exhaustive.')]),
  L('Type bugs', 'bug', [
   c('Fields and arms', 'Every field must be set and every case covered.'),
   bug('Tap the line with the bug.', ['struct D { n: u32 }', 'let d = D { };', 'println!("{}", d.n);'], 1, 'The field n is not set.'),
   bug('Tap the line with the bug.', ['match x {', '    1 -> println!("a"),', '    _ => println!("b"),', '}'], 1, 'match arms use =>.'),
   bug('Tap the line with the bug.', ['enum Dir { Up, Down }', 'let d = Dir::Left;'], 1, 'Left is not a variant of Dir.')]),
  L('Traffic light', 'project', [
   project('Make an enum Light with Red, Yellow and Green, then match on a value and print a message.', 'fn main() {\n    \n}', [
    { text: 'Declares enum Light', rule: 'enum\\s+Light' }, { text: 'Has all three variants', rule: 'Red[\\s\\S]*Yellow[\\s\\S]*Green' }, { text: 'Uses match', rule: 'match\\s+' }, { text: 'Prints', rule: 'println!' }], 'enum plus a match with three arms.')]),
  L('Boss: Types', 'boss', [
   predict('What does this print?', 'enum C { A, B }\nlet x = C::B;\nmatch x {\n    C::A => println!("A"),\n    C::B => println!("B"),\n}', 'B', ['A', 'C::B', 'Error'], 'x is C::B.'),
   choice('Which adds methods to a struct?', 'impl', ['class', 'extend', 'def'], 'impl blocks hold methods.'),
   choice('What does Option hold?', 'Some value or None', ['Always a value', 'Two values', 'Only errors'], 'Rust has no null.')]),
 ]],
 ['Collections & errors', 3, [
  L('Vectors', 'lesson', [
   c('Growable lists', 'A Vec holds many values of one type. Indexing starts at 0.', 'let mut v = vec![5, 7];\nv.push(9);\nprintln!("{}", v[0]);'),
   predict('What does this print?', 'let v = vec![5, 7, 9];\nprintln!("{}", v[1]);', '7', ['5', '9', '1'], 'Index 1 is the second item.'),
   fill('Add 4 to the vector.', 'v.', '(4);', ['push', 'append', 'add'], 'push', 'Vec uses push.')]),
  L('Option and Result', 'lesson', [
   c('No null, no surprise', 'Option is Some or None. Result is Ok or Err. You have to handle both.', 'let n: Option<i32> = Some(3);\nmatch n {\n    Some(x) => println!("{}", x),\n    None => println!("nothing"),\n}'),
   predict('What does this print?', 'let a: Option<i32> = None;\nprintln!("{}", a.unwrap_or(5));', '5', ['None', '0', 'Error'], 'unwrap_or gives the default.'),
   choice('Which means success?', 'Ok', ['Err', 'None', 'Fail'], 'Result is Ok or Err.')]),
  L('Vector bugs', 'bug', [
   c('Out of bounds', 'Reading past the end stops the program.'),
   bug('Tap the line with the bug.', ['let v = vec![1, 2];', 'v.push(3);', 'println!("{}", v[0]);'], 1, 'v is not mut.'),
   bug('Tap the line that will crash.', ['let v = vec![1, 2, 3];', 'println!("{}", v[3]);', 'println!("{}", v[0]);'], 1, 'The last index is 2.'),
   bug('Tap the line that will not compile.', ['let a: Option<i32> = Some(1);', 'let b = a + 1;'], 1, 'Unwrap the Option before adding.')]),
  L('Sum it up', 'project', [
   project('Add up all numbers in a vector with a for loop and print the total.', 'fn main() {\n    let v = vec![1, 2, 3];\n    \n}', [
    { text: 'A mutable total', rule: 'let\\s+mut\\s+\\w+' }, { text: 'Loops over v', rule: 'for\\s+\\w+\\s+in\\s+&?v' }, { text: 'Prints the total', rule: 'println!' }], 'let mut t = 0; for x in &v { t += x; }')]),
  L('Boss: Final', 'boss', [
   predict('What does this print?', 'let v = vec![2, 4, 6];\nlet mut t = 0;\nfor x in &v {\n    t += x;\n}\nprintln!("{}", t);', '12', ['6', '246', '3'], '2 + 4 + 6.'),
   predict('What does this print?', 'let v = vec![1, 2, 3];\nprintln!("{}", v.len());', '3', ['2', '6', 'Error'], 'len counts the items.'),
   choice('What does the ? operator do?', 'Returns early on an error', ['Asks the user', 'Ignores errors', 'Makes a value optional'], '? passes the error up.')]),
 ]],
  ];
}
