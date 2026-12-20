# Java File I/O for Interviews

How would you read a 10 GB log, update one field in a binary file or write a report without erasing yesterday’s data? Start with three questions. Do you need characters or bytes? Can the result fit in memory? Do you need to process the file in order or jump to a position?

## How to run the examples

Save this as `FileLab.java`. Paste any example at the marked line and run `java FileLab.java` with Java 17 or later. Each example is independent. The braces let you paste several examples together. Each run creates a fresh temporary directory and prints its location so you can inspect the files and delete them afterwards.

```java
import java.io.*;
import java.nio.*;
import java.nio.channels.*;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;
import static java.nio.charset.StandardCharsets.UTF_8;
import static java.nio.file.StandardOpenOption.*;

public class FileLab {
    public static void main(String[] args) throws Exception {
        Path dir = Files.createTempDirectory("file-lab-");
        System.out.println(dir);
        Path log = dir.resolve("events.txt");
        Files.writeString(log, "INFO start\nERROR ₹500\nINFO end\n", UTF_8);
        // Paste examples here
    }
}
```

The lab lets exceptions reach the console. In an application, handle failures where you can decide whether to retry, report an error or discard incomplete output. Use try-with-resources for handles you open. Close the outer wrapper to close the stream it owns.

## 1. Character I/O

**Use characters when the meaning depends on text.** A `Reader` decodes bytes into characters. A `Writer` encodes characters into bytes. The symbol ₹ takes three bytes in UTF-8, so casting each byte to `char` breaks the text.

### FileReader and FileWriter

```java
{
    Path text = dir.resolve("message.txt");
    try (Writer out = new FileWriter(text.toFile(), UTF_8)) {
        out.write("Total ₹500");
        out.append('\n');
    }
    try (Reader in = new FileReader(text.toFile(), UTF_8)) {
        char[] chars = new char[4];
        int n;
        while ((n = in.read(chars)) != -1) {
            System.out.print(new String(chars, 0, n));
        }
    }
}
```

The output is `Total ₹500`. The final read can be short. Only the first `n` characters are valid. A single `read()` returns an integer so it can also signal end of input with `-1`.

Calling `Writer.append` writes at the current position. To keep an existing file’s contents when opening it, use `new FileWriter(file, UTF_8, true)`.

### InputStreamReader, OutputStreamWriter and buffering

```java
{
    Path report = dir.resolve("errors.txt");
    try (var in = new BufferedReader(
             new InputStreamReader(Files.newInputStream(log), UTF_8));
         var out = new BufferedWriter(
             new OutputStreamWriter(Files.newOutputStream(report), UTF_8))) {
        String line;
        while ((line = in.readLine()) != null) {
            if (line.startsWith("ERROR")) {
                out.write(line);
                out.newLine();
            }
        }
    }
    System.out.print(Files.readString(report, UTF_8));
}
```

The stream opens the file. The adapter converts between bytes and characters. The buffered decorator groups small operations and provides methods such as `readLine()` and `newLine()`. With a `Path`, `Files.newBufferedReader` and `Files.newBufferedWriter` are convenient shortcuts.

`readLine()` strips the line ending. An empty string means a blank line. Only `null` means EOF. `newLine()` writes the platform separator, so this approach can change line endings.

## 2. Byte I/O

**Use bytes when every bit matters**, such as for an image, ZIP archive or PDF. A byte stream makes no assumptions about character encoding.

```java
{
    Path copy = dir.resolve("copy.bin");
    try (InputStream in = new BufferedInputStream(
             new FileInputStream(log.toFile()));
         OutputStream out = new BufferedOutputStream(
             new FileOutputStream(copy.toFile()))) {
        byte[] block = new byte[8192];
        int n;
        while ((n = in.read(block)) != -1) {
            out.write(block, 0, n);
        }
    }
    System.out.println(Files.mismatch(log, copy)); // -1
}
```

`FileInputStream` reads bytes and `FileOutputStream` writes them. A single `read()` returns 0 through 255 or `-1`. Writing the entire array after a short read can add stale bytes to the copy.

Buffering helps most with many small operations. A bulk loop already batches data. For a plain copy, use `Files.copy(source, target)`. To copy the remaining bytes between open streams, use `in.transferTo(out)`. The caller still closes both streams.

**Interview trap:** `available()` estimates how many bytes can be read without blocking. Use the return value of `read` to detect EOF.

## 3. Modern file APIs

`Path` describes a location. `Files` performs operations on that location. `Path.of("reports", "daily.txt")` alone creates nothing on disk.

