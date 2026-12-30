// Silly extra exercises that only show up in the swipe feed. [unit, step]
export function extras({ choice, predict, bug }) {
  const Q = 'What does this print?';
  return {
    swift: [
      [0, predict(Q, 'print("2 + 2 = 5")', '2 + 2 = 5', ['4', '5', 'A math teacher crying'], 'Text in quotes is printed as it is, even bad math.')],
      [0, predict(Q, '// print("secret snacks")\nprint("nothing to see")', 'nothing to see', ['secret snacks', 'Both lines', 'Error'], 'The first line is a comment. The snacks stay secret.')],
      [0, predict(Q, 'print("ha", "ha")', 'ha ha', ['haha', 'ha, ha', 'Error'], 'print puts a space between the values.')],
      [1, predict(Q, 'var coffee = 1\ncoffee += 2\nprint(coffee)', '3', ['1', '12', 'Too much'], 'One cup plus two cups makes three. Sleep is cancelled.')],
      [1, predict(Q, 'var bugs = 10\nbugs -= 1\nbugs += 3\nprint(bugs)', '12', ['9', '10', '0'], 'You fixed one bug and got three new ones.')],
      [1, bug('Who ate the snack? Tap the line.', ['let snacks = 3', 'snacks = 2', 'print(snacks)'], 1, 'snacks is a let. It can never change. Snacks are sacred.')],
      [1, predict(Q, 'let cats = 2\nlet paws = cats * 4\nprint(paws)', '8', ['6', '24', 'Meow'], 'Two cats, four paws each.')],
      [2, predict(Q, 'let name = "bug"\nprint("Not a \\(name), a feature")', 'Not a bug, a feature', ['Not a \\(name), a feature', 'Not a name, a feature', 'Error'], 'The value of name is placed inside the text.')],
      [2, predict(Q, 'let cat = "meow"\nprint(cat.count)', '4', ['1', 'meow', '9'], 'count is the number of characters. Not the number of lives.')],
      [2, predict(Q, 'let calm = "help"\nprint(calm.uppercased())', 'HELP', ['help', 'Help', 'Error'], 'uppercased() turns a quiet problem into a loud one.')],
      [2, predict(Q, 'print(String(repeating: "no", count: 3))', 'nonono', ['no3', 'no no no', 'Error'], 'The text is repeated three times with nothing between.')],
      [3, predict(Q, 'let testsPass = false\nprint(testsPass ? "ship it" : "ship it anyway")', 'ship it anyway', ['ship it', 'false', 'Nothing'], 'False picks the value after the colon. Brave.')],
      [3, predict(Q, 'let hour = 3\nif hour < 6 {\n    print("go to bed")\n} else {\n    print("keep coding")\n}', 'go to bed', ['keep coding', '3', 'Both'], '3 is less than 6. The code cares about you.')],
      [3, predict(Q, 'let tired = true\nlet deadline = true\nif tired && !deadline {\n    print("nap")\n} else {\n    print("panic")\n}', 'panic', ['nap', 'true', 'Nothing'], '!deadline is false, so there is no nap today.')],
      [4, predict(Q, 'var naps = 0\nfor _ in 1...3 {\n    naps += 1\n}\nprint(naps)', '3', ['1', '0', '13'], 'The loop runs three times. A successful day.')],
      [4, predict(Q, 'var socks = 6\nwhile socks > 1 {\n    socks -= 2\n}\nprint(socks)', '0', ['1', '2', '6'], '6, 4, 2, 0. The washing machine wins.')],
    ],
    rust: [
      [0, predict(Q, 'fn main() {\n    println!("2 + 2 = 5");\n}', '2 + 2 = 5', ['4', '5', 'The compiler faints'], 'Text in quotes is printed as it is, even bad math.')],
      [0, predict(Q, 'fn main() {\n    // println!("secret snacks");\n    println!("nothing to see");\n}', 'nothing to see', ['secret snacks', 'Both lines', 'Error'], 'The first line is a comment. The snacks stay secret.')],
      [0, predict(Q, 'fn main() {\n    println!("{} {}", "ha", "ha");\n}', 'ha ha', ['haha', '{} {}', 'Error'], 'Each {} takes the next value.')],
      [1, predict(Q, 'fn main() {\n    let mut coffee = 1;\n    coffee += 2;\n    println!("{coffee}");\n}', '3', ['1', '12', 'Too much'], 'One cup plus two cups makes three. Sleep is cancelled.')],
      [1, predict(Q, 'fn main() {\n    let mut bugs = 10;\n    bugs -= 1;\n    bugs += 3;\n    println!("{bugs}");\n}', '12', ['9', '10', '0'], 'You fixed one bug and got three new ones.')],
      [1, bug('Who ate the snack? Tap the line.', ['fn main() {', '    let snacks = 3;', '    snacks = 2;', '    println!("{snacks}");', '}'], 2, 'snacks has no mut, so it can never change. Snacks are sacred.')],
      [1, predict(Q, 'fn main() {\n    let cats = 2;\n    let paws = cats * 4;\n    println!("{paws}");\n}', '8', ['6', '24', 'Meow'], 'Two cats, four paws each.')],
      [1, predict(Q, 'fn main() {\n    let cat = "meow";\n    println!("{}", cat.len());\n}', '4', ['1', 'meow', '9'], 'len counts the bytes. Not the number of lives.')],
      [1, predict(Q, 'fn main() {\n    println!("{}", "no".repeat(3));\n}', 'nonono', ['no3', 'no no no', 'Error'], 'The text is repeated three times with nothing between.')],
      [2, predict(Q, 'fn main() {\n    let hour = 3;\n    if hour < 6 {\n        println!("go to bed");\n    } else {\n        println!("keep coding");\n    }\n}', 'go to bed', ['keep coding', '3', 'Both'], '3 is less than 6. The code cares about you.')],
      [2, predict(Q, 'fn main() {\n    let tests_pass = false;\n    let plan = if tests_pass { "ship it" } else { "ship it anyway" };\n    println!("{plan}");\n}', 'ship it anyway', ['ship it', 'false', 'Nothing'], 'if gives back a value. False picks the second one. Brave.')],
      [2, predict(Q, 'fn main() {\n    let mut naps = 0;\n    for _ in 0..3 {\n        naps += 1;\n    }\n    println!("{naps}");\n}', '3', ['2', '0', '4'], '0..3 runs three times. A successful day.')],
      [2, choice('Your loop never stops. Which keyword saves you?', 'break', ['stop', 'please', 'exit_now'], 'break leaves the loop. Asking nicely does not work.')],
    ],
  };
}
