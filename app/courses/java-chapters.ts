export type QuizItem = { prompt: string; options: string[]; correct: number; explanation: string }

export type JavaChapter = {
  topics: string[]
  title: string
  theory: string
  snippet: string
  concepts: string
  question: string
  answer: string
  quiz: QuizItem[]
  exampleTitle?: string
  sections?: { title: string; body: string; example: string }[]
  diagram?: string[]
  revision?: boolean
  practiceTopic?: string
}

export const javaChapters: JavaChapter[] = [
  {
    "theory": "Java source is compiled into bytecode. A compatible JVM loads and executes the resulting classes.",
    "snippet": "javac Hello.java\njava Hello",
    "concepts": "What is Java?, History of Java, Features of Java",
    "question": "What does javac normally produce?",
    "answer": "Java source is compiled into bytecode. A compatible JVM loads and executes the resulting classes.",
    "quiz": [
      {
        "prompt": "What does javac normally produce?",
        "options": [
          "Class files",
          "Native executables",
          "Javadoc pages"
        ],
        "correct": 0,
        "explanation": "Java source is compiled into bytecode. A compatible JVM loads and executes the resulting classes."
      },
      {
        "prompt": "Which component executes Java bytecode?",
        "options": [
          "Source editor",
          "JVM",
          "javac"
        ],
        "correct": 1,
        "explanation": "Java source is compiled into bytecode. A compatible JVM loads and executes the resulting classes."
      }
    ],
    "title": "Introduction to Java",
    "topics": [
      "What is Java?",
      "History of Java",
      "Features of Java",
      "JDK / JRE / JVM",
      "Setting Up Environment",
      "First Java Program",
      "How Java Works"
    ]
  },
  {
    "theory": "An expression’s operand types determine its arithmetic before the result is assigned. Widening the result cannot restore a discarded fraction.",
    "snippet": "double a = 7 / 2;   // 3.0\ndouble b = 7 / 2.0; // 3.5",
    "concepts": "Variables & Data Types, Primitive Types, Reference Types",
    "question": "What is the value of 7 / 2?",
    "answer": "An expression’s operand types determine its arithmetic before the result is assigned. Widening the result cannot restore a discarded fraction.",
    "quiz": [
      {
        "prompt": "What is the value of 7 / 2?",
        "options": [
          "3.5",
          "3",
          "4"
        ],
        "correct": 1,
        "explanation": "An expression’s operand types determine its arithmetic before the result is assigned. Widening the result cannot restore a discarded fraction."
      },
      {
        "prompt": "Which expression performs floating-point division?",
        "options": [
          "7 / 2",
          "(double) (7 / 2)",
          "7 / 2.0"
        ],
        "correct": 2,
        "explanation": "An expression’s operand types determine its arithmetic before the result is assigned. Widening the result cannot restore a discarded fraction."
      }
    ],
    "title": "Basic Syntax",
    "topics": [
      "Variables & Data Types",
      "Primitive Types",
      "Reference Types",
      "Type Casting",
      "Operators",
      "Input & Output",
      "Comments",
      "Naming Conventions"
    ]
  },
  {
    "theory": "A while loop tests before executing its body. A do-while loop tests afterward. Continue skips the rest of an iteration, while break exits the target loop.",
    "snippet": "int n = 0;\ndo { n++; } while (n < 0);",
    "concepts": "If-Else Statements, Switch Statement, For Loop",
    "question": "Which loop always enters its body once?",
    "answer": "A while loop tests before executing its body. A do-while loop tests afterward. Continue skips the rest of an iteration, while break exits the target loop.",
    "quiz": [
      {
        "prompt": "Which loop always enters its body once?",
        "options": [
          "while",
          "Enhanced for",
          "do-while"
        ],
        "correct": 2,
        "explanation": "A while loop tests before executing its body. A do-while loop tests afterward. Continue skips the rest of an iteration, while break exits the target loop."
      },
      {
        "prompt": "Which statement skips the rest of the current iteration?",
        "options": [
          "continue",
          "break",
          "return"
        ],
        "correct": 0,
        "explanation": "A while loop tests before executing its body. A do-while loop tests afterward. Continue skips the rest of an iteration, while break exits the target loop."
      }
    ],
    "title": "Control Flow",
    "topics": [
      "If-Else Statements",
      "Switch Statement",
      "For Loop",
      "While Loop",
      "Do-While Loop",
      "Enhanced For Loop",
      "Break & Continue",
      "Labeled Statements"
    ]
  },
  {
    "theory": "An array has a fixed length. Copying an array of objects copies references, so both arrays can still refer to the same elements.",
    "snippet": "int[] original = {1, 2};\nint[] copy = Arrays.copyOf(original, 3);",
    "concepts": "Array Basics, Array Operations, Multidimensional Arrays",
    "question": "What is copy[2] in the example?",
    "answer": "An array has a fixed length. Copying an array of objects copies references, so both arrays can still refer to the same elements.",
    "quiz": [
      {
        "prompt": "What is copy[2] in the example?",
        "options": [
          "0",
          "2",
          "An exception"
        ],
        "correct": 0,
        "explanation": "An array has a fixed length. Copying an array of objects copies references, so both arrays can still refer to the same elements."
      },
      {
        "prompt": "What does cloning an object array copy?",
        "options": [
          "Every object recursively",
          "Element references",
          "Only non-null elements"
        ],
        "correct": 1,
        "explanation": "An array has a fixed length. Copying an array of objects copies references, so both arrays can still refer to the same elements."
      }
    ],
    "title": "Arrays",
    "topics": [
      "Array Basics",
      "Array Operations",
      "Multidimensional Arrays",
      "Arrays Class",
      "Copying Arrays"
    ]
  },
  {
    "title": "Strings",
    "theory": "Use equals to compare string content. The == operator checks identity. Immutable values can safely share references because their observable state never changes.",
    "snippet": "String a = new String(\"java\");\nboolean sameObject = a == \"java\";      // false\nboolean sameText = a.equals(\"java\");  // true",
    "concepts": "String pooling, value objects, equals and hashCode",
    "question": "Must two objects with the same hash code be equal?",
    "answer": "No. Collisions are allowed. Equal objects must have equal hash codes, and equals distinguishes colliding keys.",
    "quiz": [
      {
        "prompt": "Must two objects with the same hash code be equal?",
        "options": [
          "Yes, for immutable objects",
          "Yes, for all objects",
          "No, collisions are possible"
        ],
        "correct": 2,
        "explanation": "No. Collisions are allowed. Equal objects must have equal hash codes, and equals distinguishes colliding keys."
      },
      {
        "prompt": "What does == compare for two String references?",
        "options": [
          "Character content",
          "Object identity",
          "String length"
        ],
        "correct": 1,
        "explanation": "Reference equality tests whether both references point to the same object."
      }
    ],
    "revision": true,
    "topics": [
      "String Basics",
      "String Methods",
      "String Immutability",
      "StringBuilder",
      "StringBuffer",
      "String Formatting",
      "String Comparison",
      "Regular Expressions"
    ]
  },
  {
    "title": "Methods",
    "theory": "Every method argument supplies a value. For an object, that value is a reference. Two variables can therefore refer to the same mutable object even though assigning to one variable leaves the other unchanged.",
    "snippet": "void append(StringBuilder s) {\n    s.append(\"!\"); // changes the shared builder\n    s = new StringBuilder(); // changes only this parameter\n}",
    "concepts": "Primitives, reference values, boxing and parameter passing",
    "question": "Can a method swap two caller variables by reassigning its parameters?",
    "answer": "No. Each parameter receives a copy of the argument value. A copied reference can still mutate the shared object.",
    "quiz": [
      {
        "prompt": "When a Java method receives an object argument, what is passed?",
        "options": [
          "A copy of the reference",
          "A pointer to the caller’s variable",
          "An independent copy of the object"
        ],
        "correct": 0,
        "explanation": "No. Each parameter receives a copy of the argument value. A copied reference can still mutate the shared object."
      },
      {
        "prompt": "What does int n = 7 / 2 assign to n?",
        "options": [
          "4",
          "3.5",
          "3"
        ],
        "correct": 2,
        "explanation": "Integer division discards the fractional part."
      }
    ],
    "revision": true,
    "topics": [
      "Method Basics",
      "Method Parameters",
      "Return Types",
      "Method Overloading",
      "Variable Arguments (Varargs)",
      "Recursion",
      "Pass by Value"
    ]
  },
  {
    "theory": "A constructor initializes each new instance. Instance fields belong to one object, while static fields belong to the class.",
    "snippet": "class Counter {\n    private int value;\n    int next() { return ++this.value; }\n}",
    "concepts": "Classes & Objects, Constructors, this Keyword",
    "question": "Which field gives each Counter its own value?",
    "answer": "A constructor initializes each new instance. Instance fields belong to one object, while static fields belong to the class.",
    "quiz": [
      {
        "prompt": "Which field gives each Counter its own value?",
        "options": [
          "Instance field",
          "Static field",
          "Interface constant"
        ],
        "correct": 0,
        "explanation": "A constructor initializes each new instance. Instance fields belong to one object, while static fields belong to the class."
      },
      {
        "prompt": "What does this refer to in next()?",
        "options": [
          "The superclass object",
          "The current instance",
          "The class loader"
        ],
        "correct": 1,
        "explanation": "A constructor initializes each new instance. Instance fields belong to one object, while static fields belong to the class."
      }
    ],
    "practiceTopic": "OOP",
    "title": "Object-Oriented Programming",
    "topics": [
      "Classes & Objects",
      "Constructors",
      "this Keyword",
      "Access Modifiers",
      "Getters & Setters",
      "static Keyword",
      "final Keyword",
      "Initializer Blocks",
      "Inner Classes",
      "Anonymous Classes",
      "Record Classes",
      "Sealed Classes"
    ]
  },
  {
    "theory": "A subclass inherits accessible behavior and can override instance methods. Calling super invokes the superclass implementation explicitly.",
    "snippet": "class Parent { int value() { return 1; } }\nclass Child extends Parent { int value() { return super.value() + 1; } }",
    "concepts": "Inheritance Basics, extends Keyword, super Keyword",
    "question": "What does new Child().value() return?",
    "answer": "A subclass inherits accessible behavior and can override instance methods. Calling super invokes the superclass implementation explicitly.",
    "quiz": [
      {
        "prompt": "What does new Child().value() return?",
        "options": [
          "1",
          "2",
          "0"
        ],
        "correct": 1,
        "explanation": "A subclass inherits accessible behavior and can override instance methods. Calling super invokes the superclass implementation explicitly."
      },
      {
        "prompt": "Which members are never inherited?",
        "options": [
          "Public instance methods",
          "Protected fields",
          "Constructors"
        ],
        "correct": 2,
        "explanation": "A subclass inherits accessible behavior and can override instance methods. Calling super invokes the superclass implementation explicitly."
      }
    ],
    "title": "Inheritance",
    "topics": [
      "Inheritance Basics",
      "extends Keyword",
      "super Keyword",
      "Method Overriding",
      "Constructor Chaining",
      "Object Class",
      "instanceof Operator"
    ]
  },
  {
    "title": "Polymorphism",
    "theory": "An interface describes an operation a caller can rely on. Multiple classes can implement it differently. Calling an overridden instance method selects the implementation belonging to the actual object.",
    "snippet": "interface Fee { int cents(); }\nFee express = () -> 900;\nint charge = express.cents();",
    "concepts": "Interfaces, encapsulation, inheritance and dynamic dispatch",
    "question": "Which implementation runs when an interface reference holds a subclass instance?",
    "answer": "An overridden instance method is selected using the runtime type. Overload selection uses compile-time types.",
    "quiz": [
      {
        "prompt": "Which implementation runs when an interface reference holds a subclass instance?",
        "options": [
          "The reference type’s declaration",
          "The runtime class’s override",
          "The first implementation loaded"
        ],
        "correct": 1,
        "explanation": "An overridden instance method is selected using the runtime type. Overload selection uses compile-time types."
      },
      {
        "prompt": "Which feature lets Checkout use different fee policies through one interface?",
        "options": [
          "Polymorphism",
          "Boxing",
          "Method hiding"
        ],
        "correct": 0,
        "explanation": "The same interface call dispatches to the implementation supplied to Checkout."
      }
    ],
    "topics": [
      "Polymorphism Basics",
      "Compile-Time Polymorphism",
      "Runtime Polymorphism",
      "Dynamic Method Dispatch",
      "Covariant Return Types"
    ]
  },
  {
    "theory": "An abstract class can hold shared instance state. An interface defines a contract and may provide default implementations. A class can implement several interfaces.",
    "snippet": "interface Label { default String text() { return \"item\"; } }",
    "concepts": "Abstract Classes, Abstract Methods, Interfaces",
    "question": "Which can declare an instance field for each object?",
    "answer": "An abstract class can hold shared instance state. An interface defines a contract and may provide default implementations. A class can implement several interfaces.",
    "quiz": [
      {
        "prompt": "Which can declare an instance field for each object?",
        "options": [
          "Abstract class",
          "Interface",
          "Marker interface"
        ],
        "correct": 0,
        "explanation": "An abstract class can hold shared instance state. An interface defines a contract and may provide default implementations. A class can implement several interfaces."
      },
      {
        "prompt": "How does an interface supply inherited instance behavior?",
        "options": [
          "A constructor",
          "A default method",
          "An instance initializer"
        ],
        "correct": 1,
        "explanation": "An abstract class can hold shared instance state. An interface defines a contract and may provide default implementations. A class can implement several interfaces."
      }
    ],
    "title": "Abstraction",
    "topics": [
      "Abstract Classes",
      "Abstract Methods",
      "Interfaces",
      "Default Methods",
      "Static Interface Methods",
      "Private Interface Methods",
      "Functional Interfaces",
      "Marker Interfaces"
    ]
  },
  {
    "theory": "Encapsulation keeps representation private and routes changes through operations that enforce an invariant. Returning a mutable internal collection can bypass that protection.",
    "snippet": "class Names {\n    private final List<String> values = new ArrayList<>();\n    List<String> snapshot() { return List.copyOf(values); }\n}",
    "concepts": "Encapsulation Basics, Data Hiding, Immutable Classes",
    "question": "Which return value protects the internal list from structural changes by callers?",
    "answer": "Encapsulation keeps representation private and routes changes through operations that enforce an invariant. Returning a mutable internal collection can bypass that protection.",
    "quiz": [
      {
        "prompt": "Which return value protects the internal list from structural changes by callers?",
        "options": [
          "values",
          "List.copyOf(values)",
          "this.values"
        ],
        "correct": 1,
        "explanation": "Encapsulation keeps representation private and routes changes through operations that enforce an invariant. Returning a mutable internal collection can bypass that protection."
      },
      {
        "prompt": "Does final on a List field prevent calls to add()?",
        "options": [
          "Yes",
          "Only in a private class",
          "No"
        ],
        "correct": 2,
        "explanation": "Encapsulation keeps representation private and routes changes through operations that enforce an invariant. Returning a mutable internal collection can bypass that protection."
      }
    ],
    "title": "Encapsulation",
    "topics": [
      "Encapsulation Basics",
      "Data Hiding",
      "Immutable Classes"
    ]
  },
  {
    "theory": "Packages group types. Modules declare dependencies and explicitly expose packages. Importing a class shortens its source name without granting additional access.",
    "snippet": "module prep.core {\n    requires java.sql;\n    exports prep.api;\n}",
    "concepts": "Packages, import Statement, Static Import",
    "question": "Which directive makes a package available to other modules?",
    "answer": "Packages group types. Modules declare dependencies and explicitly expose packages. Importing a class shortens its source name without granting additional access.",
    "quiz": [
      {
        "prompt": "Which directive makes a package available to other modules?",
        "options": [
          "requires",
          "uses",
          "exports"
        ],
        "correct": 2,
        "explanation": "Packages group types. Modules declare dependencies and explicitly expose packages. Importing a class shortens its source name without granting additional access."
      },
      {
        "prompt": "Which directive declares a module dependency?",
        "options": [
          "requires",
          "exports",
          "package"
        ],
        "correct": 0,
        "explanation": "Packages group types. Modules declare dependencies and explicitly expose packages. Importing a class shortens its source name without granting additional access."
      }
    ],
    "title": "Packages & Modules",
    "topics": [
      "Packages",
      "import Statement",
      "Static Import",
      "Java Modules (JPMS)",
      "module-info.java"
    ]
  },
  {
    "title": "Exception Handling",
    "theory": "Use try-with-resources to close an AutoCloseable even when processing fails. Resources close in reverse declaration order. A close failure is suppressed when the body already threw.",
    "snippet": "try (var reader = Files.newBufferedReader(path)) {\n    return reader.readLine();\n}",
    "concepts": "Checked exceptions, try-with-resources and suppressed failures",
    "question": "What happens if both the try body and close() throw?",
    "answer": "The body exception propagates. The close exception is attached to it as a suppressed exception.",
    "quiz": [
      {
        "prompt": "What happens if both the try body and close() throw?",
        "options": [
          "The body exception propagates",
          "The close exception replaces it",
          "Both are discarded"
        ],
        "correct": 0,
        "explanation": "The body exception propagates. The close exception is attached to it as a suppressed exception."
      },
      {
        "prompt": "In what order are two resources closed?",
        "options": [
          "Declaration order",
          "Order of last use",
          "Reverse declaration order"
        ],
        "correct": 2,
        "explanation": "Try-with-resources closes the last declared resource first."
      }
    ],
    "topics": [
      "Exception Basics",
      "try-catch Block",
      "Multiple Catch Blocks",
      "finally Block",
      "throw Keyword",
      "throws Keyword",
      "Checked vs Unchecked Exceptions",
      "Custom Exceptions",
      "try-with-resources",
      "Exception Chaining"
    ]
  },
  {
    "title": "Collections Framework",
    "theory": "Choose a collection by its lookup, ordering and duplication rules. A HashMap uses hashing and equality to locate keys. A LinkedHashMap also preserves insertion order by default.",
    "snippet": "var counts = new LinkedHashMap<String, Integer>();\ncounts.merge(\"Java\", 1, Integer::sum);",
    "concepts": "Lists, sets, maps, ordering and key contracts",
    "question": "Why can a key stop working after insertion in a HashMap?",
    "answer": "Mutating fields involved in hashing or equality can invalidate lookup. Keep those fields stable while the key is stored.",
    "quiz": [
      {
        "prompt": "Why can a key stop working after insertion in a HashMap?",
        "options": [
          "The map sorted the keys",
          "The key was garbage collected",
          "Its equality or hash changed"
        ],
        "correct": 2,
        "explanation": "Mutating fields involved in hashing or equality can invalidate lookup. Keep those fields stable while the key is stored."
      },
      {
        "prompt": "Which map preserves insertion order by default?",
        "options": [
          "TreeMap",
          "LinkedHashMap",
          "HashMap"
        ],
        "correct": 1,
        "explanation": "LinkedHashMap maintains insertion order in its default configuration."
      }
    ],
    "revision": true,
    "topics": [
      "Collections Overview",
      "Collection Interface",
      "List Interface",
      "ArrayList",
      "LinkedList",
      "Vector",
      "Stack",
      "Set Interface",
      "HashSet",
      "LinkedHashSet",
      "TreeSet",
      "Queue Interface",
      "PriorityQueue",
      "Deque Interface",
      "ArrayDeque",
      "Map Interface",
      "HashMap",
      "LinkedHashMap",
      "TreeMap",
      "Hashtable",
      "Concurrent Collections",
      "Collections Utility Class",
      "Comparable & Comparator",
      "Iterator & ListIterator"
    ]
  },
  {
    "title": "Generics",
    "theory": "A bounded wildcard lets one method work with related generic types. An upper bound safely supplies values of the bound type. A lower bound accepts values of that type.",
    "snippet": "void copyOne(List<? extends Number> src, List<? super Number> dst) {\n    dst.add(src.get(0)); // assumes src is nonempty\n}",
    "concepts": "Type bounds, wildcards and erasure",
    "question": "Why can you read a Number from List<? extends Number> but not add an Integer?",
    "answer": "The actual list might hold another subtype such as Double. Its elements are safely readable as Number.",
    "quiz": [
      {
        "prompt": "Why can you read a Number from List<? extends Number> but not add an Integer?",
        "options": [
          "Number is immutable",
          "The exact subtype is unknown",
          "Wildcards disable every mutation"
        ],
        "correct": 1,
        "explanation": "The actual list might hold another subtype such as Double. Its elements are safely readable as Number."
      },
      {
        "prompt": "Which parameter accepts both List<Integer> and List<Number> and allows adding an Integer?",
        "options": [
          "List<? super Integer>",
          "List<? extends Integer>",
          "List<Number>"
        ],
        "correct": 0,
        "explanation": "A lower bound allows Integer values to be written to a list of Integer or a supertype."
      }
    ],
    "topics": [
      "Generics Basics",
      "Generic Classes",
      "Generic Methods",
      "Bounded Type Parameters",
      "Wildcards",
      "Type Erasure",
      "Generic Restrictions"
    ]
  },
  {
    "title": "Lambda & Streams",
    "theory": "A stream describes a pipeline over a source. Intermediate operations such as filter are lazy. A terminal operation requests a result, and findFirst can finish as soon as it finds a match.",
    "snippet": "var first = List.of(\"Al\", \"Ada\", \"Grace\").stream()\n    .filter(name -> name.length() > 2)\n    .findFirst(); // Optional containing Ada",
    "concepts": "Lazy pipelines, grouping, reduction and absent values",
    "question": "When does a stream filter run, and must it inspect every element?",
    "answer": "Traversal starts when a terminal operation needs elements. A short-circuiting operation such as findFirst can stop after a match.",
    "quiz": [
      {
        "prompt": "When does a stream filter run, and must it inspect every element?",
        "options": [
          "Immediately when filter is called",
          "When a terminal operation needs elements",
          "Only after inspecting every element"
        ],
        "correct": 1,
        "explanation": "Traversal starts when a terminal operation needs elements. A short-circuiting operation such as findFirst can stop after a match."
      },
      {
        "prompt": "Which operation maps one input to zero or more output elements?",
        "options": [
          "flatMap",
          "filter",
          "sorted"
        ],
        "correct": 0,
        "explanation": "flatMap flattens the stream produced for each input element."
      },
      {
        "prompt": "Can a lambda reassign a captured local counter?",
        "options": [
          "No, the captured binding must stay fixed",
          "Yes, if the lambda runs once",
          "Yes, if the counter is an int"
        ],
        "correct": 0,
        "explanation": "Captured local variables must be final or effectively final. A lambda can mutate the state of a referenced object."
      },
      {
        "prompt": "Which interface represents a boolean test of one input?",
        "options": [
          "Consumer<T>",
          "Supplier<T>",
          "Predicate<T>"
        ],
        "correct": 2,
        "explanation": "Predicate.test accepts one input and returns a boolean."
      }
    ],
    "revision": true,
    "practiceTopic": "Streams",
    "topics": [
      "Lambda Expressions",
      "Method References",
      "Streams Basics",
      "Stream Operations",
      "Intermediate Operations",
      "Terminal Operations",
      "Collectors",
      "Parallel Streams",
      "Optional Class"
    ]
  },
  {
    "theory": "Byte streams handle binary data. Readers and writers handle characters with a charset. Use try-with-resources for a stream of lines so the file closes reliably.",
    "snippet": "try (var lines = Files.lines(Path.of(\"notes.txt\"))) {\n    System.out.println(lines.count());\n}",
    "concepts": "File Class, FileInputStream & FileOutputStream, FileReader & FileWriter",
    "question": "Which abstraction reads binary bytes?",
    "answer": "Byte streams handle binary data. Readers and writers handle characters with a charset. Use try-with-resources for a stream of lines so the file closes reliably.",
    "quiz": [
      {
        "prompt": "Which abstraction reads binary bytes?",
        "options": [
          "Reader",
          "InputStream",
          "Writer"
        ],
        "correct": 1,
        "explanation": "Byte streams handle binary data. Readers and writers handle characters with a charset. Use try-with-resources for a stream of lines so the file closes reliably."
      },
      {
        "prompt": "Who must close a stream returned by Files.lines()?",
        "options": [
          "The charset",
          "The terminal operation",
          "The caller"
        ],
        "correct": 2,
        "explanation": "Byte streams handle binary data. Readers and writers handle characters with a charset. Use try-with-resources for a stream of lines so the file closes reliably."
      }
    ],
    "title": "File I/O",
    "topics": [
      "File Class",
      "FileInputStream & FileOutputStream",
      "FileReader & FileWriter",
      "BufferedReader & BufferedWriter",
      "PrintWriter",
      "Scanner Class",
      "Serialization",
      "Deserialization",
      "NIO Package",
      "Paths & Files",
      "File Channels"
    ]
  },
  {
    "title": "Multithreading",
    "theory": "Visibility and atomicity solve different problems. A volatile field makes writes visible across threads, but an increment still involves reading and writing. Use an atomic operation for a shared counter.",
    "snippet": "var requests = new AtomicInteger();\nrequests.incrementAndGet();",
    "concepts": "Thread safety, monitors, volatile and atomic operations",
    "question": "Why can two threads lose updates to a volatile int counter?",
    "answer": "Increment is a read, a computation and a write. Visibility alone does not make the sequence atomic. Use synchronization or an atomic increment.",
    "quiz": [
      {
        "prompt": "Why can two threads lose updates to a volatile int counter?",
        "options": [
          "Volatile reads use stale cached values",
          "Increment ignores the volatile field",
          "The read-modify-write sequence can interleave"
        ],
        "correct": 2,
        "explanation": "Increment is a read, a computation and a write. Visibility alone does not make the sequence atomic. Use synchronization or an atomic increment."
      },
      {
        "prompt": "Which operation atomically increments a shared AtomicInteger?",
        "options": [
          "set(get() + 1)",
          "incrementAndGet()",
          "get() + 1"
        ],
        "correct": 1,
        "explanation": "incrementAndGet performs a single atomic update."
      },
      {
        "prompt": "Do virtual threads make a CPU-bound calculation finish faster?",
        "options": [
          "No inherent speedup for CPU-bound work",
          "Yes, each gets a dedicated CPU",
          "Yes, they skip scheduling"
        ],
        "correct": 0,
        "explanation": "They help scale tasks that spend time waiting. CPU-bound throughput still depends on available processor capacity."
      },
      {
        "prompt": "Which CompletableFuture method chains a function that itself returns a future without nesting?",
        "options": [
          "thenApply",
          "thenAccept",
          "thenCompose"
        ],
        "correct": 2,
        "explanation": "thenCompose flattens the returned completion stage."
      }
    ],
    "revision": true,
    "topics": [
      "Thread Basics",
      "Creating Threads",
      "Thread Lifecycle",
      "Thread Methods",
      "Thread Priority",
      "Synchronization",
      "Synchronized Blocks",
      "volatile Keyword",
      "Deadlock",
      "Thread Communication",
      "Thread Pools",
      "Executor Framework",
      "Callable & Future",
      "CompletableFuture",
      "Locks & Conditions",
      "ReentrantLock",
      "ReadWriteLock",
      "Semaphore",
      "CountDownLatch",
      "CyclicBarrier",
      "Fork/Join Framework",
      "Atomic Classes",
      "Virtual Threads (Project Loom)"
    ]
  },
  {
    "title": "Java Memory Model",
    "theory": "The garbage collector follows references from roots to determine which objects remain reachable. A live cache that keeps growing can retain unused objects. A heap dump can help trace the references responsible.",
    "snippet": "var cache = new HashMap<Integer, byte[]>();\ncache.put(1, new byte[1024]); // reachable through cache\ncache.remove(1); // releases this reference",
    "concepts": "Heap reachability, allocation, collection and diagnostics",
    "question": "Can a Java application leak memory while garbage collection is working?",
    "answer": "Yes. Reachable objects cannot be collected. An unbounded cache can retain objects long after the application needs them.",
    "quiz": [
      {
        "prompt": "Can a Java application leak memory while garbage collection is working?",
        "options": [
          "No, every unused object is collected",
          "Yes, unused objects can remain reachable",
          "Only if collection is disabled"
        ],
        "correct": 1,
        "explanation": "Yes. Reachable objects cannot be collected. An unbounded cache can retain objects long after the application needs them."
      },
      {
        "prompt": "What helps identify who retains an unexpectedly large object?",
        "options": [
          "A heap dump and paths to GC roots",
          "A CPU utilization percentage",
          "A thread count alone"
        ],
        "correct": 0,
        "explanation": "A heap dump can expose the reference chain keeping the object reachable."
      }
    ],
    "revision": true,
    "topics": [
      "Memory Model Basics",
      "Heap & Stack",
      "Garbage Collection",
      "GC Algorithms",
      "Memory Leaks",
      "Weak References",
      "Soft References",
      "Phantom References"
    ]
  },
  {
    "theory": "Annotations attach metadata to a declaration. Retention controls how long it survives. A compiler processor can inspect annotations during compilation, while reflection requires runtime retention.",
    "snippet": "@Retention(RetentionPolicy.RUNTIME)\n@interface Audited {}",
    "concepts": "Annotation Basics, Built-in Annotations, Custom Annotations",
    "question": "Which retention allows standard runtime reflection?",
    "answer": "Annotations attach metadata to a declaration. Retention controls how long it survives. A compiler processor can inspect annotations during compilation, while reflection requires runtime retention.",
    "quiz": [
      {
        "prompt": "Which retention allows standard runtime reflection?",
        "options": [
          "SOURCE",
          "RUNTIME",
          "CLASS"
        ],
        "correct": 1,
        "explanation": "Annotations attach metadata to a declaration. Retention controls how long it survives. A compiler processor can inspect annotations during compilation, while reflection requires runtime retention."
      },
      {
        "prompt": "When does an annotation processor normally run?",
        "options": [
          "During garbage collection",
          "Only during class initialization",
          "During compilation"
        ],
        "correct": 2,
        "explanation": "Annotations attach metadata to a declaration. Retention controls how long it survives. A compiler processor can inspect annotations during compilation, while reflection requires runtime retention."
      }
    ],
    "title": "Annotations",
    "topics": [
      "Annotation Basics",
      "Built-in Annotations",
      "Custom Annotations",
      "Retention Policy",
      "Annotation Processing"
    ]
  },
  {
    "theory": "A Class object describes a runtime type. Reflection can inspect its members and invoke a selected constructor subject to access controls.",
    "snippet": "Class<?> type = StringBuilder.class;\nObject value = type.getDeclaredConstructor().newInstance();",
    "concepts": "Reflection Basics, Class Object, Inspecting Classes",
    "question": "Which object describes a loaded Java type?",
    "answer": "A Class object describes a runtime type. Reflection can inspect its members and invoke a selected constructor subject to access controls.",
    "quiz": [
      {
        "prompt": "Which object describes a loaded Java type?",
        "options": [
          "ModuleLayer",
          "StackTraceElement",
          "Class"
        ],
        "correct": 2,
        "explanation": "A Class object describes a runtime type. Reflection can inspect its members and invoke a selected constructor subject to access controls."
      },
      {
        "prompt": "Which method finds fields declared directly on a class, including private ones?",
        "options": [
          "getDeclaredFields()",
          "getFields()",
          "getMethods()"
        ],
        "correct": 0,
        "explanation": "A Class object describes a runtime type. Reflection can inspect its members and invoke a selected constructor subject to access controls."
      }
    ],
    "title": "Reflection",
    "topics": [
      "Reflection Basics",
      "Class Object",
      "Inspecting Classes",
      "Accessing Fields & Methods",
      "Creating Instances Dynamically",
      "Reflection Use Cases"
    ]
  },
  {
    "theory": "TCP provides an ordered byte stream. UDP sends datagrams without guaranteeing delivery or order. A server socket accepts incoming TCP connections.",
    "snippet": "try (var server = new ServerSocket(8080);\n     var client = server.accept()) {\n    System.out.println(client.getRemoteSocketAddress());\n}",
    "concepts": "Networking Basics, InetAddress, URL Class",
    "question": "What does ServerSocket.accept() return?",
    "answer": "TCP provides an ordered byte stream. UDP sends datagrams without guaranteeing delivery or order. A server socket accepts incoming TCP connections.",
    "quiz": [
      {
        "prompt": "What does ServerSocket.accept() return?",
        "options": [
          "A connected Socket",
          "A DatagramPacket",
          "An HTTP response"
        ],
        "correct": 0,
        "explanation": "TCP provides an ordered byte stream. UDP sends datagrams without guaranteeing delivery or order. A server socket accepts incoming TCP connections."
      },
      {
        "prompt": "Which API sends UDP datagrams?",
        "options": [
          "ServerSocket",
          "DatagramSocket",
          "HttpClient"
        ],
        "correct": 1,
        "explanation": "TCP provides an ordered byte stream. UDP sends datagrams without guaranteeing delivery or order. A server socket accepts incoming TCP connections."
      }
    ],
    "title": "Networking",
    "topics": [
      "Networking Basics",
      "InetAddress",
      "URL Class",
      "URLConnection",
      "Sockets",
      "Server Sockets",
      "Datagram Sockets (UDP)",
      "HTTP Client"
    ]
  },
  {
    "theory": "A connection defines a transaction boundary. Prepared statements bind values to placeholders. With auto-commit disabled, commit or roll back the unit of work explicitly.",
    "snippet": "try (var stmt = connection.prepareStatement(\"SELECT name FROM users WHERE id = ?\")) {\n    stmt.setLong(1, id);\n    try (var rows = stmt.executeQuery()) { /* read results */ }\n}",
    "concepts": "JDBC Basics, JDBC Drivers, Connecting to a Database",
    "question": "What is the index of the first JDBC parameter?",
    "answer": "A connection defines a transaction boundary. Prepared statements bind values to placeholders. With auto-commit disabled, commit or roll back the unit of work explicitly.",
    "quiz": [
      {
        "prompt": "What is the index of the first JDBC parameter?",
        "options": [
          "0",
          "1",
          "-1"
        ],
        "correct": 1,
        "explanation": "A connection defines a transaction boundary. Prepared statements bind values to placeholders. With auto-commit disabled, commit or roll back the unit of work explicitly."
      },
      {
        "prompt": "Which operation commits a transaction with auto-commit disabled?",
        "options": [
          "statement.clearParameters()",
          "resultSet.next()",
          "connection.commit()"
        ],
        "correct": 2,
        "explanation": "A connection defines a transaction boundary. Prepared statements bind values to placeholders. With auto-commit disabled, commit or roll back the unit of work explicitly."
      }
    ],
    "title": "JDBC",
    "topics": [
      "JDBC Basics",
      "JDBC Drivers",
      "Connecting to a Database",
      "Statement Interface",
      "PreparedStatement",
      "CallableStatement",
      "ResultSet",
      "Transactions",
      "Connection Pooling"
    ]
  },
  {
    "theory": "LocalDate represents a calendar date without a time zone. Instant identifies a point on the timeline. Period models calendar units, while Duration models elapsed seconds and nanoseconds.",
    "snippet": "LocalDate start = LocalDate.of(2024, 2, 28);\nLocalDate next = start.plusDays(1);",
    "concepts": "Date & Time Overview, LocalDate, LocalTime",
    "question": "What is next in the example?",
    "answer": "LocalDate represents a calendar date without a time zone. Instant identifies a point on the timeline. Period models calendar units, while Duration models elapsed seconds and nanoseconds.",
    "quiz": [
      {
        "prompt": "What is next in the example?",
        "options": [
          "2024-03-01",
          "2024-02-28",
          "2024-02-29"
        ],
        "correct": 2,
        "explanation": "LocalDate represents a calendar date without a time zone. Instant identifies a point on the timeline. Period models calendar units, while Duration models elapsed seconds and nanoseconds."
      },
      {
        "prompt": "Which type represents an elapsed interval of 90 seconds?",
        "options": [
          "Duration",
          "Period",
          "LocalTime"
        ],
        "correct": 0,
        "explanation": "LocalDate represents a calendar date without a time zone. Instant identifies a point on the timeline. Period models calendar units, while Duration models elapsed seconds and nanoseconds."
      }
    ],
    "title": "Date & Time API",
    "topics": [
      "Date & Time Overview",
      "LocalDate",
      "LocalTime",
      "LocalDateTime",
      "ZonedDateTime",
      "Instant",
      "Duration & Period",
      "DateTimeFormatter"
    ]
  },
  {
    "title": "Modern Java Features",
    "theory": "Records describe data with final component fields, but those fields may reference mutable objects. A sealed hierarchy limits the direct subtypes, which makes exhaustive pattern matching possible.",
    "snippet": "sealed interface Result permits Success, Failure {}\nrecord Success(String value) implements Result {}\nrecord Failure(String reason) implements Result {}",
    "concepts": "Records, sealed hierarchies and pattern matching",
    "question": "Does a record containing a List guarantee that its elements cannot change?",
    "answer": "No. The component reference is final, but the referenced list can still be mutable. Consider defensive copying.",
    "quiz": [
      {
        "prompt": "Does a record containing a List guarantee that its elements cannot change?",
        "options": [
          "Yes, records recursively freeze fields",
          "Only if the record is public",
          "No, the list can still be mutable"
        ],
        "correct": 2,
        "explanation": "No. The component reference is final, but the referenced list can still be mutable. Consider defensive copying."
      },
      {
        "prompt": "What does a sealed interface restrict?",
        "options": [
          "The number of instances",
          "Its permitted direct implementations or subinterfaces",
          "The visibility of every method"
        ],
        "correct": 1,
        "explanation": "Sealing constrains the direct subtype hierarchy."
      }
    ],
    "topics": [
      "var (Java 10)",
      "Text Blocks (Java 15)",
      "Switch Expressions (Java 14)",
      "Pattern Matching for instanceof (Java 16)",
      "Pattern Matching for switch (Java 21)",
      "Records (Java 16)",
      "Sealed Classes & Interfaces (Java 17)",
      "Unnamed Patterns (Java 22)",
      "Sequenced Collections (Java 21)",
      "String Templates (preview in Java 21 and 22)"
    ]
  }
]