### Whole-file reads and writes

```java
{
    Path names = dir.resolve("names.txt");
    Files.write(names, List.of("Asha", "Ravi"), UTF_8);
    Files.writeString(names, "Maya\n", UTF_8, APPEND);
    System.out.println(Files.readAllLines(names, UTF_8)); // [Asha, Ravi, Maya]

    byte[] raw = Files.readAllBytes(names);
    Path backup = dir.resolve("names.bin");
    Files.write(backup, raw);
    System.out.println(Files.mismatch(names, backup)); // -1
}
```

- `readString` returns one string with its original line separators. `writeString` writes exactly the supplied text.
- `readAllLines` returns a list without separators. `Files.write` with an iterable adds a platform line separator after every line, including the last.
- `readAllBytes` returns one byte array. `Files.write` with a byte array preserves the bytes exactly.
- `Files.lines` streams decoded lines lazily. Close the stream even if you stop early. Collecting every line into a list loses the memory advantage.

### Read a bounded prefix with readNBytes

```java
{
    try (InputStream in = Files.newInputStream(log)) {
        byte[] header = in.readNBytes(4);
        if (header.length != 4) throw new EOFException("Short header");
        System.out.println(new String(header, UTF_8)); // INFO
        System.out.println(in.read()); // 32, the space after INFO
    }
}
```

`readNBytes` belongs to `InputStream`. It tries to fill the request until EOF, whereas `read(buffer)` may return earlier. The overload `readNBytes(buffer, offset, length)` reuses an array and returns a count. A fixed number of bytes can split a UTF-8 character. Here the header is known to be ASCII.

## 4. Formatted output

Use `PrintWriter` for human-readable reports. `print` writes a value, `println` finishes a line and `printf` formats fields.

```java
{
    Path bill = dir.resolve("bill.txt");
    try (PrintWriter out = new PrintWriter(bill.toFile(), UTF_8)) {
        out.println("Receipt");
        out.printf(Locale.ROOT, "Order %05d | ₹%.2f%n", 42, 125.5);
        if (out.checkError()) throw new IOException("Report write failed");
    }
    System.out.print(Files.readString(bill, UTF_8));
}
```

The second line reads `Order 00042 | ₹125.50`. `%05d` pads an integer with zeros, `%.2f` gives two decimal places and `%n` inserts a platform newline. `Locale.ROOT` makes formatting independent of the machine’s regional settings.

**What if the disk fills up?** `PrintWriter` usually records write failures internally. `checkError()` flushes the open writer and checks its flag. When callers need the original I/O exception, format the string and write it through `BufferedWriter` instead.

## 5. Binary data

`DataOutputStream` writes Java primitives in a defined binary representation. `DataInputStream` reads them back. Agree on the schema before writing the first byte.

```java
{
    Path data = dir.resolve("order.bin");
    try (var out = new DataOutputStream(Files.newOutputStream(data))) {
        out.writeLong(42L);
        out.writeInt(12550); // paise
        out.writeBoolean(true);
    }
    try (var in = new DataInputStream(Files.newInputStream(data))) {
        System.out.println(in.readLong());    // 42
        System.out.println(in.readInt());     // 12550
        System.out.println(in.readBoolean()); // true
    }
    System.out.println(Files.size(data)); // 13
}
```

The record takes 8 + 4 + 1 bytes. Multi-byte numbers are big-endian. Reading an `int` first would consume only half the ID and leave all later reads misaligned. A truncated primitive raises `EOFException`. Use `readFully` for a required fixed-length byte field.

`writeUTF` and `readUTF` use length-prefixed modified UTF-8 with a maximum encoded payload of 65,535 bytes. For an ordinary UTF-8 text file, use a character writer.

## 6. Serialization

**What changes when you store an object?** Object streams record type information and references as well as field values. A class can implement `Serializable` to participate in Java’s built-in object serialization.

```java
{
    record Order(long id, int paise) implements Serializable {}
    Path snapshot = dir.resolve("order.ser");
    try (var out = new ObjectOutputStream(Files.newOutputStream(snapshot))) {
        out.writeObject(new Order(42, 12550));
    }
    // Read only the trusted file just created in this lab.
    try (var in = new ObjectInputStream(Files.newInputStream(snapshot))) {
        Order restored = (Order) in.readObject();
        System.out.println(restored); // Order[id=42, paise=12550]
    }
}
```

