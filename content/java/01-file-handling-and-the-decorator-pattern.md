# Java File Handling and the Decorator Pattern

How does Java turn bytes on disk into a line of text? Follow a payment log from the first write to a reader that reports errors by line number.

## Write a log and find the failed payment

A support engineer needs the line number of every failed payment. A log can grow to several gigabytes, so we want to process each line and move on. Let's start with three entries and use the same reading code we'd use for a much larger file.

Save this as `PaymentLog.java` and run `java PaymentLog.java` with Java 11 or later. The example creates a fresh temporary file on every run and prints its location so you can inspect it.

```java
import java.io.*;
import java.nio.file.*;
import static java.nio.charset.StandardCharsets.UTF_8;
import static java.nio.file.StandardOpenOption.APPEND;

public class PaymentLog {
    public static void main(String[] args) throws IOException {
        Path log = Files.createTempFile("payments-", ".log");
        System.out.println(log);

        try (BufferedWriter out = Files.newBufferedWriter(log, UTF_8, APPEND)) {
            out.write("INFO Payment 101 accepted");
            out.newLine();
            out.write("ERROR Payment 102 failed for ₹500");
            out.newLine();
            out.write("INFO Payment 103 accepted");
            out.newLine();
        }

        try (LineNumberReader in = new LineNumberReader(
                new InputStreamReader(Files.newInputStream(log), UTF_8))) {
            printErrors(in);
        }
    }

    static void printErrors(LineNumberReader in) throws IOException {
        String line;
        while ((line = in.readLine()) != null) {
            if (line.startsWith("ERROR ")) {
                System.out.println(in.getLineNumber() + " | " + line);
            }
        }
    }
}
```

After the file path, you should see one result.

```
2 | ERROR Payment 102 failed for ₹500
```

Why does the first block end before we start reading? The answer explains a common bug where a program writes a file and then reads back an empty string.

## What happens when you write?

A `Path` describes a location. Constructing `Path.of("payments.log")` alone creates nothing on disk. In our example, `createTempFile` creates an empty file, and `newBufferedWriter` opens it for writing. On a local file system, the operating system gives the process a handle to the open file.

When you call `write`, the writer can collect characters in memory. That lets it pass larger chunks to the next layer instead of sending every small write separately. An encoder converts those characters to UTF-8 bytes. The operating system can cache the bytes before they reach storage.

Calling `newLine()` adds the platform's line separator. It doesn't force the buffer to drain. If you open a reader while the writer still holds the characters, you might see an empty or incomplete file.

**Closing the writer flushes pending output and releases the file handle.** The first try-with-resources block does this automatically, even if the body throws. Use `flush()` when you need to push pending output downstream while keeping the writer open. Flushing alone doesn't guarantee that the data will survive a power failure.

### Append or replace?

The example uses `APPEND` because the file already exists and we want to preserve earlier entries. For a persistent log that might be missing, supply both `CREATE` and `APPEND`.

```java
Path log = Path.of("payments.log");
try (BufferedWriter out = Files.newBufferedWriter(log, UTF_8,
        StandardOpenOption.CREATE, APPEND)) {
    out.write("INFO Payment 104 accepted");
    out.newLine();
}
```

Be careful with `Files.newBufferedWriter(log, UTF_8)`. With no open options it creates a missing file or truncates an existing one as soon as it opens. Even if you never call `write`, the previous contents can be lost.

## Follow one call to readLine()

Read the nested constructors from the inside out. Each object has one job.

1. `Files.newInputStream(log)` opens a stream of bytes. It has no idea what a rupee symbol or a line of text means.
2. `InputStreamReader` decodes the bytes using UTF-8. The symbol `₹` occupies three bytes in UTF-8. Reading each byte and casting it to a Java `char` would corrupt that symbol.
3. `LineNumberReader` extends `BufferedReader`. It buffers characters, recognizes line endings and keeps track of the current line number.

When you call `readLine()`, the request starts at the outer reader. If it already has a complete line buffered, it can answer immediately. Otherwise it requests more characters from the decoder, which reads more bytes as needed. A single read from the file can supply several lines.

The returned string excludes the line separator. A blank line gives you `""`, while `null` means there are no more lines to read. That's why the loop tests for `null`. A blank line in the middle of a log shouldn't hide the errors that follow it.

## Where is the Decorator pattern?

Imagine you need buffering for files, network connections and strings. You could write a separate buffered class for each source. Java lets you implement buffering once by wrapping any `Reader`.

```java
Reader source = new StringReader("first\nsecond");
try (BufferedReader buffered = new BufferedReader(source)) {
    System.out.println(buffered.readLine());
}
```

**A decorator accepts an object, adds behavior and exposes the same base type.** Here, `BufferedReader` is a `Reader` and holds another `Reader`. It delegates to that reader when it needs more characters. Code that accepts a `Reader` can use either object.

There's a subtle difference between the two wrappers in our payment example.

- **Adapter** — `InputStreamReader` accepts an `InputStream` and presents a `Reader`. It changes the interface from bytes to characters.
- **Decorator** — `LineNumberReader` accepts a `Reader` and remains a `Reader`. It adds buffering and line tracking. Since it already inherits buffering, you can skip an extra `BufferedReader` here.

The example declares the parameter of `printErrors` as `LineNumberReader` because it calls `getLineNumber()`. A plain `Reader` reference wouldn't expose that method.

### Test the same logic without opening a file

Put this block inside `main`. Predict the output before running it.

```java
String sample = "INFO Started\n\nERROR Timeout";
try (LineNumberReader in = new LineNumberReader(new StringReader(sample))) {
    printErrors(in);
}
```

You'll get `3 | ERROR Timeout`. The blank line counts, and the final line is returned even without a trailing newline. We replaced the file and decoder with an in-memory source. The line numbering and error filtering stayed exactly the same.

## Choose the right file API

- **Small text file** — Use `Files.readString(path, UTF_8)` when you need the entire contents at once.
- **Large text file** — Use `Files.newBufferedReader(path, UTF_8)` for ordinary line processing. Memory usage depends on the buffer and the longest line, so a single enormous line can still be expensive.
- **Binary file** — Use `Files.copy` to copy a PDF or image. Use byte streams when you need to inspect the bytes yourself. Decoding arbitrary binary data as text can change it.

For the readers in our example, closing the outer reader also closes the wrapped reader and its stream. The caller opens the reader and owns its lifetime. The helper only borrows it. That division lets the caller decide when reading is finished, even when an operation fails.
