# Java File Handling and the Decorator Pattern

Read a payment log, find failed transactions and choose between whole-file reads, buffered I/O, streams and random access.

## Write a log and find the failed payment

A support engineer needs the line number of every failed payment. A log can grow to several gigabytes, so we want to process each line and move on. Let's start with three entries and use the same reading code we'd use for a much larger file.

Save this as `PaymentLog.java` and run `java PaymentLog.java` with Java 17 or later. The example creates a fresh temporary file on every run and prints its location so you can inspect it.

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
Path persistent = Path.of("payments.log");
try (BufferedWriter out = Files.newBufferedWriter(persistent, UTF_8,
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

## Which file handling method should you use?

Suppose support now wants three things from the same log. They want to preview the second line, count all failures and archive the original. Each task needs a different amount of data in memory.

Try each snippet separately at the end of `main` in `PaymentLog.java`. They use the original three-line `log` and its imports.

### Read a small file with Files.readString or Files.readAllLines

```java
String text = Files.readString(log, UTF_8);
System.out.println(text.contains("₹500"));

var lines = Files.readAllLines(log, UTF_8);
System.out.println(lines.get(1));
```

The first call returns one string, including line separators. The second returns a list of lines with the separators removed. Index 1 gives you the second line because list indexes start at zero.

Both methods open and close the file for you. This comparison reads the file twice. In an application, pick one. Even if you only call `get(1)`, Java has already loaded every line into memory.

### Stop early with BufferedReader

What if the log is 5 GB and you only want the first failure?

```java
try (BufferedReader reader = Files.newBufferedReader(log, UTF_8)) {
    String entry;
    while ((entry = reader.readLine()) != null) {
        if (entry.startsWith("ERROR ")) {
            System.out.println(entry);
            break;
        }
    }
}
```

The loop stops at the second line of our sample. The buffer may already contain later lines, but the program can close the reader without scanning the rest of the file. Memory usage depends on the buffer and the longest line.

You may also see `new BufferedReader(new FileReader(log.toFile(), UTF_8))`. This spells out the decorator explicitly. The `Files` factory gives you a buffered reader directly.

### Count failures with Files.lines

```java
try (var entries = Files.lines(log, UTF_8)) {
    long failures = entries.filter(line -> line.startsWith("ERROR "))
                           .count();
    System.out.println(failures);
}
```

This prints `1`. The stream reads lines as the pipeline requests them. Counting every error requires scanning the entire log, but the filter can discard each entry after checking it.

Two details matter here. Calling `count()` doesn't close the file, so keep the stream in try-with-resources. Calling `toList()` would retain every matching line, which can be expensive when most entries match.

### Parse values with Scanner

If the question is “Which payment failed?”, you might want the numeric ID instead of the whole line.

```java
try (java.util.Scanner scanner = new java.util.Scanner(log, UTF_8)) {
    while (scanner.hasNextLine()) {
        String entry = scanner.nextLine();
        if (!entry.startsWith("ERROR ")) continue;
        try (java.util.Scanner fields = new java.util.Scanner(entry)) {
            fields.next(); // ERROR
            fields.next(); // Payment
            if (fields.hasNextLong()) {
                System.out.println(fields.nextLong());
            }
        }
    }
}
```

This prints `102`. A scanner splits input into tokens using whitespace by default. Here the log format guarantees the first two fields. For simple prefix matching, a buffered reader avoids the work of parsing tokens.

### Write a report with Files.writeString

```java
Path report = Files.createTempFile("summary-", ".txt");
Files.writeString(report, "Payments: 3\n", UTF_8);
Files.writeString(report, "Failures: 1\n", UTF_8, APPEND);
System.out.print(Files.readString(report, UTF_8));
```

The first write replaces the contents. The second adds a line at the end. Each call opens and closes the file. For thousands of entries, open one `BufferedWriter` around the loop as we did in the first example.

### Process binary files with byte streams

A payment receipt might be a PDF. If you need to inspect or transform its bytes, use an `InputStream` and an `OutputStream`. We can demonstrate the same byte-preserving copy with our log.

```java
Path copy = Files.createTempFile("copy-", ".bin");
try (InputStream in = Files.newInputStream(log);
     OutputStream out = Files.newOutputStream(copy)) {
    byte[] buffer = new byte[8192];
    int n;
    while ((n = in.read(buffer)) != -1) {
        out.write(buffer, 0, n);
    }
}
System.out.println(Files.mismatch(log, copy));
```

The result is `-1`, meaning the contents match. A read can return fewer bytes than the buffer holds. Writing the entire array would add unwanted bytes to the copy. Always use the count returned by `read`.

`FileInputStream` and `FileOutputStream` are the traditional file-backed byte streams. The `Files` methods above accept a `Path` directly. For a small binary value that must fit in one array, use `Files.readAllBytes` and `Files.write`.

### Jump to a record with RandomAccessFile

Suppose we store one eight-byte payment ID per record in a separate index. To retrieve the third ID, skip two records. There's no need to read the first two IDs.

```java
Path index = Files.createTempFile("payments-", ".idx");
try (RandomAccessFile file = new RandomAccessFile(index.toFile(), "rw")) {
    file.writeLong(101);
    file.writeLong(102);
    file.writeLong(103);

    file.seek(2L * Long.BYTES);
    System.out.println(file.readLong());
}
```

This prints `103`. The file pointer moves to byte offset 16. This works because each record has a fixed width. You can't locate the third line of a UTF-8 log this way unless you already know its byte offset. Both line lengths and encoded character widths can vary.

### Copy, move and delete files with Files

For a straightforward archive, let Java handle the copy. This example uses a fresh directory and removes only its temporary copy.

```java
Path archive = Files.createTempDirectory("archive-");
Path backup = Files.copy(log, archive.resolve("payments.log"));
Path renamed = Files.move(backup, archive.resolve("processed.log"));
System.out.println(Files.size(renamed));
Files.deleteIfExists(renamed);
Files.deleteIfExists(archive);
```

`copy` leaves the original in place. `move` changes the copy's location or name. By default, both fail if a different file already occupies the target path. `size` reports bytes. A directory must be empty before you can delete it this way.

## A quick way to decide

Ask what you need to keep after reading. For a preview, stop as soon as you have the lines you need. For a count, keep only the running total. For an archive, copy the bytes directly. If you need repeated lookups by position, consider a fixed-width index.

One rule applies across these examples. The code that opens a reader, writer or file-backed stream should close it. In the payment example, `main` owns the reader and `printErrors` borrows it. That lets the caller decide when reading is finished, even if an operation fails.
