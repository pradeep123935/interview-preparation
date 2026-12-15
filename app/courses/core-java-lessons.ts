export type WorkedExercise = { prompt: string; answer: string }

type CoreLesson = {
  sections: { title: string; body: string; example: string }[]
  exercise: WorkedExercise
  practiceTopic?: string
}

export const coreLessons: Partial<Record<number, CoreLesson>> = {
  "2": {
    "sections": [
      {
        "title": "Variables & Data Types",
        "body": "A declaration gives a variable a type and a name. A local variable needs a definite assignment before use, while fields receive defaults. For example, declaring int retries inside a method does not let you read it until you assign a value.",
        "example": "A checkout handler initializes int itemCount = 0 before its first read. An instance field called itemCount starts at 0 even without an explicit initializer."
      },
      {
        "title": "Primitive Types",
        "body": "The eight primitive types are boolean, byte, short, int, long, char, float, and double. A char is a UTF-16 code unit, so it may store only half of a supplementary Unicode character.",
        "example": "A service stores elapsed nanoseconds in a long. The number 3_000_000_000L is too large for int."
      },
      {
        "title": "Reference Types",
        "body": "A reference value identifies an object or array or is null. Assigning List<String> b = a copies the reference. A mutation through b can therefore be visible through a.",
        "example": "Assign List<String> copy = names, then call copy.add(\"Ada\"). The original names reference sees Ada too when the list is mutable."
      },
      {
        "title": "Type Casting",
        "body": "Widening int to long is implicit. Narrowing drops information, so (byte) 130 is -126. A reference cast checks the object at runtime and may throw ClassCastException.",
        "example": "Processing an unsigned byte stored as a Java byte? Byte.toUnsignedInt((byte) 255) gives 255, even though the byte itself reads as -1."
      },
      {
        "title": "Operators",
        "body": "Operator precedence matters. In count != 0 && total / count > 5, the right side runs only when the left side is true. Integer division happens before assignment, so double x = 5 / 2 stores 2.0.",
        "example": "With int units = 0, units > 0 && 100 / units > 5 evaluates to false without throwing ArithmeticException."
      },
      {
        "title": "Input & Output",
        "body": "Use System.out.println for ordinary output and System.err for diagnostics. Scanner.nextInt reads a token and nextLine reads the rest of a line, so combining them can produce an empty line. A BufferedReader gives you explicit line boundaries.",
        "example": "After Scanner reads 42 from the line \"42\", its nextLine call returns the empty remainder. Read whole lines and parse them if your input is line-oriented."
      },
      {
        "title": "Comments",
        "body": "Use // for a line comment, /* ... */ for a block, and /** ... */ for API documentation. Document why a decision was made. Use a Javadoc code span for examples that contain angle brackets.",
        "example": "A comment such as “Retry only before payment was submitted” explains why a retry loop has a guard. “Increment retries” above retries++ adds little."
      },
      {
        "title": "Naming Conventions",
        "body": "By convention, use UpperCamelCase for types, lowerCamelCase for methods and variables, and UPPER_SNAKE_CASE for constants. Meaningful names such as remainingRetries help expose the intent of conditions.",
        "example": "Use OrderStatus for a type, pendingOrders for a variable, and MAX_RETRIES for a constant. The names show their roles at a glance."
      }
    ],
    "exercise": {
      "prompt": "Predict the values of double a = 7 / 2; double b = 7 / 2.0; and byte c = (byte) 130.",
      "answer": "a is 3.0, b is 3.5, and c is -126. Java performs the operation before converting the result to the assignment target."
    }
  },
  "3": {
    "sections": [
      {
        "title": "If-Else Statements",
        "body": "An if condition must be boolean. Write conditions from most specific to general where order matters, because an else-if chain executes the first matching branch.",
        "example": "A shipping quote checks priceCents >= 5000 before priceCents >= 2000. Reversing the conditions would send a 6000-cent order into the lower discount tier."
      },
      {
        "title": "Switch Statement",
        "body": "A traditional colon case can fall through until break. Arrow cases execute only their own arm. A switch expression returns a value and must be exhaustive, using yield inside a multi-statement arm.",
        "example": "Use switch on shipping speed with EXPRESS -> 900 and STANDARD -> 500. Selecting EXPRESS produces 900 without executing the STANDARD arm."
      },
      {
        "title": "For Loop",
        "body": "A counted for loop puts initialization, condition, and update next to each other. Use i < items.length when indexes start at zero.",
        "example": "To compare adjacent array values, start i at 1 and compare values[i - 1] with values[i]. Stopping at i < values.length keeps both indexes valid."
      },
      {
        "title": "While Loop",
        "body": "A while loop checks its condition before every iteration. In while ((line = reader.readLine()) != null), the condition handles end of input before the body uses the line.",
        "example": "A CSV importer calls readLine in the while condition. An empty file makes the condition false immediately, so the importer processes zero records."
      },
      {
        "title": "Do-While Loop",
        "body": "A do-while checks after running its body. It fits an operation such as prompting for input at least once.",
        "example": "A menu shows its choices once, reads a selection, and repeats until the choice is valid. A do-while expresses that initial display naturally."
      },
      {
        "title": "Enhanced For Loop",
        "body": "Enhanced for traverses arrays or Iterable values. Assigning item = replacement inside the loop does not update an array element. Use an index or a supported iterator operation to replace it.",
        "example": "In an enhanced loop over int[] {1, 2}, setting each loop variable to 0 leaves the array unchanged. An indexed assignment changes the stored values."
      },
      {
        "title": "Break & Continue",
        "body": "Break exits the enclosing loop or switch statement. Continue skips to the next iteration. In a for loop, the update still runs before the next condition check.",
        "example": "An order loop uses continue for canceled orders. Once it finds an order matching the search ID, it uses break to stop checking later orders."
      },
      {
        "title": "Labeled Statements",
        "body": "A labeled break can exit an outer statement, and labeled continue can target an outer loop. Name the label for the operation you are leaving, such as search.",
        "example": "Label the outer loop search. Inside the inner loop, break search exits both loops when a matching grid cell is found."
      }
    ],
    "exercise": {
      "prompt": "Given nested loops over rows and columns, stop both loops when you find the first match. How would you write it?",
      "answer": "Label the outer loop search: and use break search when the match is found. An early method return also works if the search has its own method."
    }
  },
  "4": {
    "practiceTopic": "Arrays",
    "sections": [
      {
        "title": "Array Basics",
        "body": "An array is a fixed-length object with zero-based indexes. The length field is fixed after creation. New int[3] starts with three zeros, while new String[3] starts with three null references.",
        "example": "In int[] scores = new int[3], scores[2] is 0 and scores[3] throws ArrayIndexOutOfBoundsException. Valid indexes end at length - 1."
      },
      {
        "title": "Array Operations",
        "body": "Read and write in constant time by index. Inserting into a packed array normally requires shifting elements, and growing it involves allocating and copying.",
        "example": "Insert 9 between 1 and 2 in a packed array. Move 2 and every element after it right before storing 9. The shifting work grows with the suffix."
      },
      {
        "title": "Multidimensional Arrays",
        "body": "An int[][] holds references to int[] rows. Rows may have different lengths or be null, so use matrix[row].length after checking the row exists.",
        "example": "For int[][] seats = {{1, 2}, {3}}, seats[0].length is 2 and seats[1].length is 1. A fixed column bound would overrun the second row."
      },
      {
        "title": "Arrays Class",
        "body": "Arrays.sort orders an array in place. Arrays.binarySearch expects compatible ordering. A negative result encodes the insertion point as -(index + 1).",
        "example": "Sort [7, 2, 4] to [2, 4, 7] before calling Arrays.binarySearch for 4. The sorted index returned is 1."
      },
      {
        "title": "Copying Arrays",
        "body": "System.arraycopy copies ranges, including overlapping ranges. Arrays.copyOf can resize while copying. Copies of reference arrays share the referenced objects unless you copy those objects too.",
        "example": "Arrays.copyOf(new int[]{4, 8}, 3) produces [4, 8, 0]. Copying a Customer[] the same way preserves references to the same Customer objects."
      }
    ],
    "exercise": {
      "prompt": "Copy only the first row of a matrix so changing its first int leaves the original intact. Then explain why matrix.clone() alone does not do that.",
      "answer": "Use int[] copy = matrix[0].clone(). Cloning the outer array only copies the row references, so its first row still points to the original int[]."
    }
  },
  "5": {
    "practiceTopic": "Strings",
    "sections": [
      {
        "title": "String Basics",
        "body": "String stores immutable text as a sequence of UTF-16 code units. length() counts code units. Use codePointCount when you mean Unicode code points, which may still differ from visible characters.",
        "example": "The string \"😀\" has length 2 and codePointCount(0, length()) equal to 1. Use code point iteration when a task is about Unicode code points."
      },
      {
        "title": "String Methods",
        "body": "Methods such as substring, strip, and replace return results rather than changing the original. Use strip for Unicode-aware whitespace handling according to Character.isWhitespace, and specify a locale such as Locale.ROOT for stable case folding.",
        "example": "With String name = \" Ada \", name.strip() returns \"Ada\". The original name still contains both spaces until you store the returned value."
      },
      {
        "title": "String Immutability",
        "body": "Because strings are immutable, Java can safely share interned literals. Use equals to compare contents even if two literals could refer to the same interned object.",
        "example": "After String greeting = \"Hello\"; greeting.concat(\" Ada\");, printing greeting still shows Hello. Assign the concatenation result to use it."
      },
      {
        "title": "StringBuilder",
        "body": "StringBuilder grows a mutable sequence and is useful for repeated appends in one thread. Prefer it over rebuilding a String on every iteration of a hot loop.",
        "example": "To build a log line from several IDs, append each ID to one StringBuilder, then call toString once after the loop."
      },
      {
        "title": "StringBuffer",
        "body": "StringBuffer makes its individual methods synchronized. A sequence of calls is still not automatically an atomic operation, and StringBuilder is normally simpler when ownership is local.",
        "example": "Two threads checking a StringBuffer length and then appending can both pass the check before either appends. Synchronize the combined operation if it enforces a limit."
      },
      {
        "title": "String Formatting",
        "body": "String.format and String.formatted apply format specifiers. For stable machine-readable numbers, pass an explicit locale to String.format rather than depending on the process default.",
        "example": "String.format(Locale.ROOT, \"%.2f\", 2.5) produces 2.50 consistently, regardless of the machine's default locale."
      },
      {
        "title": "String Comparison",
        "body": "Use equals for exact content equality and compareTo for lexicographic ordering. For human-facing linguistic sorting, use a Collator with the appropriate locale.",
        "example": "Two separately constructed strings containing \"paid\" compare equal with equals even when == returns false."
      },
      {
        "title": "Regular Expressions",
        "body": "Pattern compiles a regex and Matcher applies it. In Java source, \"\\\\d+\" represents the regex \\d+. matches checks the entire input, while find locates the next match.",
        "example": "With regex compiled from \"[A-Z]+\", find locates \"USD\" in \"total USD\", but matches returns false because the whole input is not one uppercase word."
      }
    ],
    "exercise": {
      "prompt": "Predict new String(\"java\") == \"java\" and new String(\"java\").equals(\"java\").",
      "answer": "The first is false because it compares references to different objects. The second is true because it compares content."
    }
  },
  "6": {
    "sections": [
      {
        "title": "Method Basics",
        "body": "A method names a reusable operation and defines its parameter and return types. Static methods are called on a type, while instance methods run with a receiver.",
        "example": "A totalCents method can isolate tax and shipping calculations from display formatting. Callers can then test the total without rendering an invoice."
      },
      {
        "title": "Method Parameters",
        "body": "Parameters belong to the invocation. A method can validate them at entry and communicate expected ranges or null behavior in its contract.",
        "example": "A method take(int quantity) can reject zero or negative quantities immediately, giving every caller the same contract."
      },
      {
        "title": "Return Types",
        "body": "A non-void method must return a compatible value on every path that completes normally. Use void for operations that communicate through effects rather than a returned value.",
        "example": "If int discount(boolean vip) returns 10 for VIP customers, it also needs a return value for other customers when that branch completes normally."
      },
      {
        "title": "Method Overloading",
        "body": "Overloads share a name and differ by parameter types or count. The compiler resolves them from declared types and allowed conversions. Changing only the return type cannot create an overload.",
        "example": "With submit(Object) and submit(String), Object body = \"ok\"; submit(body) selects submit(Object). A cast or a different declared type changes overload resolution."
      },
      {
        "title": "Variable Arguments (Varargs)",
        "body": "Varargs T... is received as an array. It must be the last parameter. A caller can pass individual arguments or an existing array.",
        "example": "sum(1, 2, 3) and sum(new int[]{1, 2, 3}) both give a method declared sum(int... values) three ints to process."
      },
      {
        "title": "Recursion",
        "body": "Recursion needs a base case and progress toward it. Deep recursion can exhaust the thread stack, so prefer a loop or explicit stack for unbounded input.",
        "example": "For a recursive directory walk, a file is a base case. Each recursive call descends to a child. For a deeply nested tree, an explicit deque avoids growing the call stack."
      },
      {
        "title": "Pass by Value",
        "body": "Java passes copies of values. Reassigning a parameter does not change the caller's variable. If the copied value is a reference, mutating the object through it can still affect the caller.",
        "example": "Passing a List into a method lets the method call add on that same object. Setting the parameter to a new list leaves the caller's reference alone."
      }
    ],
    "exercise": {
      "prompt": "A method receives a StringBuilder, appends \"!\", then reassigns the parameter to a new builder. What stays visible to the caller?",
      "answer": "The append is visible on the original builder. Reassigning the local parameter leaves the caller's reference unchanged."
    }
  },
  "7": {
    "sections": [
      {
        "title": "Classes & Objects",
        "body": "A class defines behavior and state. An object is one instance with its own instance fields. A field such as balance belongs to that account, not every account.",
        "example": "Creating two Account objects with balances of 100 and 300 gives each account its own state. Depositing into the first does not modify the second."
      },
      {
        "title": "Constructors",
        "body": "A constructor initializes an instance and can enforce invariants before the object is used. In Java 21, an explicit this(...) or super(...) call comes first. Declaring any constructor removes the implicit no-argument constructor.",
        "example": "The Account constructor can reject openingBalance < 0. That prevents callers from ever receiving an account with invalid opening state."
      },
      {
        "title": "this Keyword",
        "body": "this refers to the current instance. this.balance = balance distinguishes a field from a shadowing parameter. A static method has no implicit this.",
        "example": "In Order(String id), this.id = id copies the parameter into the current Order object's field."
      },
      {
        "title": "Access Modifiers",
        "body": "Public, protected, package-private, and private control where members are accessible. Protected access from a subclass in a different package also constrains the qualifying receiver. Prefer the narrowest useful visibility.",
        "example": "Make Order.id private and expose id() if callers only need to read it. Callers cannot assign a new ID directly."
      },
      {
        "title": "Getters & Setters",
        "body": "Getters and setters expose operations on state. A blanket setter for balance can bypass rules, so a method like withdraw(amount) should enforce the invariant at the boundary.",
        "example": "A withdraw method can reject insufficient funds before touching balance. A public setBalance would let callers bypass that rule."
      },
      {
        "title": "static Keyword",
        "body": "Static members belong to the class. Mutable static state is shared by callers and needs an appropriate concurrency design.",
        "example": "A static AtomicLong counter can generate shared sequence values across all Order instances. An instance counter starts separately for each order."
      },
      {
        "title": "final Keyword",
        "body": "A final variable cannot be reassigned once initialized. A final field referring to a mutable list does not freeze the list. A final method cannot be overridden.",
        "example": "final List<String> tags = new ArrayList<>(); still allows tags.add(\"urgent\"). It prevents assigning tags to another list."
      },
      {
        "title": "Initializer Blocks",
        "body": "Static initializer blocks run during class initialization. Instance initializers run in source order with field initializers after superclass initialization and before the remaining constructor body for that class.",
        "example": "If a field initializer prints \"field\", an instance initializer prints \"block\", and the constructor body prints \"ctor\", constructing an instance prints them in that order after superclass initialization."
      },
      {
        "title": "Inner Classes",
        "body": "A non-static member inner class can access its enclosing instance. Use a static nested class when that link is unnecessary, especially if the nested object should outlive the enclosing object.",
        "example": "An Order.Line inner object keeps access to its Order instance. If a line only needs SKU and quantity, a static nested type avoids retaining the enclosing order."
      },
      {
        "title": "Anonymous Classes",
        "body": "An anonymous class creates a one-off subclass or interface implementation. Unlike a lambda, its this refers to the anonymous object itself.",
        "example": "new Runnable() { public void run() { ... } } creates a Runnable whose this is the anonymous object. A lambda inside the same method sees the surrounding this."
      },
      {
        "title": "Record Classes",
        "body": "A record supplies component accessors and value-based equals, hashCode, and toString. A compact constructor can validate or defensively copy components.",
        "example": "record User(String id, List<String> roles) can copy roles with List.copyOf in a compact constructor so adding a role to the caller's list does not alter the record."
      },
      {
        "title": "Sealed Classes",
        "body": "A sealed class or interface restricts direct permitted subtypes. A permitted subtype declares an appropriate final, sealed, or non-sealed status, with records implicitly final.",
        "example": "A sealed PaymentResult can permit only Paid and Declined, helping callers write an exhaustive switch over those two outcomes."
      }
    ],
    "exercise": {
      "prompt": "Model an account that rejects invalid withdrawals without exposing a public balance setter.",
      "answer": "Keep balance private. Validate the opening amount in the constructor and put changes behind deposit and withdraw. Check the amount and available balance before modifying the field."
    }
  },
  "8": {
    "sections": [
      {
        "title": "Inheritance Basics",
        "body": "Inheritance models a substitutable kind of an existing type. Use it when a caller of the parent contract can safely receive the child. Composition can be clearer when you only want to reuse behavior.",
        "example": "A ReadOnlyStore should not inherit a WritableStore contract if put must always fail. It can implement a read-only interface instead."
      },
      {
        "title": "extends Keyword",
        "body": "A class extends one class and may implement multiple interfaces. Without an explicit superclass, a regular class ultimately inherits from Object.",
        "example": "class CardPayment extends Payment implements Auditable, Refundable has one superclass and two interface contracts."
      },
      {
        "title": "super Keyword",
        "body": "Use super.method() to call the superclass implementation of an overridden method. Use super(...) to invoke a superclass constructor.",
        "example": "An ExpressOrder override can return super.shippingCost() + 400 so the parent calculation remains centralized."
      },
      {
        "title": "Method Overriding",
        "body": "An overriding instance method needs a compatible signature, return type, visibility, and checked exception contract. Add @Override so the compiler catches accidental overloads.",
        "example": "If the parent defines send(String), a subclass's send(Object) is an overload. @Override on it catches the mismatch."
      },
      {
        "title": "Constructor Chaining",
        "body": "Constructor chaining ensures superclass initialization happens before the subclass's instance initialization. Avoid calling overridable methods during construction because the subclass fields may still hold defaults.",
        "example": "If a superclass constructor prints \"base\" and a subclass field initializer prints \"field\", new Child() prints \"base\" before \"field\"."
      },
      {
        "title": "Object Class",
        "body": "Object provides methods including equals, hashCode, toString, and getClass. When overriding equals for value semantics, maintain a compatible hashCode contract.",
        "example": "If two UserId values compare equal by their id field, they must produce equal hash codes so a HashSet can recognize duplicates."
      },
      {
        "title": "instanceof Operator",
        "body": "instanceof checks the runtime type and returns false for null. With pattern matching, if (value instanceof String text) makes text available in the branch where the match is known to hold.",
        "example": "if (message instanceof String text) lets the branch call text.length(). When message is null, the test is false."
      }
    ],
    "exercise": {
      "prompt": "A superclass constructor calls an overridden method that reads a subclass field. Why can it read zero?",
      "answer": "Dynamic dispatch calls the subclass method before the subclass's instance field initializers have run."
    }
  },
  "9": {
    "sections": [
      {
        "title": "Polymorphism Basics",
        "body": "A common type lets callers use different implementations through a stable contract. A Payment gateway reference can select card or bank transfer behavior through the object it holds.",
        "example": "A checkout method accepts PaymentMethod. Passing CardPayment or BankTransfer changes how pay executes while checkout keeps the same call."
      },
      {
        "title": "Compile-Time Polymorphism",
        "body": "Overload resolution uses compile-time types. If print(Object) and print(String) both exist, an Object variable holding a String selects print(Object).",
        "example": "With show(Object) and show(Integer), Number n = 3; show(n) chooses show(Object), because the declared type Number is not convertible to Integer for the argument."
      },
      {
        "title": "Runtime Polymorphism",
        "body": "Runtime polymorphism applies to overridden instance methods. The implementation for the actual receiver class runs even when the variable is declared as an interface.",
        "example": "With PaymentMethod method = new CardPayment(), method.pay() invokes CardPayment's implementation of the selected interface method."
      },
      {
        "title": "Dynamic Method Dispatch",
        "body": "Dynamic dispatch selects the implementation after the compiler selects the method signature. Static methods are hidden, fields are selected by declared type, and neither follows instance-method overriding rules.",
        "example": "If a Child overrides name() but hides a static kind(), a Parent variable containing Child dispatches name() to Child. A qualified Parent.kind() is resolved to Parent."
      },
      {
        "title": "Covariant Return Types",
        "body": "A covariant return narrows an overridden method's return type. A subclass overriding Factory.create() can return Widget where its parent declares an Object result.",
        "example": "If a parent method returns Number, an override can return Integer. The override still satisfies callers that expect a Number."
      }
    ],
    "exercise": {
      "prompt": "Given Object value = \"hi\", which overload runs for print(value) if print(Object) and print(String) exist?",
      "answer": "print(Object). The compiler uses the declared type for overloading. Runtime dispatch can still select an override of that chosen signature."
    }
  },
  "10": {
    "sections": [
      {
        "title": "Abstract Classes",
        "body": "An abstract class can keep shared instance state, run constructors, and mix implemented and abstract behavior. Use it when related implementations share a meaningful base.",
        "example": "An abstract Exporter can store an output path and implement common validation while CSV and JSON subclasses supply encoding behavior."
      },
      {
        "title": "Abstract Methods",
        "body": "An abstract method states the required operation without a body. A concrete subclass must supply implementations for the abstract methods it inherits.",
        "example": "An abstract encode(Row row) forces each concrete exporter to define its row format before it can be instantiated."
      },
      {
        "title": "Interfaces",
        "body": "An interface describes a contract and supports multiple implementation inheritance. Common examples include Runnable for an operation and Comparator for ordering.",
        "example": "A PdfReport can implement Printable and Closeable, exposing printing and cleanup through two different contracts."
      },
      {
        "title": "Default Methods",
        "body": "A default method gives an inherited implementation. If unrelated interfaces supply conflicting defaults, the implementing class must resolve the conflict explicitly.",
        "example": "If Left and Right both provide default String label(), a class implementing both can override label() and return Left.super.label()."
      },
      {
        "title": "Static Interface Methods",
        "body": "Static interface methods belong to the interface itself. Call InterfaceName.method() because implementing types do not inherit them as instance methods.",
        "example": "Comparator.comparing(Order::id) is called on Comparator. It does not become an instance method on each comparator."
      },
      {
        "title": "Private Interface Methods",
        "body": "Private interface methods share implementation among default or static methods in the same interface. Implementing classes cannot call them as part of the contract.",
        "example": "An interface's private formatName helper can be used by two default display methods. Callers only see the display methods."
      },
      {
        "title": "Functional Interfaces",
        "body": "A functional interface has one abstract method in its functional contract. A lambda can implement Predicate<T>, whose test operation returns a boolean.",
        "example": "Predicate<Order> eligible = order -> order.total() > 0 gives the variable an executable boolean rule."
      },
      {
        "title": "Marker Interfaces",
        "body": "A marker interface has no required operations. Serializable marks a type as eligible for Java object serialization. Applications can also use annotations when they need metadata rather than a type relationship.",
        "example": "Serializable supplies no methods. ObjectOutputStream checks the type relationship when deciding how to handle an object graph."
      }
    ],
    "exercise": {
      "prompt": "Two unrelated interfaces define the same default method label(). How can a class choose the left implementation?",
      "answer": "Override label() and delegate with Left.super.label(). The explicit override resolves the default conflict."
    }
  },
  "11": {
    "sections": [
      {
        "title": "Encapsulation Basics",
        "body": "Encapsulation keeps the representation behind behavior. A stack can switch from an array to a deque while preserving push and pop semantics.",
        "example": "A Cart can store items in a list today and a map next month. addProduct and total remain usable when their contracts stay stable."
      },
      {
        "title": "Data Hiding",
        "body": "Data hiding protects the representation from direct mutation. If a getter returns an internal ArrayList, callers can modify it despite the field being private.",
        "example": "If cart.items() returns the internal ArrayList, callers could call clear() without applying cart rules. Return a copy or a purpose-built view for the contract."
      },
      {
        "title": "Immutable Classes",
        "body": "For immutable classes, make fields final, complete validation in the constructor, and defensively copy mutable inputs and outputs. An unmodifiable list structure still can contain mutable elements.",
        "example": "Copy a mutable byte[] in both the constructor and accessor of an immutable token. Copying on only one boundary leaves the other boundary open."
      }
    ],
    "exercise": {
      "prompt": "A class copies its input with List.copyOf but stores mutable objects inside it. Can callers still change what they observe?",
      "answer": "Yes, if they share references to mutable elements. Use immutable elements or copy them according to the class's contract."
    }
  },
  "12": {
    "sections": [
      {
        "title": "Packages",
        "body": "Packages group types and provide a package-private access boundary. Same-named classes in separate packages have different qualified names.",
        "example": "billing.Invoice and shipping.Invoice can coexist. A source file can use a fully qualified name when both appear in the same calculation."
      },
      {
        "title": "import Statement",
        "body": "An import shortens a type name in source. import java.util.* imports accessible types in that package, not its subpackages.",
        "example": "import java.util.* makes List available but does not import java.util.concurrent.ExecutorService."
      },
      {
        "title": "Static Import",
        "body": "Static import lets source code name an accessible static member directly. Use it sparingly where it improves readability, such as assertEquals in tests.",
        "example": "import static java.lang.Math.max allows max(3, 7). Without it, qualify the call as Math.max(3, 7)."
      },
      {
        "title": "Java Modules (JPMS)",
        "body": "JPMS modules specify readability and package exposure. exports grants normal access to public API types, while opens permits deeper reflective access.",
        "example": "A module can export payments.api and leave payments.internal hidden. An ORM needing reflective access can get a qualified opens for its entity package."
      },
      {
        "title": "module-info.java",
        "body": "module-info.java declares a named module. A module can say requires java.sql and exports prep.api. Adding an import cannot replace a missing requires or exports directive.",
        "example": "A module compiling JDBC code adds requires java.sql to module-info.java. The source still imports Connection if it wants the short type name."
      }
    ],
    "exercise": {
      "prompt": "A reflection framework needs access to private fields of one package. Which directive expresses that more precisely than exporting the package?",
      "answer": "Use opens package.name to framework.module for qualified reflective access. An exports directive serves regular API access."
    }
  },
  "13": {
    "sections": [
      {
        "title": "Exception Basics",
        "body": "An exception represents abrupt completion of an operation. Exceptions propagate up the stack until a matching handler catches them, unwinding intervening calls.",
        "example": "If parse throws NumberFormatException and the caller has no handler, the exception propagates to the caller's caller until a matching boundary handles it."
      },
      {
        "title": "try-catch Block",
        "body": "Use try-catch around operations you can handle. Catch specific types, and either recover, translate with the cause intact, or let the exception propagate.",
        "example": "A configuration reader can catch NoSuchFileException and choose a default only when missing files are allowed. Other I/O failures should stay visible."
      },
      {
        "title": "Multiple Catch Blocks",
        "body": "Catch order matters. Put narrower types ahead of broader ones. Multi-catch is useful for unrelated exception types handled the same way.",
        "example": "Catch FileNotFoundException before IOException when the missing-file case is handled differently. Putting the broader catch first makes the narrower catch unreachable."
      },
      {
        "title": "finally Block",
        "body": "Finally normally runs when control leaves try or catch, including through return or throw. Returning or throwing from finally can hide the original outcome, and process termination can prevent finally from running.",
        "example": "A finally block can release a lock after a failed update. Returning from that finally block could replace the original exception."
      },
      {
        "title": "throw Keyword",
        "body": "throw raises one throwable instance, such as new IllegalArgumentException(\"count must be positive\").",
        "example": "if (quantity <= 0) throw new IllegalArgumentException(\"quantity must be positive\"); rejects the bad argument immediately."
      },
      {
        "title": "throws Keyword",
        "body": "throws declares exceptions a method may propagate. Callers must handle or declare checked exceptions that the compiler finds can escape.",
        "example": "A readFile(Path path) method that declares throws IOException makes callers handle or propagate that checked failure."
      },
      {
        "title": "Checked vs Unchecked Exceptions",
        "body": "Checked exceptions exclude RuntimeException and Error families. Use exception types according to the method contract and the caller's ability to handle the failure.",
        "example": "Files.readString may throw the checked IOException. Integer.parseInt can throw the unchecked NumberFormatException."
      },
      {
        "title": "Custom Exceptions",
        "body": "A custom exception can clarify a domain failure. Include context and preserve a cause when translating a lower-level exception. Avoid exposing secrets in messages.",
        "example": "Define InsufficientStockException when an order caller should distinguish a stock problem from an infrastructure failure."
      },
      {
        "title": "try-with-resources",
        "body": "Try-with-resources closes AutoCloseable resources in reverse declaration order. When the body and close both throw, the body exception is primary and close failures can be inspected with getSuppressed().",
        "example": "If process() throws and close() also throws in a try-with-resources block, the process failure remains primary. getSuppressed() returns the close failure."
      },
      {
        "title": "Exception Chaining",
        "body": "Chain exceptions with new DomainException(message, cause) to preserve the original stack and type for diagnosis.",
        "example": "When a query fails, throwing new OrderReadException(\"Could not load order\", cause) keeps the SQL exception available for diagnostics."
      }
    ],
    "exercise": {
      "prompt": "A file read throws IOException and the resource close throws another IOException. Which is propagated?",
      "answer": "The read exception propagates. The close exception is listed as suppressed, so the original failure remains visible."
    }
  },
  "14": {
    "practiceTopic": "Collections",
    "sections": [
      {
        "title": "Collections Overview",
        "body": "Choose the collection by required ordering, duplicates, lookup patterns and mutation. List, Set, Queue, and Deque extend Collection. Map is a separate key-value abstraction.",
        "example": "Use a list for checkout lines, a set for distinct coupon IDs, a map for customer lookup, and a deque for pending jobs."
      },
      {
        "title": "Collection Interface",
        "body": "Collection exposes shared operations such as size, contains, add, and iteration. Individual mutations can be optional, so an unmodifiable implementation may reject add.",
        "example": "A method that only prints items can accept Collection<String> and iterate. It need not require ArrayList or assume add is supported."
      },
      {
        "title": "List Interface",
        "body": "List preserves positional order and permits duplicates. List.of creates an unmodifiable list that rejects null elements. Arrays.asList produces a fixed-size view backed by the array.",
        "example": "Arrays.asList(backing).set(0, \"new\") updates backing[0]. Calling add on the fixed-size view throws UnsupportedOperationException."
      },
      {
        "title": "ArrayList",
        "body": "ArrayList offers constant-time index access and amortized constant-time append. Inserting in the middle shifts a suffix. Capacity and size are different.",
        "example": "An ArrayList is a good match for reading order lines by index. Inserting each new line at index zero repeatedly shifts the old lines."
      },
      {
        "title": "LinkedList",
        "body": "LinkedList is a doubly linked list and deque. Finding an arbitrary index takes traversal. Removing a node through an existing iterator position avoids a second search.",
        "example": "A LinkedList iterator already at the middle can remove its current element directly. Repeatedly calling get(i) from 0 to size can make a full traversal quadratic."
      },
      {
        "title": "Vector",
        "body": "Vector is a legacy resizable list with synchronized methods. A sequence such as check-then-add still needs coordination. Choose based on the actual concurrency and iteration requirements.",
        "example": "With a shared Vector, if (!items.contains(id)) items.add(id) can still insert the same id twice. Lock the compound check-and-write or choose an atomic set operation."
      },
      {
        "title": "Stack",
        "body": "Stack is a legacy LIFO type built on Vector. Prefer Deque and use push, peek, and pop at the same end.",
        "example": "Use Deque<String> path = new ArrayDeque<>(); push(\"a\"); push(\"b\"); pop() then returns \"b\"."
      },
      {
        "title": "Set Interface",
        "body": "Set prevents duplicates according to its implementation's equality or ordering rules. TreeSet treats values that compare as zero as the same set element.",
        "example": "A TreeSet using Comparator.comparing(Order::total) treats two orders with the same total as duplicates. Add thenComparing(Order::id) if both should remain."
      },
      {
        "title": "HashSet",
        "body": "HashSet uses hashing and equality and provides no encounter order guarantee. Keep fields used by equals and hashCode stable while an element is stored.",
        "example": "Adding \"paid\" twice to a HashSet yields size 1. Iterating it may show a different order from insertion."
      },
      {
        "title": "LinkedHashSet",
        "body": "LinkedHashSet provides insertion-order traversal by default while preserving uniqueness.",
        "example": "Adding \"ops\", \"api\", then \"ops\" to a LinkedHashSet leaves [ops, api] in traversal order."
      },
      {
        "title": "TreeSet",
        "body": "TreeSet keeps items sorted and supports navigation such as floor and ceiling. A comparator that ignores an ID may collapse distinct objects into one entry.",
        "example": "A TreeSet of [2, 5, 9] returns 5 for ceiling(4) and 2 for floor(4)."
      },
      {
        "title": "Queue Interface",
        "body": "Queue exposes operations to add, inspect, and remove the head. Use offer, peek, and poll for special-value outcomes rather than the exception-throwing forms.",
        "example": "For an empty order queue, poll returns null and remove throws NoSuchElementException."
      },
      {
        "title": "PriorityQueue",
        "body": "PriorityQueue removes according to priority. Iterating it does not produce a sorted traversal. Repeated poll operations retrieve items in priority order.",
        "example": "A PriorityQueue of (3, 1, 2) returns 1 on the first poll. Its iterator does not promise [1, 2, 3]."
      },
      {
        "title": "Deque Interface",
        "body": "Deque works at both ends. Use addLast and pollFirst for FIFO, or push and pop for LIFO.",
        "example": "Offer jobs at the back and poll at the front for FIFO. Use the same deque's front for both push and pop in a stack."
      },
      {
        "title": "ArrayDeque",
        "body": "ArrayDeque is a resizable deque with no null elements. It works well for a single-threaded queue or stack.",
        "example": "Add \"A\" and \"B\" at the back of an ArrayDeque. removeFirst returns \"A\", while removeLast then returns \"B\"."
      },
      {
        "title": "Map Interface",
        "body": "Map associates unique keys with values. With null-permitting maps, get returning null can mean either absence or a mapped null. containsKey distinguishes them.",
        "example": "If a null-permitting map stores key \"x\" with value null, get(\"x\") and get(\"y\") can both return null, but only containsKey(\"x\") is true."
      },
      {
        "title": "HashMap",
        "body": "HashMap provides expected constant-time lookup with well-distributed hashes. It provides no iteration order guarantee and permits one null key.",
        "example": "A HashMap is suitable for looking up orders by ID when callers do not rely on iteration order. Mutating an ID object's equality fields after insertion can break lookup."
      },
      {
        "title": "LinkedHashMap",
        "body": "LinkedHashMap ordinarily preserves insertion order and can also be configured for access order. Access order supports eviction policies, but separate concurrency control may be required.",
        "example": "A LinkedHashMap in access-order mode moves a successfully accessed entry toward the end. The first entry then represents the least recently accessed mapping."
      },
      {
        "title": "TreeMap",
        "body": "TreeMap sorts keys with natural ordering or a comparator. Use subMap for a range view and explain whether its boundaries are inclusive.",
        "example": "For a TreeMap of timestamps, subMap(start, true, end, false) retrieves a start-inclusive and end-exclusive time range."
      },
      {
        "title": "Hashtable",
        "body": "Hashtable is a legacy synchronized map that rejects null keys and values. Its synchronized methods do not make an entire read-modify-write sequence atomic.",
        "example": "Hashtable.put(\"id\", null) throws NullPointerException. Moving a read-plus-write sequence into separate synchronized calls still leaves a gap."
      },
      {
        "title": "Concurrent Collections",
        "body": "ConcurrentHashMap supports concurrent retrievals and updates. Use merge or compute for per-key atomic updates. Choose CopyOnWriteArrayList when reads dominate and writes are rare.",
        "example": "ConcurrentHashMap.merge(\"login\", 1, Integer::sum) can update a per-key count atomically instead of combining get and put."
      },
      {
        "title": "Collections Utility Class",
        "body": "Collections supplies utilities for sorting, searching, and wrapping collections. An unmodifiable view can still reflect changes to the backing collection.",
        "example": "Collections.unmodifiableList(backing) rejects add through the wrapper. An add to backing still changes what the wrapper displays."
      },
      {
        "title": "Comparable & Comparator",
        "body": "Comparable defines natural ordering, while Comparator supplies an external ordering. Use comparing followed by thenComparing when you need stable tie-break criteria in sorted structures.",
        "example": "Order by price, then by ID, with Comparator.comparing(Order::price).thenComparing(Order::id). Equal prices no longer make differing IDs compare as equal."
      },
      {
        "title": "Iterator & ListIterator",
        "body": "Iterator advances forward and may support removal. ListIterator can move back and forward and can replace or insert if supported. Mutating a collection directly during iteration can invalidate a fail-fast iterator.",
        "example": "After next() returns a canceled order from a mutable list, iterator.remove() removes that element without invalidating the same iterator."
      }
    ],
    "exercise": {
      "prompt": "Count event names while retaining the order in which they first occur. Which map and update operation fit?",
      "answer": "Use LinkedHashMap with merge(name, 1, Integer::sum). It keeps the insertion order of keys while merge increments an existing count."
    }
  },
  "15": {
    "practiceTopic": "Generics",
    "sections": [
      {
        "title": "Generics Basics",
        "body": "Generics express expected types at compile time, so List<String> prevents the caller from adding an Integer. List<Integer> is not a subtype of List<Number>.",
        "example": "A List<String> can store \"java\", but adding 42 is a compile-time error. Without the type argument, unsafe casts might fail later at runtime."
      },
      {
        "title": "Generic Classes",
        "body": "A generic class declares a type parameter, such as Box<T>. Instances can choose different type arguments while sharing the class implementation.",
        "example": "Box<Integer> and Box<String> both use Box<T>. A get on the first returns an Integer to its caller without an explicit cast."
      },
      {
        "title": "Generic Methods",
        "body": "A generic method declares its type before the return type, as in static <T> T first(List<T> values). The compiler can infer T from arguments or target types.",
        "example": "Given static <T> T first(List<T> values), first(List.of(\"a\", \"b\")) is inferred as String and returns \"a\"."
      },
      {
        "title": "Bounded Type Parameters",
        "body": "Bounds constrain allowed types and provide operations. T extends Number permits calling doubleValue. An intersection bound can combine one class bound with interface bounds.",
        "example": "A method <T extends Number> can call value.doubleValue() for both Integer and BigDecimal arguments."
      },
      {
        "title": "Wildcards",
        "body": "Use ? extends T when reading T values from a producer and ? super T when writing T values to a consumer. A List<?> permits reading Object values, but its element type is unknown.",
        "example": "A List<? extends Number> can yield a Number but might actually be a List<Double>. A List<? super Integer> can accept an Integer safely."
      },
      {
        "title": "Type Erasure",
        "body": "Erasure removes most type parameters from runtime representations. The compiler may insert casts and bridge methods. Two overloads with the same erased signature are illegal.",
        "example": "Two overloads taking List<String> and List<Integer> both erase to a List parameter, so a compiler rejects the pair."
      },
      {
        "title": "Generic Restrictions",
        "body": "You cannot instantiate new T() or create new List<String>[n]. Use a factory or an array-producing function where needed. Reified array types and erased generic arguments have different runtime checks.",
        "example": "Instead of new T(), accept a Supplier<T>. Calling factory.get() lets the caller choose how to create the requested type."
      }
    ],
    "exercise": {
      "prompt": "Write the parameter types for copying Integers from a source list into either a List<Integer> or a List<Number>.",
      "answer": "Use List<? extends Integer> for the source and List<? super Integer> for the destination. The source supplies Integers and the destination can accept them."
    }
  },
  "16": {
    "sections": [
      {
        "title": "Lambda Expressions",
        "body": "A lambda implements the target functional interface. Its parameter types often come from context. Captured local variables must be final or effectively final.",
        "example": "Predicate<String> longEnough = value -> value.length() >= 3 returns false for \"Al\" and true for \"Ada\"."
      },
      {
        "title": "Method References",
        "body": "Method references shorten a lambda that delegates directly. String::length provides a receiver from the first functional argument, while builder::append binds a particular receiver.",
        "example": "Map a stream of names with String::length. Each incoming name is the receiver, so \"Ada\" becomes 3."
      },
      {
        "title": "Streams Basics",
        "body": "A stream describes a single traversal of a source. Calling filter or map builds a pipeline. A terminal operation requests results, and a sequential pipeline can process one element through several stages before reading the next. Once consumed, the stream cannot be reused. Call stream() again on the original list for another query.",
        "example": "var first = List.of(\"Al\", \"Ada\", \"Grace\").stream().filter(s -> s.length() > 2).map(String::toUpperCase).findFirst(); Al fails the filter. Ada passes and becomes ADA. The result is Optional[ADA], so the pipeline can stop before Grace."
      },
      {
        "title": "Stream Operations",
        "body": "Use filter to keep matching elements and map to transform each one. When a function returns a stream for each input, map gives you nested streams. flatMap joins their contents into one stream. An empty inner stream contributes zero elements.",
        "example": "var ids = List.of(List.of(3, 1), List.<Integer>of(), List.of(2, 3)).stream().flatMap(List::stream).distinct().toList(); The flattened values are 3, 1, 2, 3. Removing duplicates preserves the first occurrence of each ID, giving [3, 1, 2]. Using map(List::stream) would produce three streams."
      },
      {
        "title": "Intermediate Operations",
        "body": "Operation order changes the answer. A filter can pass matches downstream immediately. distinct remembers seen values, and sorted generally buffers the entire unsorted input. For the second-highest distinct salary, remove duplicates before skipping the highest value.",
        "example": "var second = List.of(90, 100, 100, 80).stream().distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst(); Sorting distinct values gives [100, 90, 80]. Skipping one leaves 90 first. Without distinct the answer would be 100. With fewer than two unique salaries, findFirst returns Optional.empty()."
      },
      {
        "title": "Terminal Operations",
        "body": "Choose a terminal operation based on the result you need. anyMatch can stop at the first match. findFirst respects encounter order, while findAny may return any element. reduce combines values into one result. For numeric totals, mapToInt followed by sum avoids boxing during accumulation.",
        "example": "var total = List.of(\"Java\", \"SQL\").stream().map(String::length).reduce(0, Integer::sum); The lengths are 4 and 3. Starting from zero gives 7. An empty stream returns the identity 0. The overload without an identity returns an empty Optional for empty input."
      },
      {
        "title": "Collectors",
        "body": "Use groupingBy to collect values by key. Its downstream collector decides what each group stores. Use counting() for frequencies or summingInt for totals. Use toMap for one value per key and specify a merge function when keys can repeat.",
        "example": "var counts = List.of(\"Java\", \"SQL\", \"Java\").stream().collect(Collectors.groupingBy(Function.identity(), Collectors.counting())); Java maps to 2L and SQL to 1L. Function.identity() uses each word as its own key. The counts are Long values. Map iteration order is unspecified, so compare entries independently of their printed order."
      },
      {
        "title": "Parallel Streams",
        "body": "A parallel reduction splits input into partitions and combines partial answers. The identity must leave a value unchanged and the operation must be associative, so regrouping is safe. Addition works with zero. Subtraction fails because (8 − 3) − 2 differs from 8 − (3 − 2).",
        "example": "var squares = List.of(1, 2, 3, 4).parallelStream().map(n -> n * n).toList(); The ordered result is [1, 4, 9, 16] even if workers finish out of order. A parallel forEach that appends to a shared ArrayList risks lost updates. For small inputs, splitting work can cost more than it saves. Benchmark with realistic data."
      },
      {
        "title": "Optional Class",
        "body": "Optional represents a present or absent result. orElse evaluates its fallback argument eagerly, while orElseGet calls its supplier only when absent. Prefer map or flatMap over unchecked get.",
        "example": "Optional.of(\"Ada\").orElse(loadDefault()) still calls loadDefault. Using orElseGet(this::loadDefault) skips the call when Ada is present."
      }
    ],
    "exercise": {
      "prompt": "Two invoices for customer A have amounts 40 and 60. What happens with Collectors.toMap(Invoice::customerId, Function.identity())? How would you keep both invoices or return a total per customer?",
      "answer": "The two-argument toMap throws IllegalStateException on the second A. Use Collectors.groupingBy(Invoice::customerId) to keep both invoices in a list. For integer amounts, invoices.stream().collect(Collectors.toMap(Invoice::customerId, Invoice::amount, Integer::sum)) merges 40 and 60 into 100. Choosing the last invoice instead would lose the first amount."
    }
  },
  "17": {
    "sections": [
      {
        "title": "File Class",
        "body": "File represents a path in the legacy API. Creating a File object does not create the file. Path and Files give richer operations and clearer exceptions.",
        "example": "new File(\"orders.csv\") constructs a path representation. The filesystem remains unchanged until an operation creates or writes the file."
      },
      {
        "title": "FileInputStream & FileOutputStream",
        "body": "FileInputStream and FileOutputStream read or write raw bytes. An input read can return fewer bytes than requested or -1 at end of file. Use try-with-resources to close both.",
        "example": "Copy a PNG with byte streams so decoded text rules cannot alter its bytes. Keep reading until the input returns -1."
      },
      {
        "title": "FileReader & FileWriter",
        "body": "FileReader and FileWriter work with characters and a charset. Pick UTF-8 explicitly when the data contract requires it.",
        "example": "Read a UTF-8 report with FileReader(file, StandardCharsets.UTF_8) so machine defaults do not change the decoded characters."
      },
      {
        "title": "BufferedReader & BufferedWriter",
        "body": "BufferedReader and BufferedWriter reduce underlying calls. readLine omits line terminators. A writer may need flush before another component can consume its data.",
        "example": "BufferedReader.readLine over \"one\\ntwo\\n\" returns \"one\" and then \"two\", without the newline characters."
      },
      {
        "title": "PrintWriter",
        "body": "PrintWriter provides print, println, and formatted text output. It records many output errors internally, so check checkError or use a writer that propagates failures.",
        "example": "If a PrintWriter cannot write to a full disk, inspect checkError after writing or use a writer whose methods throw the failure."
      },
      {
        "title": "Scanner Class",
        "body": "Scanner parses tokens using delimiters and locale-sensitive conversion. Closing a Scanner also closes a closeable input source, so respect ownership when it wraps shared input.",
        "example": "After a Scanner reads an integer from \"42\\nAda\", nextLine first returns the empty remainder. The next nextLine reads Ada."
      },
      {
        "title": "Serialization",
        "body": "Object serialization records a supported object graph. A serialVersionUID describes compatibility for Serializable classes. Prefer explicit data formats for long-lived interchange.",
        "example": "Writing a Serializable invoice also traverses its reachable serializable fields. Mark a derived cache field transient if it is irrelevant to the persisted form."
      },
      {
        "title": "Deserialization",
        "body": "ObjectInputStream reconstructs object graphs. Avoid deserializing untrusted Java objects. If legacy deserialization is required, use filters and restrict the allowed graph.",
        "example": "A service loading partner-provided files can use a schema-validated data format instead of feeding the bytes into ObjectInputStream."
      },
      {
        "title": "NIO Package",
        "body": "NIO provides buffers, channels, selectors, and charset support. ByteBuffer.flip prepares written bytes for reading by moving the position to zero and setting the limit.",
        "example": "A ByteBuffer with five bytes written has position 5. After flip(), position is 0 and limit is 5, so reads see only those bytes."
      },
      {
        "title": "Paths & Files",
        "body": "Path represents a filesystem location. Files provides operations such as readString, copy, move, and walk. Streams from Files.lines or Files.walk must be closed.",
        "example": "Use try-with-resources around Files.lines(path) while counting matching lines. Keeping the stream open unnecessarily can keep the file handle open."
      },
      {
        "title": "File Channels",
        "body": "FileChannel supports positional reads and writes, transfer, and memory mapping. Reads and transfers can be partial. Code must advance positions and handle end of input.",
        "example": "When copying with FileChannel.transferTo, use the number of bytes returned to advance the next offset. One call may transfer fewer bytes than requested."
      }
    ],
    "exercise": {
      "prompt": "How would you count UTF-8 lines from a large file without loading them all?",
      "answer": "Use try (var lines = Files.lines(path, StandardCharsets.UTF_8)) { return lines.count(); }. The stream reads lazily and closes even when counting fails."
    }
  },
  "18": {
    "practiceTopic": "Concurrency",
    "sections": [
      {
        "title": "Thread Basics",
        "body": "Threads allow work to overlap. Shared mutable state needs a design for ordering, visibility, and atomicity.",
        "example": "A request handler and a background cleanup task can overlap. If both update one cache, choose a thread-safe data structure and coordinate multi-step changes."
      },
      {
        "title": "Creating Threads",
        "body": "Call start on a Thread to schedule work. Calling run directly invokes an ordinary method in the current thread.",
        "example": "new Thread(job).start() schedules job independently. new Thread(job).run() calls job on the current thread."
      },
      {
        "title": "Thread Lifecycle",
        "body": "The Java states are NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, and TERMINATED. RUNNABLE includes threads eligible to run, and BLOCKED specifically covers monitor entry.",
        "example": "A thread trying to enter a synchronized block that another thread owns is BLOCKED. A thread waiting in join() can be WAITING."
      },
      {
        "title": "Thread Methods",
        "body": "join waits for termination. sleep pauses the current thread for a duration and does not release owned monitors. interrupt requests cooperative cancellation.",
        "example": "After worker.join() returns normally, the joining thread can observe writes completed by worker before it terminated."
      },
      {
        "title": "Thread Priority",
        "body": "Thread priority is a scheduling hint for platform threads. Avoid relying on it for correctness or fairness. Virtual threads have a fixed priority.",
        "example": "Raising a worker's priority cannot guarantee it wins a race. Synchronize the operation that must happen first."
      },
      {
        "title": "Synchronization",
        "body": "synchronized provides mutual exclusion and visibility through the same monitor. Correctness depends on consistently using the monitor that guards the state.",
        "example": "Two threads can safely increment a shared counter under synchronized(lock) when every access requiring coordination uses that same lock."
      },
      {
        "title": "Synchronized Blocks",
        "body": "A synchronized block lets you guard a specific critical section with an explicit lock object. Keep unrelated or potentially blocking operations outside the critical section when appropriate.",
        "example": "Protect a balance update inside synchronized(accountLock), then perform unrelated logging outside the critical section."
      },
      {
        "title": "volatile Keyword",
        "body": "Volatile orders handoffs through a field. It can publish a flag and earlier writes, while an increment still needs an atomic operation or lock.",
        "example": "A producer writes a result, then writes volatile ready = true. A reader observing ready as true can use the previously published result, subject to the publication contract."
      },
      {
        "title": "Deadlock",
        "body": "Deadlock can occur when threads hold resources and wait in a cycle. Use a consistent lock order or avoid holding one lock while acquiring another.",
        "example": "Transfer A → B and transfer B → A can deadlock if each grabs the source lock first. Always order locks by a stable account ID."
      },
      {
        "title": "Thread Communication",
        "body": "wait releases the monitor while waiting and reacquires it before returning. Use a loop around the condition because wakes can be spurious or the condition may change. notifyAll wakes contenders to recheck it.",
        "example": "A consumer waiting for a queue item uses while (queue.isEmpty()) lock.wait(). On wake, another consumer may already have taken the item."
      },
      {
        "title": "Thread Pools",
        "body": "A thread pool controls execution resources. Choose a bounded queue and rejection behavior when input can exceed capacity. Size CPU and blocking workloads differently.",
        "example": "A two-worker pool with a queue capacity of 100 can reject the next task when both workers and all queue slots are busy. Decide how the caller should handle overload."
      },
      {
        "title": "Executor Framework",
        "body": "ExecutorService separates task submission from execution policy. Shut it down or use its scoped close where supported. Account for rejected tasks and tasks that do not respond to cancellation.",
        "example": "Submit reports via an ExecutorService and shut it down when the reporting component stops. Tasks submitted after shutdown are rejected."
      },
      {
        "title": "Callable & Future",
        "body": "Callable can return a value or throw. Future.get waits and may wrap a task failure in ExecutionException. Cancellation with interruption remains cooperative.",
        "example": "Callable<Integer> can return a query row count. Future.get waits for it and reports task failures through ExecutionException."
      },
      {
        "title": "CompletableFuture",
        "body": "CompletableFuture composes stages. thenApply transforms a value and thenCompose flattens a future-returning function. Supply an executor when the default policy is inappropriate.",
        "example": "thenCompose(order -> fetchCustomer(order.customerId())) chains a future-returning lookup. thenApply would wrap the returned future inside another stage."
      },
      {
        "title": "Locks & Conditions",
        "body": "Lock supports acquisition modes such as interruptible or timed acquisition. Condition.await releases the lock while waiting and reacquires it before returning. Check the predicate in a loop.",
        "example": "A bounded queue can signal notEmpty through a Condition after adding an item. A consumer waits in a loop and checks the predicate under the same lock."
      },
      {
        "title": "ReentrantLock",
        "body": "ReentrantLock lets the owning thread acquire again. Pair each successful lock call with unlock in a finally block. Timed tryLock can support deadlines.",
        "example": "After tryLock(50, MILLISECONDS) succeeds, unlock in finally. If it returns false, skip unlock because this thread did not acquire ownership."
      },
      {
        "title": "ReadWriteLock",
        "body": "ReadWriteLock allows shared readers and an exclusive writer. Evaluate whether the read-heavy workload justifies the extra coordination. Do not assume a read lock can be upgraded.",
        "example": "Many readers can hold a read lock on a pricing table at once. A writer takes the write lock exclusively to replace the table."
      },
      {
        "title": "Semaphore",
        "body": "Semaphore caps concurrent access with permits. Release only a permit you acquired, usually in finally. It does not bound the number of waiting tasks by itself.",
        "example": "A semaphore with 20 permits caps simultaneous calls to a partner API at 20 when each call acquires one permit and releases it in finally."
      },
      {
        "title": "CountDownLatch",
        "body": "CountDownLatch opens when its count reaches zero. It is a one-shot coordination primitive for readiness or completion.",
        "example": "Three workers each count down a latch after initialization. The service starts accepting traffic only after await returns."
      },
      {
        "title": "CyclicBarrier",
        "body": "CyclicBarrier lets a fixed set of participants wait at a reusable rendezvous. Failed or interrupted waits can break the barrier for others.",
        "example": "A tournament simulator can use a barrier to wait for all participants after each round, then reuse it for the next round."
      },
      {
        "title": "Fork/Join Framework",
        "body": "ForkJoinPool schedules recursive parallel tasks with work stealing. Use it for suitable CPU work and avoid unmanaged blocking.",
        "example": "Split a large array sum into independent ranges. Fork/join workers can steal outstanding ranges from busy peers."
      },
      {
        "title": "Atomic Classes",
        "body": "Atomic classes provide operations such as compareAndSet and incrementAndGet for individual values. Multiple related fields still need a shared invariant strategy.",
        "example": "AtomicInteger.incrementAndGet updates one counter atomically. Two counters forming a joint quota still need a way to protect the invariant across both."
      },
      {
        "title": "Virtual Threads (Project Loom)",
        "body": "Virtual threads are useful for workloads that spend time blocked. Java 21–23 monitor pinning guidance differs from Java 24 and later. The advanced chapter explains carrier behavior and capacity limits.",
        "example": "A virtual thread per HTTP request can make blocking waits cheaper. A 20-connection database pool still limits simultaneous database calls to 20."
      }
    ],
    "exercise": {
      "prompt": "Two methods acquire account locks in opposite order. How can transfers avoid the resulting deadlock?",
      "answer": "Choose a stable ordering, such as a unique immutable account ID, and acquire both locks in that order in every transfer path."
    }
  },
  "19": {
    "sections": [
      {
        "title": "Memory Model Basics",
        "body": "The JMM describes which actions threads may observe. Happens-before can be established by synchronization, volatile access, and thread start or join. It is distinct from the physical layout of runtime memory.",
        "example": "A monitor unlock followed by a lock on that same monitor lets the second thread observe writes protected by the first. Separate unrelated locks do not create that handoff."
      },
      {
        "title": "Heap & Stack",
        "body": "Objects are conceptually allocated on the JVM heap. Each thread has stack frames for method calls and local values. A local reference can point to a shared heap object.",
        "example": "A method's local order reference sits in its call frame. The referenced Order object can be reachable from another thread through a shared cache."
      },
      {
        "title": "Garbage Collection",
        "body": "GC can reclaim unreachable objects. An object can be unused by business logic while still reachable from a static field, thread, or collection.",
        "example": "Setting a local reference to null does not free the referenced object if a global registry still points to it."
      },
      {
        "title": "GC Algorithms",
        "body": "Tracing collectors discover reachable objects and reclaim unreachable storage. Copying moves survivors, marking identifies live objects, and sweep or compaction reclaims fragmented space. Modern collectors combine these techniques differently.",
        "example": "A copying collector can reclaim an entire region once it has moved surviving objects. Mark-based work first identifies what is reachable before deciding what can be reclaimed."
      },
      {
        "title": "Memory Leaks",
        "body": "Diagnose a suspected leak by comparing live heap after collections and inspecting what retains growing object graphs. A heap dump with dominator and GC-root paths can identify retention.",
        "example": "If the live heap keeps rising after collections, inspect which objects retain the growing graph. A static map with no eviction is a plausible retaining path."
      },
      {
        "title": "Weak References",
        "body": "A weak reference does not keep its referent strongly reachable. The collector may clear it when the object becomes weakly reachable, so weak caches can lose entries freely.",
        "example": "A WeakHashMap can drop an entry once its key loses strong reachability. Do not use that behavior when an entry must stay until a business deadline."
      },
      {
        "title": "Soft References",
        "body": "A soft reference may be cleared at the collector's discretion in response to memory demand. Use explicit cache bounds when eviction predictability matters.",
        "example": "Using only SoftReference for a cache makes hit rates depend on garbage collection. A size-limited cache offers an explicit retention policy instead."
      },
      {
        "title": "Phantom References",
        "body": "A phantom reference is used to observe post-mortem reachability via a ReferenceQueue. Its get always returns null. Prefer explicit resource cleanup and treat cleanup callbacks as a fallback.",
        "example": "A PhantomReference registered with a ReferenceQueue can be enqueued after the tracked object becomes phantom reachable. Its get method cannot retrieve the object."
      }
    ],
    "exercise": {
      "prompt": "A cache grows after each batch. Restarting the JVM clears it, but GC never removes the entries. What should you inspect?",
      "answer": "Check post-GC live heap and inspect a heap dump for retained-size dominators and paths to roots, such as a static map that still references entries."
    }
  },
  "20": {
    "sections": [
      {
        "title": "Annotation Basics",
        "body": "Annotations attach metadata to supported program elements. An annotation alone does not change execution. A compiler, processor, or framework must interpret it.",
        "example": "Adding @Audited to a method changes nothing on its own. An interceptor or other consumer must read the annotation and record the event."
      },
      {
        "title": "Built-in Annotations",
        "body": "Override asks the compiler to check overriding. Deprecated marks an API to avoid in new code. SuppressWarnings silences named diagnostics and should be scoped narrowly.",
        "example": "An @Override annotation on send(Object) reports an error when the parent defines only send(String), catching an accidental overload."
      },
      {
        "title": "Custom Annotations",
        "body": "Declare an annotation with @interface. Properties are declared as methods, can have defaults, and use supported element types. Use Target to limit where the annotation applies.",
        "example": "Declare @interface Retry { int attempts() default 3; }. A method annotated @Retry(attempts = 5) supplies a different value to a framework that reads it."
      },
      {
        "title": "Retention Policy",
        "body": "SOURCE retention discards metadata after compilation. CLASS can survive in bytecode without runtime reflection. RUNTIME lets reflective consumers inspect it.",
        "example": "A compile-time code generator can use SOURCE metadata. A runtime router inspecting @Route through reflection needs RUNTIME retention."
      },
      {
        "title": "Annotation Processing",
        "body": "Annotation processors examine program elements during compilation and can generate sources or diagnostics. They work with a model of types even before the compiled classes are loadable.",
        "example": "A processor can generate a factory for types marked @AutoFactory while compiling. The generated source becomes part of the build."
      }
    ],
    "exercise": {
      "prompt": "A framework calls getAnnotation at runtime, but your custom annotation is missing. What should you check?",
      "answer": "Check that the annotation declares RetentionPolicy.RUNTIME and is applied to the element the framework actually inspects."
    }
  },
  "21": {
    "sections": [
      {
        "title": "Reflection Basics",
        "body": "Reflection inspects or invokes members through runtime metadata. Use it at boundaries such as serialization or dependency injection where types are discovered dynamically.",
        "example": "A test runner can discover methods with a test annotation and invoke them without listing each test in its own source code."
      },
      {
        "title": "Class Object",
        "body": "Obtain a Class object with a class literal, getClass, or Class.forName. Class.forName normally initializes the class in its single-argument form.",
        "example": "String.class refers to the type metadata directly. Calling getClass() on new StringBuilder() returns StringBuilder's Class object."
      },
      {
        "title": "Inspecting Classes",
        "body": "getMethods returns public methods, including inherited ones. getDeclaredMethods returns methods declared on the target class, including private ones.",
        "example": "If Child inherits a public name() from Parent, Child.class.getMethods() includes it. getDeclaredMethods() includes it only if Child declares it."
      },
      {
        "title": "Accessing Fields & Methods",
        "body": "Fields and methods can be read or invoked through reflective objects, subject to access checks and modules. InvocationTargetException wraps exceptions thrown by an invoked method.",
        "example": "If an invoked method throws IllegalStateException, Method.invoke reports InvocationTargetException. Read getCause() to see the original failure."
      },
      {
        "title": "Creating Instances Dynamically",
        "body": "Use getDeclaredConstructor(...).newInstance(...) to call a constructor. Arguments must match a selected signature and access rules still apply.",
        "example": "Use Widget.class.getDeclaredConstructor(String.class).newInstance(\"A\") to select a one-String constructor, subject to access checks."
      },
      {
        "title": "Reflection Use Cases",
        "body": "Reflection powers serializers, test runners, and plugin frameworks. Prefer static contracts for ordinary code paths. Cache discovered metadata when frequent lookup is measured as expensive.",
        "example": "A serializer can build field metadata once for an Order type and reuse it for thousands of instances. That avoids redoing the reflective lookup for every object."
      }
    ],
    "exercise": {
      "prompt": "You need private fields declared in the class, excluding inherited fields. Which method do you use?",
      "answer": "getDeclaredFields(). It includes private declared fields, while getFields finds public fields and can include inherited ones."
    }
  },
  "22": {
    "sections": [
      {
        "title": "Networking Basics",
        "body": "Clients and servers communicate using an address, a transport, and an application protocol. TCP is an ordered byte stream. UDP is datagram-oriented and applications handle loss or reordering if required.",
        "example": "Sending \"one\" and \"two\" over TCP can yield one read containing \"onetwo\". With UDP the messages are separate datagrams, but delivery is not guaranteed."
      },
      {
        "title": "InetAddress",
        "body": "InetAddress represents an IP address and can resolve host names. Resolution can fail or block, and a name may map to multiple IPv4 or IPv6 addresses.",
        "example": "InetAddress.getAllByName(\"example.com\") can return several addresses. Handle resolution failure separately from a connection timeout."
      },
      {
        "title": "URL Class",
        "body": "Prefer constructing and validating resource identifiers as URI values. Convert to URL when a URL-based API requires it. URL and URI expose different behaviors.",
        "example": "URI.create(\"https://example.com/a%20b\") captures the encoded path. Convert it to URL only if a legacy API needs a URL."
      },
      {
        "title": "URLConnection",
        "body": "URLConnection is a legacy abstraction for accessing a resource. Set connect and read timeouts and close response streams. Prefer HttpClient for new HTTP code.",
        "example": "A URLConnection with a read timeout can fail rather than waiting indefinitely for the peer to send bytes. Close the stream after reading."
      },
      {
        "title": "Sockets",
        "body": "Socket is one endpoint of a connected TCP stream. Set timeouts and agree on framing, because separate writes may arrive in one read or one message may span multiple reads.",
        "example": "A length-prefixed protocol sends the byte count first, then reads exactly that many bytes. Socket.read alone does not promise one complete message."
      },
      {
        "title": "Server Sockets",
        "body": "ServerSocket binds a local port and accept returns a connected Socket for a client. Keep connection handling bounded so one slow client cannot block accepting every other connection.",
        "example": "A ServerSocket listening on one port returns a separate connected Socket from accept() for each client. Keep client handling separate from the accept loop."
      },
      {
        "title": "Datagram Sockets (UDP)",
        "body": "DatagramSocket sends or receives message-sized packets. Set a receive timeout where appropriate. A receive buffer that is too small can truncate a datagram.",
        "example": "If a received datagram is 1400 bytes and the packet buffer is 512 bytes, the datagram can be truncated. A second read does not recover its remainder."
      },
      {
        "title": "HTTP Client",
        "body": "java.net.http.HttpClient supports synchronous and asynchronous calls through send and sendAsync. Configure timeouts and handle status codes. Reuse the client when practical.",
        "example": "An HttpClient call that returns HTTP 404 still delivered an HTTP response. Inspect statusCode before handling the body as a success payload."
      }
    ],
    "exercise": {
      "prompt": "A TCP client calls write twice. Why can the server receive both messages in one read?",
      "answer": "TCP preserves byte order, not application message boundaries. Use framing, such as a length prefix, to recover individual messages."
    }
  },
  "23": {
    "sections": [
      {
        "title": "JDBC Basics",
        "body": "JDBC is Java's database access API. A Connection represents a database session, Statements execute commands, and ResultSets expose query results.",
        "example": "To read an order, obtain a Connection, prepare a query, bind the ID, and iterate its ResultSet. Close each resource when finished."
      },
      {
        "title": "JDBC Drivers",
        "body": "A JDBC driver implements the database protocol behind the API. Modern drivers are usually discovered automatically when their driver artifacts are present.",
        "example": "A JDBC driver JAR on the classpath lets Java discover a compatible driver for a URL such as jdbc:postgresql:.... The API remains java.sql."
      },
      {
        "title": "Connecting to a Database",
        "body": "Acquire connections through a DataSource where configuration or pooling is needed. Use try-with-resources and provide timeouts through the driver or pool where applicable.",
        "example": "A web handler calls dataSource.getConnection() inside try-with-resources. The connection is returned or closed when the handler leaves the block."
      },
      {
        "title": "Statement Interface",
        "body": "Statement executes fixed SQL text. Use executeQuery for a result set and executeUpdate for writes with an affected-row count.",
        "example": "A Statement can run the fixed command SELECT 1 as a health check. Use a PreparedStatement when input values need binding."
      },
      {
        "title": "PreparedStatement",
        "body": "PreparedStatement binds values with 1-based parameter indexes. Keep user values in parameters. Select dynamic identifiers such as sort columns using an explicit allowlist.",
        "example": "For SELECT name FROM users WHERE id = ?, call setLong(1, id). The first placeholder is numbered 1."
      },
      {
        "title": "CallableStatement",
        "body": "CallableStatement invokes stored procedures. Register output parameters before invoking and read them with the appropriate getters afterward.",
        "example": "For a stored procedure returning a status value, register its output parameter before execute, then call getInt to read the result."
      },
      {
        "title": "ResultSet",
        "body": "ResultSet starts before the first row. Call next to advance. For nullable primitive getters, use wasNull or a typed getObject to distinguish SQL NULL.",
        "example": "A nullable numeric column may produce 0 through getInt for SQL NULL. Calling wasNull immediately afterward distinguishes it from an actual zero."
      },
      {
        "title": "Transactions",
        "body": "With auto-commit off, group writes on one connection and commit or roll back explicitly. Transaction isolation controls which concurrent changes a transaction can observe.",
        "example": "A transfer debits one account and credits another using one JDBC transaction. If the credit fails, roll back so the debit does not remain on its own."
      },
      {
        "title": "Connection Pooling",
        "body": "A pool reuses physical connections and bounds concurrent sessions. Closing a borrowed connection normally returns it to the pool. Monitor acquisition waits and keep the checkout duration short.",
        "example": "A pool capped at ten connections makes an eleventh simultaneous borrower wait or time out. Close borrowed connections promptly to free capacity."
      }
    ],
    "exercise": {
      "prompt": "Two account updates must succeed together. Where does JDBC transaction control belong?",
      "answer": "Use the same connection with auto-commit disabled. Commit after both updates succeed and roll back on failure, then close the connection."
    }
  },
  "24": {
    "practiceTopic": "Date & Time",
    "sections": [
      {
        "title": "Date & Time Overview",
        "body": "java.time uses immutable types for civil dates, local times, points on the timeline, and amounts. Choose a type that matches the meaning rather than storing every value as a string.",
        "example": "Store a birthday as LocalDate and a payment event as Instant. Only the second describes a precise point on the timeline."
      },
      {
        "title": "LocalDate",
        "body": "LocalDate is a calendar date with no time of day or zone. Use it for dates such as a holiday that do not refer to a precise instant.",
        "example": "LocalDate.of(2024, 2, 28).plusDays(1) is February 29 because 2024 is a leap year."
      },
      {
        "title": "LocalTime",
        "body": "LocalTime represents a clock time without a date or zone. A daily opening time is a LocalTime until you combine it with a day and location.",
        "example": "LocalTime.of(9, 30) suits a daily opening time. It is not enough to say when a specific store opens unless you know the date and zone."
      },
      {
        "title": "LocalDateTime",
        "body": "LocalDateTime combines a date and clock time but has no zone or offset. The same local value can refer to different instants or be skipped or repeated by a daylight-saving change.",
        "example": "2024-10-27T02:30 occurs twice in Paris when daylight saving ends. A LocalDateTime alone cannot distinguish those two occurrences."
      },
      {
        "title": "ZonedDateTime",
        "body": "ZonedDateTime combines date, time, and a region time zone such as Europe/Paris. The zone supplies rules for resolving offsets, gaps, and overlaps.",
        "example": "A Paris meeting at 09:00 on March 30 and the next day at 09:00 have different UTC offsets across the spring clock change."
      },
      {
        "title": "Instant",
        "body": "Instant represents a point on the UTC timeline. Use it for event timestamps or to compare moments across locations.",
        "example": "Instant.parse(\"2024-03-31T07:00:00Z\") identifies the same moment regardless of how Tokyo or Paris displays it."
      },
      {
        "title": "Duration & Period",
        "body": "Duration measures elapsed time in seconds and nanoseconds. Period describes years, months and days. A calendar day across a daylight-saving transition can differ from 24 elapsed hours.",
        "example": "Adding one calendar day can retain the same local hour. Adding Duration.ofHours(24) preserves elapsed time and can land at a different local hour after a clock change."
      },
      {
        "title": "DateTimeFormatter",
        "body": "DateTimeFormatter is immutable and thread-safe. Use standard formatters where possible. Specify locale for localized formats and use uuuu for a proleptic year when required.",
        "example": "DateTimeFormatter.ISO_LOCAL_DATE parses \"2024-02-29\" without locale-dependent month names."
      }
    ],
    "exercise": {
      "prompt": "A meeting should recur at 09:00 Paris time through daylight-saving changes. Should you add a 24-hour Duration each day?",
      "answer": "Use calendar-day progression in the meeting's zone, such as ZonedDateTime.plusDays(1). Adding 24 elapsed hours can change the local clock time across an offset transition."
    }
  },
  "25": {
    "sections": [
      {
        "title": "var (Java 10)",
        "body": "Since Java 10, var infers the static type of a local variable from its initializer. It requires an initializer here and does not make the variable dynamically typed.",
        "example": "With var count = 1, count is inferred as int. Assigning \"one\" later is still a type error."
      },
      {
        "title": "Text Blocks (Java 15)",
        "body": "Text blocks became final in Java 15. They make multiline text readable and remove incidental indentation. Check trailing newlines when building exact test fixtures.",
        "example": "Use a text block for a multiline query fixture. If the closing delimiter is on its own line, check whether the resulting text ends with a newline."
      },
      {
        "title": "Switch Expressions (Java 14)",
        "body": "Switch expressions became final in Java 14. Arrow arms avoid fall-through. A block arm uses yield to produce a value, and the expression must cover all inputs.",
        "example": "int cents = switch (speed) { case STANDARD -> 500; case EXPRESS -> 900; }; produces one price for a two-value enum."
      },
      {
        "title": "Pattern Matching for instanceof (Java 16)",
        "body": "Java 16 finalized pattern matching for instanceof. The pattern variable exists where flow analysis knows the test succeeded, such as the right side of && after a matching test.",
        "example": "if (value instanceof String s && !s.isBlank()) can use s after the test succeeds. Outside the matched flow, s may not be in scope."
      },
      {
        "title": "Pattern Matching for switch (Java 21)",
        "body": "Java 21 finalized pattern matching for switch. Order matters for dominated cases. Sealed hierarchies can support exhaustiveness checks, and null is handled separately when needed.",
        "example": "A sealed result type with Success and Failure can use a pattern switch that handles both cases without a catch-all default."
      },
      {
        "title": "Records (Java 16)",
        "body": "A record models values with named components, generated accessors, and standard object methods. Use a compact constructor to validate values or make defensive copies.",
        "example": "record Point(int x, int y) compares equal to another Point with the same coordinates and exposes accessors x() and y()."
      },
      {
        "title": "Sealed Classes & Interfaces (Java 17)",
        "body": "Java 17 finalized sealed types. Restrict the permitted direct subtypes so the domain model represents a known set of outcomes.",
        "example": "A sealed PaymentResult can permit Paid and Declined. An unrelated implementation cannot join the direct hierarchy."
      },
      {
        "title": "Unnamed Patterns (Java 22)",
        "body": "Java 22 finalized unnamed variables and patterns. Use _ in supported positions to indicate a binding is intentionally unused. An unnamed binding cannot be read later.",
        "example": "On Java 22, catch (IOException _) can indicate that the exception value is unused in that handler. There is no variable named _ to read later."
      },
      {
        "title": "Sequenced Collections (Java 21)",
        "body": "Sequenced collections arrived in Java 21. They expose operations for the first and last elements and reversal based on encounter order. A reversed view can reflect changes in the original.",
        "example": "On Java 21, list.reversed().getFirst() retrieves the original list's last element for a nonempty list."
      },
      {
        "title": "String Templates (preview in Java 21 and 22)",
        "body": "String Templates were preview features in Java 21 and 22 and were not carried forward into Java 23. Treat them as historical interview context. Use stable formatting and parameter binding according to the problem.",
        "example": "When constructing SQL with user input, bind a PreparedStatement parameter. Historical preview string interpolation would not replace that boundary."
      }
    ],
    "exercise": {
      "prompt": "You need a stable Java 21 model for Success and Failure and an exhaustive handler. Which features fit?",
      "answer": "Use a sealed Result interface with record implementations, then use a Java 21 pattern switch that handles both permitted cases."
    }
  }
}
