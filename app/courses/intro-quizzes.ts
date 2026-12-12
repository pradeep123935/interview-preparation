import type { QuizItem } from "./java-chapters"

export const introQuizzes: { title: string; items: QuizItem[] }[] = [
  {
    "title": "Language and platform",
    "items": [
      {
        "prompt": "Which artifact can you copy from a Windows build machine to a compatible Linux JVM?",
        "options": [
          "The Windows java.exe",
          "Hello.class",
          "The JDK installer"
        ],
        "correct": 1,
        "explanation": "The class file uses the JVM instruction format. Linux supplies its own runtime."
      },
      {
        "prompt": "Which part of Java specifies what a legal assignment looks like?",
        "options": [
          "The language",
          "The class loader",
          "The garbage collector"
        ],
        "correct": 0,
        "explanation": "Language rules determine which assignments the compiler accepts."
      },
      {
        "prompt": "Which component provides String and ArrayList?",
        "options": [
          "The PATH variable",
          "The JIT code cache",
          "The standard library"
        ],
        "correct": 2,
        "explanation": "Applications use library classes alongside their own types."
      },
      {
        "prompt": "Which was the early name of the language at Sun?",
        "options": [
          "HotSpot",
          "Oak",
          "Jigsaw"
        ],
        "correct": 1,
        "explanation": "Oak became Java before the public launch in 1995."
      },
      {
        "prompt": "Which change would a developer associate with Java 8?",
        "options": [
          "Declaring a module descriptor",
          "Shipping the first public Java release",
          "Passing a lambda to a stream operation"
        ],
        "correct": 2,
        "explanation": "Java 8 introduced lambdas and the Stream API in 2014."
      },
      {
        "prompt": "What did Java 9 modules let library authors declare?",
        "options": [
          "Dependencies and exported packages",
          "When objects must be collected",
          "The processor instruction set"
        ],
        "correct": 0,
        "explanation": "Modules expose selected packages and express dependencies."
      },
      {
        "prompt": "Which statement will fail at compile time?",
        "options": [
          "int count = \"3\";",
          "int count = 3;",
          "String count = \"3\";"
        ],
        "correct": 0,
        "explanation": "A String cannot be assigned directly to an int."
      },
      {
        "prompt": "What qualifies a discarded object for garbage collection?",
        "options": [
          "Its creating method returned",
          "Its variable was renamed",
          "It is no longer reachable from live roots"
        ],
        "correct": 2,
        "explanation": "Other references may keep an object reachable after a method returns."
      },
      {
        "prompt": "Which component actually executes JVM instructions?",
        "options": [
          "The source editor",
          "The JVM implementation",
          "The JDK installer"
        ],
        "correct": 1,
        "explanation": "The JVM gives class-file instructions their behavior on the host."
      },
      {
        "prompt": "Which machine most clearly needs development tools?",
        "options": [
          "A build agent compiling Java source",
          "A server only running packaged bytecode",
          "A workstation only viewing logs"
        ],
        "correct": 0,
        "explanation": "Compilation requires a compiler such as javac, supplied by the JDK."
      }
    ]
  },
  {
    "title": "Build and run",
    "items": [
      {
        "prompt": "Which distribution matches a Windows ARM64 development laptop?",
        "options": [
          "A Windows ARM64 JDK",
          "A Linux ARM64 JDK",
          "An arbitrary runtime-only image"
        ],
        "correct": 0,
        "explanation": "The tools themselves must run on the host operating system and architecture."
      },
      {
        "prompt": "Where should JAVA_HOME point when your build tool uses it?",
        "options": [
          "The Hello.java file",
          "The javac executable",
          "The JDK installation directory"
        ],
        "correct": 2,
        "explanation": "Tools can locate bin and other JDK resources relative to the JDK root."
      },
      {
        "prompt": "Which directory belongs on PATH for terminal use?",
        "options": [
          "The directory containing the JDK installer",
          "The JDK bin directory",
          "The JDK documentation directory"
        ],
        "correct": 1,
        "explanation": "The shell searches PATH for executable commands."
      },
      {
        "prompt": "Which pair checks both launcher and compiler versions?",
        "options": [
          "java Hello and javac Hello.java",
          "javap -c and java Hello",
          "java -version and javac -version"
        ],
        "correct": 2,
        "explanation": "Check both commands because they can resolve to different installations."
      },
      {
        "prompt": "PowerShell finds an unexpected java command. Which command identifies its location?",
        "options": [
          "Get-Command java",
          "javac Hello.java",
          "java -cp . Hello"
        ],
        "correct": 0,
        "explanation": "Get-Command shows which executable PowerShell resolves."
      },
      {
        "prompt": "Which filename matches public class Hello in this example?",
        "options": [
          "Hello.java",
          "hello.class",
          "Main.java"
        ],
        "correct": 0,
        "explanation": "The filename for this public top-level class must match its class name."
      },
      {
        "prompt": "Which command builds the example before launch?",
        "options": [
          "javap Hello",
          "java -version",
          "javac Hello.java"
        ],
        "correct": 2,
        "explanation": "javac reads source and writes a class file."
      },
      {
        "prompt": "After compiling, which command explicitly searches the current directory and launches Hello?",
        "options": [
          "java -cp Hello .",
          "java -cp . Hello",
          "javac -cp . Hello"
        ],
        "correct": 1,
        "explanation": "The dot is the class path and Hello is the class to launch."
      },
      {
        "prompt": "What does the sample print with java -cp . Hello Ada?",
        "options": [
          "Hello, Ada!",
          "Hello, Hello!",
          "Hello, world!"
        ],
        "correct": 0,
        "explanation": "Ada becomes the first element of args."
      },
      {
        "prompt": "What happens when the sample receives no arguments?",
        "options": [
          "It throws before printing",
          "It greets world",
          "It reads from the keyboard"
        ],
        "correct": 1,
        "explanation": "The length check selects the fallback before indexing the array."
      }
    ]
  },
  {
    "title": "Explain and diagnose",
    "items": [
      {
        "prompt": "You edited the greeting but launched the old class file. Why is the old text printed?",
        "options": [
          "println caches the first output",
          "The class name must change after every edit",
          "The edited source was never recompiled"
        ],
        "correct": 2,
        "explanation": "Class-file launch reads compiled output. Recompile the updated source."
      },
      {
        "prompt": "What does class loading obtain?",
        "options": [
          "A rewritten Java source file",
          "A binary representation of the requested class",
          "A mandatory native executable on disk"
        ],
        "correct": 1,
        "explanation": "The loader finds class data so the JVM can create its runtime representation."
      },
      {
        "prompt": "Which stage checks bytecode structure and type constraints?",
        "options": [
          "Source formatting",
          "Garbage collection",
          "Verification during linking"
        ],
        "correct": 2,
        "explanation": "Verification checks class-file constraints before unsafe instructions could execute."
      },
      {
        "prompt": "A static block prints before main in Hello. Which step explains it?",
        "options": [
          "Class initialization",
          "Source parsing",
          "Class-file disassembly"
        ],
        "correct": 0,
        "explanation": "The launch class is initialized before main runs."
      },
      {
        "prompt": "A newer class file fails on an older JVM with UnsupportedClassVersionError. What should you inspect first?",
        "options": [
          "Build target and runtime versions",
          "The spelling of println",
          "The current time zone"
        ],
        "correct": 0,
        "explanation": "An older runtime may not support the class-file version produced by the build."
      },
      {
        "prompt": "Which compiler option targets an older supported Java release and its platform API?",
        "options": [
          "--class-path alone",
          "-version",
          "--release"
        ],
        "correct": 2,
        "explanation": "For a supported target, --release aligns language level, class-file target and platform API."
      },
      {
        "prompt": "Which command displays bytecode instructions for Hello?",
        "options": [
          "java -version",
          "javap -c Hello",
          "javac Hello.java"
        ],
        "correct": 1,
        "explanation": "The disassembler shows the instructions stored in the class file."
      },
      {
        "prompt": "Which transformation can HotSpot apply to frequently executed methods?",
        "options": [
          "Compile bytecode into native instructions",
          "Convert the class file back into source",
          "Remove the need for a runtime"
        ],
        "correct": 0,
        "explanation": "A JIT compiler can optimize frequently executed code while the program runs."
      },
      {
        "prompt": "A class file runs on Windows but opens a hard-coded Windows path on Linux. What failed?",
        "options": [
          "The class-file format changed during transfer",
          "An environmental assumption in the program",
          "Linux requires a different Java language"
        ],
        "correct": 1,
        "explanation": "Portable bytecode does not guarantee that an operating-system-specific path exists."
      },
      {
        "prompt": "A service retains every request in a growing static list. Why can heap usage keep rising?",
        "options": [
          "The list still references the requests",
          "GC only runs before main",
          "Compiled code disables garbage collection"
        ],
        "correct": 0,
        "explanation": "Live references keep those request objects reachable even after the service has finished using them."
      }
    ]
  }
]