- `writeObject` traverses reachable objects. A non-serializable object in the saved graph can trigger `NotSerializableException`.
- For ordinary serializable classes, default serialization skips `static` and `transient` fields. An explicit `serialVersionUID` helps control class-version compatibility. It cannot make incompatible changes safe.
- `readObject` reconstructs the object before the cast happens. Never deserialize untrusted uploads this way. For exchange between services, prefer a documented format with explicit validation.

**Why not append another ObjectOutputStream?** A fresh stream normally writes a header. A reader expecting the next object can encounter that header and fail. Keep one stream open for a sequence and define how many objects to read.

## 7. Java NIO

A channel moves bytes. A `ByteBuffer` tracks the region available for the next operation. A seekable channel also lets you change the file position.

### FileChannel and ByteBuffer

Store two four-byte counters and read the second one directly.

```java
{
    Path counters = dir.resolve("counters.bin");
    try (FileChannel file = FileChannel.open(counters, CREATE_NEW, READ, WRITE)) {
        ByteBuffer b = ByteBuffer.allocate(8);
        b.putInt(10).putInt(42);
        b.flip();
        while (b.hasRemaining()) file.write(b);

        b.clear();
        b.limit(Integer.BYTES);
        file.position(Integer.BYTES);
        while (b.hasRemaining()) {
            if (file.read(b) == -1) throw new EOFException();
        }
        b.flip();
        System.out.println(b.getInt()); // 42
    }
}
```

Trace the buffer before memorizing the calls.

1. `allocate(8)` sets capacity and limit to 8, with position 0.
2. Two `putInt` calls advance position to 8. `flip()` sets the limit to the number of bytes just produced and resets position to 0.
3. `file.write(b)` consumes bytes from the buffer. A partial write leaves bytes remaining, so the loop continues.
4. `clear()` resets the position and limit without erasing memory. We restrict the next read to four bytes and seek to file offset 4.
5. `file.read(b)` fills the buffer. A second `flip()` prepares it for `getInt()`.

If part of a record remains unread, `compact()` moves those remaining bytes to the front so you can fill the rest. `clear()` would lose track of the remainder.

### SeekableByteChannel

```java
{
    Path flags = dir.resolve("flags.bin");
    Files.write(flags, new byte[] {1, 2, 3, 4});
    try (SeekableByteChannel ch = Files.newByteChannel(flags, READ, WRITE)) {
        ch.position(1);
        ByteBuffer patch = ByteBuffer.wrap(new byte[] {9});
        while (patch.hasRemaining()) ch.write(patch);
        ch.truncate(3);
        System.out.println(ch.size()); // 3
    }
    System.out.println(Arrays.toString(Files.readAllBytes(flags))); // [1, 9, 3]
}
```

Seeking overwrites bytes in place. It does not insert space. `FileChannel` adds positional reads and writes, transfers, locking and mapping. Its `read(buffer, offset)` leaves the channel’s current position unchanged. `RandomAccessFile` is another option if you want `seek` with `readInt` or `writeLong`.

## 8. Advanced I/O

### Memory-mapped files

Use a mapped region when an application repeatedly accesses offsets in a large file, such as an index. The operating system brings pages into memory as they are accessed.

```java
{
    Path index = dir.resolve("index.bin");
    Files.write(index, new byte[8]);
    try (FileChannel ch = FileChannel.open(index, READ, WRITE)) {
        MappedByteBuffer page = ch.map(FileChannel.MapMode.READ_WRITE, 0, 8);
        page.putInt(4, 99);
        page.force();
        System.out.println(page.getInt(4)); // 99
    }
}
```

`READ_ONLY` prevents writes through the mapping. `READ_WRITE` shares changes with the file. `PRIVATE` uses copy-on-write and keeps changes private. `force()` requests that modified mapped data be written to storage.

A mapping can outlive its channel. Large mappings consume address space and page faults can stall access. Benchmark against buffered reads for sequential scans.

### AsynchronousFileChannel

Submit a read, perform independent work, then wait for the result. Each request supplies its own file offset.

```java
{
    Path dest = dir.resolve("header.bin");
    try (var src = AsynchronousFileChannel.open(log, READ);
         var dst = AsynchronousFileChannel.open(dest, CREATE_NEW, WRITE)) {
        ByteBuffer b = ByteBuffer.allocate(4);
        Future<Integer> pending = src.read(b, 0L);
        System.out.println("Read submitted");
        while (true) {
            if (pending.get() == -1) throw new EOFException();
            if (!b.hasRemaining()) break;
            pending = src.read(b, b.position());
        }
        b.flip();
        while (b.hasRemaining()) {
            dst.write(b, b.position()).get();
        }
    }
    System.out.println(Files.readString(dest, UTF_8)); // INFO
}
```

