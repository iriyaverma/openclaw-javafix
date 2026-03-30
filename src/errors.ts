import { JavaError, ErrorCategory } from "./types.js";

export const JAVA_ERRORS: JavaError[] = [
  // ── Compiler Errors ───────────────────────────────────────────────────

  {
    code: "E-cannot-find-symbol",
    title: "Cannot Find Symbol",
    category: "type",
    pattern: /cannot find symbol/i,
    explanation:
      "The compiler cannot locate a variable, method, or class you referenced. This usually means a typo, missing import, or the symbol is out of scope.",
    fixes: [
      "Check for typos in the variable, method, or class name.",
      "Add the missing import statement.",
      "Ensure the symbol is declared in the current scope.",
      "Verify the correct package is on the classpath.",
    ],
    example: {
      bad: 'System.out.println(mesage);  // typo: "mesage"',
      good: 'System.out.println(message); // corrected to "message"',
    },
    docUrl:
      "https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html",
    difficulty: "easy",
  },
  {
    code: "E-incompatible-types",
    title: "Incompatible Types",
    category: "type",
    pattern: /incompatible types/i,
    explanation:
      "You are trying to assign or pass a value of one type where a different, incompatible type is expected.",
    fixes: [
      "Cast the value to the expected type if safe.",
      "Change the variable declaration to match the actual type.",
      "Use a conversion method (e.g., Integer.parseInt()).",
    ],
    example: {
      bad: 'int x = "hello";',
      good: 'String x = "hello";',
    },
    docUrl:
      "https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html",
    difficulty: "medium",
  },
  {
    code: "E-method-does-not-override",
    title: "Method Does Not Override",
    category: "access",
    pattern: /method does not override or implement a method from a supertype/i,
    explanation:
      "A method annotated with @Override does not actually override any method in a superclass or interface.",
    fixes: [
      "Check the method signature matches the parent exactly (name, parameters, return type).",
      "Ensure the superclass/interface declares the method you intend to override.",
      "Remove @Override if the method is not meant to override.",
    ],
    example: {
      bad: "@Override\npublic void tostring() { }  // wrong case",
      good: "@Override\npublic String toString() { return \"\"; }",
    },
    docUrl:
      "https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.8.1",
    difficulty: "medium",
  },
  {
    code: "E-unreported-exception",
    title: "Unreported Exception",
    category: "type",
    pattern: /unreported exception/i,
    explanation:
      "A checked exception is thrown but neither caught nor declared in the method's throws clause.",
    fixes: [
      "Add a try-catch block around the code that throws the exception.",
      "Add a throws declaration to the method signature.",
    ],
    example: {
      bad: "public void read() {\n  new FileReader(\"f.txt\");\n}",
      good: "public void read() throws FileNotFoundException {\n  new FileReader(\"f.txt\");\n}",
    },
    docUrl:
      "https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html",
    difficulty: "medium",
  },
  {
    code: "E-variable-not-initialized",
    title: "Variable Might Not Have Been Initialized",
    category: "type",
    pattern: /variable .* might not have been initialized/i,
    explanation:
      "A local variable is used before it has been definitely assigned a value in all code paths.",
    fixes: [
      "Initialize the variable at declaration.",
      "Ensure every code branch assigns the variable before use.",
    ],
    example: {
      bad: "int x;\nif (cond) { x = 1; }\nSystem.out.println(x);",
      good: "int x = 0;\nif (cond) { x = 1; }\nSystem.out.println(x);",
    },
    docUrl:
      "https://docs.oracle.com/javase/specs/jls/se21/html/jls-16.html",
    difficulty: "easy",
  },
  {
    code: "E-non-static-from-static",
    title: "Non-Static Referenced from Static Context",
    category: "access",
    pattern: /non-static (method|variable) .* cannot be referenced from a static context/i,
    explanation:
      "You are trying to use an instance member (field or method) from a static method like main() without creating an object.",
    fixes: [
      "Create an instance of the class and call the method on it.",
      "Make the method or field static.",
    ],
    example: {
      bad: "public static void main(String[] args) {\n  doWork(); // doWork is non-static\n}",
      good: "public static void main(String[] args) {\n  new MyClass().doWork();\n}",
    },
    docUrl:
      "https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.3.2",
    difficulty: "easy",
  },
  {
    code: "E-missing-return",
    title: "Missing Return Statement",
    category: "syntax",
    pattern: /missing return statement/i,
    explanation:
      "A method with a non-void return type does not return a value on every possible code path.",
    fixes: [
      "Add a return statement at the end of the method.",
      "Ensure every branch (if/else, switch) returns a value.",
    ],
    example: {
      bad: "public int getValue() {\n  if (cond) { return 1; }\n  // missing return\n}",
      good: "public int getValue() {\n  if (cond) { return 1; }\n  return 0;\n}",
    },
    docUrl:
      "https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html#jls-14.17",
    difficulty: "easy",
  },
  {
    code: "E-package-does-not-exist",
    title: "Package Does Not Exist",
    category: "import",
    pattern: /package .* does not exist/i,
    explanation:
      "The compiler cannot find the package you imported. The library may be missing from the classpath.",
    fixes: [
      "Add the required library/dependency to your build tool (Maven/Gradle).",
      "Verify the import statement is correct.",
      "Check your classpath configuration.",
    ],
    example: {
      bad: "import com.google.gson.Gson; // gson not in classpath",
      good: "// Add to pom.xml: <dependency>com.google.code.gson:gson:2.10</dependency>\nimport com.google.gson.Gson;",
    },
    docUrl:
      "https://docs.oracle.com/javase/specs/jls/se21/html/jls-7.html",
    difficulty: "medium",
  },
  {
    code: "E-abstract-cannot-instantiate",
    title: "Abstract Class Cannot Be Instantiated",
    category: "type",
    pattern: /is abstract; cannot be instantiated/i,
    explanation:
      "You are trying to create an instance of an abstract class directly with new, which is not allowed.",
    fixes: [
      "Create a concrete subclass that implements all abstract methods.",
      "Use an anonymous class that provides the missing implementations.",
    ],
    example: {
      bad: "Animal a = new Animal(); // Animal is abstract",
      good: "Animal a = new Dog(); // Dog extends Animal",
    },
    docUrl:
      "https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.1.1.1",
    difficulty: "medium",
  },
  {
    code: "E-illegal-start-of-expression",
    title: "Illegal Start of Expression",
    category: "syntax",
    pattern: /illegal start of expression/i,
    explanation:
      "The compiler encountered a token where it does not expect one. Often caused by mismatched braces, extra semicolons, or access modifiers in the wrong place.",
    fixes: [
      "Check for mismatched or extra braces { }.",
      "Remove access modifiers (public, private) from local variables.",
      "Ensure method declarations are inside a class body.",
    ],
    example: {
      bad: "public void foo() {\n  public int x = 5; // can't use public on local var\n}",
      good: "public void foo() {\n  int x = 5;\n}",
    },
    docUrl:
      "https://docs.oracle.com/javase/specs/jls/se21/html/jls-14.html",
    difficulty: "easy",
  },
  {
    code: "E-reached-end-of-file",
    title: "Reached End of File While Parsing",
    category: "syntax",
    pattern: /reached end of file while parsing/i,
    explanation:
      "The source file ended before the compiler found all expected closing braces or tokens. You likely have a missing }.",
    fixes: [
      "Count opening and closing braces to find the mismatch.",
      "Use an IDE's brace matching feature.",
      "Check for unclosed string literals or comments that swallow code.",
    ],
    example: {
      bad: "public class Main {\n  public void foo() {\n    // missing closing braces",
      good: "public class Main {\n  public void foo() {\n  }\n}",
    },
    docUrl:
      "https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html",
    difficulty: "easy",
  },
  {
    code: "E-unclosed-string-literal",
    title: "Unclosed String Literal",
    category: "syntax",
    pattern: /unclosed string literal/i,
    explanation:
      "A string literal is missing its closing double-quote on the same line.",
    fixes: [
      "Add the closing double-quote.",
      "If the string spans multiple lines, use a text block (Java 15+) or concatenation.",
      "Escape any embedded quotes with backslash.",
    ],
    example: {
      bad: 'String s = "hello;',
      good: 'String s = "hello";',
    },
    docUrl:
      "https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.5",
    difficulty: "easy",
  },
  {
    code: "E-bad-operand-types",
    title: "Bad Operand Types",
    category: "type",
    pattern: /bad operand type/i,
    explanation:
      "An operator is applied to types that do not support it (e.g., comparing objects with > instead of compareTo).",
    fixes: [
      "Use the correct comparison method for the types involved.",
      "Cast operands to compatible types.",
      "Use .equals() for object equality instead of ==.",
    ],
    example: {
      bad: 'if ("a" > "b") { }',
      good: 'if ("a".compareTo("b") > 0) { }',
    },
    docUrl:
      "https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html",
    difficulty: "medium",
  },
  {
    code: "E-void-not-allowed",
    title: "'void' Type Not Allowed Here",
    category: "type",
    pattern: /'void' type not allowed here/i,
    explanation:
      "You are using the return value of a void method where a value is expected.",
    fixes: [
      "Change the method to return a value instead of void.",
      "Do not use the result of a void method in an expression.",
    ],
    example: {
      bad: "String result = list.add(item); // add returns void (actually boolean, but for illustration)",
      good: "list.add(item);\nString result = list.get(0);",
    },
    docUrl:
      "https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.1",
    difficulty: "easy",
  },

  // ── Runtime Exceptions ────────────────────────────────────────────────

  {
    code: "RT-NullPointerException",
    title: "NullPointerException",
    category: "null",
    pattern: /java\.lang\.NullPointerException|NullPointerException/,
    explanation:
      "You tried to use a reference that is null — calling a method, accessing a field, or indexing an array on null.",
    fixes: [
      "Check for null before using the reference.",
      "Use Optional<T> to represent values that may be absent.",
      "Initialize objects before use.",
      "Read the stack trace to find the exact line where null was dereferenced.",
    ],
    example: {
      bad: "String s = null;\nint len = s.length();",
      good: 'String s = null;\nint len = (s != null) ? s.length() : 0;',
    },
    docUrl:
      "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/NullPointerException.html",
    difficulty: "easy",
  },
  {
    code: "RT-ArrayIndexOutOfBoundsException",
    title: "ArrayIndexOutOfBoundsException",
    category: "collection",
    pattern: /java\.lang\.ArrayIndexOutOfBoundsException|ArrayIndexOutOfBoundsException/,
    explanation:
      "An array was accessed with an index that is negative or greater than or equal to the array length.",
    fixes: [
      "Verify the index is within 0..array.length-1.",
      "Check loop boundaries (use < array.length, not <=).",
      "Print or log the index and array length for debugging.",
    ],
    example: {
      bad: "int[] arr = {1, 2, 3};\nint val = arr[3]; // index 3 out of bounds",
      good: "int[] arr = {1, 2, 3};\nint val = arr[2]; // last valid index",
    },
    docUrl:
      "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ArrayIndexOutOfBoundsException.html",
    difficulty: "easy",
  },
  {
    code: "RT-ClassCastException",
    title: "ClassCastException",
    category: "cast",
    pattern: /java\.lang\.ClassCastException|ClassCastException/,
    explanation:
      "An object was cast to a type that it is not an instance of at runtime.",
    fixes: [
      "Use instanceof to check the type before casting.",
      "Review the object's actual type in the debugger.",
      "Use generics to avoid raw casts.",
    ],
    example: {
      bad: "Object obj = \"hello\";\nInteger num = (Integer) obj;",
      good: "Object obj = \"hello\";\nif (obj instanceof Integer num) {\n  // safe to use num\n}",
    },
    docUrl:
      "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ClassCastException.html",
    difficulty: "medium",
  },
  {
    code: "RT-StackOverflowError",
    title: "StackOverflowError",
    category: "misc",
    pattern: /java\.lang\.StackOverflowError|StackOverflowError/,
    explanation:
      "The call stack exceeded its limit, usually because of infinite or excessively deep recursion.",
    fixes: [
      "Add or fix the base case in your recursive method.",
      "Convert recursion to an iterative approach.",
      "Increase stack size with -Xss if the recursion depth is legitimately large.",
    ],
    example: {
      bad: "void recurse() { recurse(); } // no base case",
      good: "void recurse(int n) {\n  if (n <= 0) return;\n  recurse(n - 1);\n}",
    },
    docUrl:
      "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StackOverflowError.html",
    difficulty: "medium",
  },
  {
    code: "RT-ConcurrentModificationException",
    title: "ConcurrentModificationException",
    category: "collection",
    pattern: /java\.util\.ConcurrentModificationException|ConcurrentModificationException/,
    explanation:
      "A collection was modified while being iterated over using a for-each loop or iterator.",
    fixes: [
      "Use Iterator.remove() instead of Collection.remove() during iteration.",
      "Collect items to remove in a separate list, then removeAll after the loop.",
      "Use a ConcurrentHashMap or CopyOnWriteArrayList for concurrent access.",
    ],
    example: {
      bad: "for (String s : list) {\n  if (s.isEmpty()) list.remove(s);\n}",
      good: "list.removeIf(String::isEmpty);",
    },
    docUrl:
      "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ConcurrentModificationException.html",
    difficulty: "medium",
  },
  {
    code: "RT-NumberFormatException",
    title: "NumberFormatException",
    category: "type",
    pattern: /java\.lang\.NumberFormatException|NumberFormatException/,
    explanation:
      "A string that does not contain a parseable number was passed to a numeric parsing method.",
    fixes: [
      "Validate or trim the input string before parsing.",
      "Use try-catch around parsing calls.",
      "Check for empty strings, whitespace, or non-numeric characters.",
    ],
    example: {
      bad: 'int n = Integer.parseInt("abc");',
      good: 'try {\n  int n = Integer.parseInt(input.trim());\n} catch (NumberFormatException e) {\n  // handle bad input\n}',
    },
    docUrl:
      "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/NumberFormatException.html",
    difficulty: "easy",
  },
  {
    code: "RT-IllegalArgumentException",
    title: "IllegalArgumentException",
    category: "misc",
    pattern: /java\.lang\.IllegalArgumentException|IllegalArgumentException/,
    explanation:
      "A method received an argument that is not valid for its contract.",
    fixes: [
      "Read the exception message to understand which argument is invalid.",
      "Validate inputs before calling the method.",
      "Check the method's Javadoc for parameter constraints.",
    ],
    example: {
      bad: "Thread.sleep(-1); // negative duration",
      good: "if (millis >= 0) Thread.sleep(millis);",
    },
    docUrl:
      "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IllegalArgumentException.html",
    difficulty: "easy",
  },
  {
    code: "RT-UnsupportedOperationException",
    title: "UnsupportedOperationException",
    category: "collection",
    pattern: /java\.lang\.UnsupportedOperationException|UnsupportedOperationException/,
    explanation:
      "An operation was called on an object that does not support it, commonly when modifying an unmodifiable collection.",
    fixes: [
      "Use a mutable collection (e.g., new ArrayList<>(Arrays.asList(...))) instead of Arrays.asList() or List.of().",
      "Check whether the collection is unmodifiable before mutating.",
    ],
    example: {
      bad: 'List<String> list = List.of("a");\nlist.add("b");',
      good: 'List<String> list = new ArrayList<>(List.of("a"));\nlist.add("b");',
    },
    docUrl:
      "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/UnsupportedOperationException.html",
    difficulty: "easy",
  },
  {
    code: "RT-OutOfMemoryError",
    title: "OutOfMemoryError",
    category: "misc",
    pattern: /java\.lang\.OutOfMemoryError|OutOfMemoryError/,
    explanation:
      "The JVM ran out of heap memory. This can be caused by memory leaks, very large data structures, or insufficient heap allocation.",
    fixes: [
      "Increase heap size with -Xmx (e.g., -Xmx2g).",
      "Profile memory usage with VisualVM or Eclipse MAT to find leaks.",
      "Use streaming/pagination instead of loading everything into memory.",
      "Close resources (streams, connections) properly.",
    ],
    example: {
      bad: "List<byte[]> leak = new ArrayList<>();\nwhile (true) { leak.add(new byte[1_000_000]); }",
      good: "// Process data in chunks instead of storing everything\ntry (BufferedReader br = new BufferedReader(new FileReader(file))) {\n  String line;\n  while ((line = br.readLine()) != null) { process(line); }\n}",
    },
    docUrl:
      "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/OutOfMemoryError.html",
    difficulty: "hard",
  },
  {
    code: "RT-ClassNotFoundException",
    title: "ClassNotFoundException",
    category: "import",
    pattern: /java\.lang\.ClassNotFoundException|ClassNotFoundException/,
    explanation:
      "The JVM could not find a class at runtime, typically when using Class.forName(), ClassLoader, or deserialization.",
    fixes: [
      "Verify the fully-qualified class name is correct.",
      "Ensure the JAR containing the class is on the classpath.",
      "Check for typos in the class name string.",
    ],
    example: {
      bad: 'Class<?> c = Class.forName("com.example.NonExistent");',
      good: 'Class<?> c = Class.forName("com.example.MyClass"); // ensure JAR is on classpath',
    },
    docUrl:
      "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ClassNotFoundException.html",
    difficulty: "medium",
  },
  {
    code: "RT-NoSuchMethodError",
    title: "NoSuchMethodError",
    category: "access",
    pattern: /java\.lang\.NoSuchMethodError|NoSuchMethodError/,
    explanation:
      "The JVM tried to call a method that existed at compile time but is missing at runtime. Usually a version mismatch between compiled code and the runtime library.",
    fixes: [
      "Recompile all code against the same library version.",
      "Clean and rebuild the project.",
      "Check for conflicting JAR versions on the classpath.",
    ],
    example: {
      bad: "// Compiled against library v2 but running with library v1 that lacks the method",
      good: "// Ensure the same library version is used at compile time and runtime",
    },
    docUrl:
      "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/NoSuchMethodError.html",
    difficulty: "hard",
  },
  {
    code: "RT-StringIndexOutOfBoundsException",
    title: "StringIndexOutOfBoundsException",
    category: "collection",
    pattern: /java\.lang\.StringIndexOutOfBoundsException|StringIndexOutOfBoundsException/,
    explanation:
      "A string was accessed with an index that is negative or beyond the string's length.",
    fixes: [
      "Verify the index is within 0..string.length()-1.",
      "Check that the string is not empty before calling charAt() or substring().",
      "Validate substring indices: beginIndex <= endIndex <= length().",
    ],
    example: {
      bad: 'String s = "hi";\nchar c = s.charAt(5);',
      good: 'String s = "hi";\nif (s.length() > 5) { char c = s.charAt(5); }',
    },
    docUrl:
      "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringIndexOutOfBoundsException.html",
    difficulty: "easy",
  },
];

export function findByCode(code: string): JavaError | undefined {
  return JAVA_ERRORS.find(
    (e) => e.code.toLowerCase() === code.toLowerCase(),
  );
}

export function findByPattern(text: string): JavaError | undefined {
  return JAVA_ERRORS.find((e) => e.pattern.test(text));
}

export function findByCategory(category: ErrorCategory): JavaError[] {
  return JAVA_ERRORS.filter((e) => e.category === category);
}

export function listCategories(): ErrorCategory[] {
  return [...new Set(JAVA_ERRORS.map((e) => e.category))].sort();
}