The buffer position doubles as the file offset because both operations start at byte zero. For a region starting at byte 100, add 100 to the relative position.

`get()` blocks until completion. This example waits between chunks for clarity. To overlap operations, submit independent requests with separate buffers or use a `CompletionHandler` with `completed` and `failed` callbacks. Keep the channel open and leave each buffer alone until its request completes.

## 9. File modes

**What happens if the file already exists?** Predict the contents after each operation.

```java
{
    Path file = dir.resolve("modes.txt");
    Files.writeString(file, "ABCDE", UTF_8, CREATE_NEW, WRITE);
    Files.writeString(file, "XY", UTF_8, WRITE);
    System.out.println(Files.readString(file)); // XYCDE

    Files.writeString(file, "!", UTF_8, CREATE, APPEND);
    System.out.println(Files.readString(file)); // XYCDE!

    Files.writeString(file, "OK", UTF_8, WRITE, TRUNCATE_EXISTING);
    System.out.println(Files.readString(file)); // OK
}
```

- **Create once.** `CREATE_NEW` fails with `FileAlreadyExistsException` on the usual local file system when the path exists. The existence check and creation happen atomically.
- **Create or replace.** `Files.writeString(path, text)` defaults to `CREATE`, `WRITE` and `TRUNCATE_EXISTING`. Explicit options replace the defaults.
- **Overwrite a prefix.** `WRITE` alone requires an existing file and leaves any old suffix in place.
- **Append.** `CREATE, APPEND` creates a missing file or writes at the end. `APPEND` alone requires the file to exist. Add your own line separator when needed.
- **Truncate.** `WRITE, TRUNCATE_EXISTING` clears an existing file at open time. Even closing immediately can leave an empty file.

Create missing parents with `Files.createDirectories`. Do not combine `APPEND` with `TRUNCATE_EXISTING`. For concurrent writers, avoid assuming an entire multi-call record will be appended atomically.

## 10. Interview scenarios

### How would you process a 10 GB file with a 512 MB heap?

First clarify the output. If you only need a count, keep a running total.

```java
{
    try (var lines = Files.lines(log, UTF_8)) {
        long errors = lines.filter(s -> s.startsWith("ERROR")).count();
        System.out.println(errors); // 1
    }
}
```

One sequential pass takes time proportional to the input size. Peak memory depends on the longest line plus buffering. To save matching lines, write each match immediately as in section 1. Avoid `readAllLines`, `readString` and collecting the stream into a list.

**Follow-up:** What if there is a single 10 GB line? Even `readLine` can exhaust the heap. Read fixed-size blocks, remember whether the current line matches the prefix and reset that state at each line break. For general text, use a `Reader` so partial UTF-8 sequences are decoded correctly across blocks.

### How would you compare two files without loading both into memory?

```java
{
    Path left = dir.resolve("left.txt");
    Path right = dir.resolve("right.txt");
    Files.writeString(left, "ABC");
    Files.writeString(right, "ABX");
    System.out.println(Files.mismatch(left, right)); // 2
    Files.writeString(right, "AB");
    System.out.println(Files.mismatch(left, right)); // 2
    Files.writeString(right, "ABC");
    System.out.println(Files.mismatch(left, right)); // -1
}
```

`Files.mismatch` returns the first differing zero-based byte offset. When one file is a prefix, the result is the shorter length. Equal sizes alone prove nothing. If the requirement ignores line endings, compare decoded lines instead and decide whether a final newline matters.

### How would you make a large export memory-efficient and reliable?

Stream records from the source, write through one buffered writer and avoid flushing after every row. Use a temporary file in the destination directory. Close it successfully before moving it into place. If atomic publication is required, request `ATOMIC_MOVE` and handle `AtomicMoveNotSupportedException` explicitly. Replacement of an existing target with an atomic move depends on the provider.

`flush()` pushes buffered data downstream. `close()` finishes the stream and releases resources. For stronger durability on local storage, consider `FileChannel.force(true)` after writing. Durability and atomic visibility are separate requirements.

### Which API would you choose in an interview?

- **Small configuration file** — `Files.readString` and `Files.writeString` with a known charset.
- **Large text report** — `BufferedReader` and `BufferedWriter` for per-line control, or `Files.lines` for a streaming aggregate.
- **Exact binary copy** — `Files.copy`. Use byte streams when transforming data.
- **Fixed-width records** — data streams for sequential processing, a seekable channel for direct updates.
- **Repeated random access or many independent requests** — evaluate mapping or asynchronous I/O against a simpler baseline using representative files.
