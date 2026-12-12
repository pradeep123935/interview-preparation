import type { JavaChapter } from "./java-chapters"

export const advancedJavaChapters: JavaChapter[] = [
  {
    "title": "Advanced Java Memory Model & Threading",
    "theory": "Reason about which writes a thread is guaranteed to observe before diagnosing a race. Start with happens-before edges, then check whether the operation is atomic and whether threads can make progress.",
    "snippet": "final class Snapshot {\n    int value;\n    volatile boolean ready;\n\n    void publish() {\n        value = 42;\n        ready = true;\n    }\n\n    int read() {\n        return ready ? value : -1;\n    }\n}",
    "exampleTitle": "Safe publication through a volatile flag",
    "sections": [
      {
        "title": "Happens-before and visibility",
        "body": "Program order, monitor unlock and subsequent lock on the same monitor, and a volatile write followed by a subsequent read of that same field can create ordering edges. Thread.start and a successful join also establish edges. In the example, a reader that observes ready as true also observes the payload written before publication, assuming a single publisher and no subsequent mutation.",
        "example": "A producer writes value = 42 and publishes ready = true. The consumer first reads ready and then sees 42 under the single-publication assumptions."
      },
      {
        "title": "Volatile, atomicity, and reordering",
        "body": "The JVM and CPU may reorder operations when the Java Memory Model permits it. A volatile flag establishes publication ordering. A volatile counter increment still reads, adds, and writes, so two threads can overwrite one another's changes. Use a lock or an atomic read-modify-write.",
        "example": "Two workers both read 12 from a volatile counter and store 13. The final value is 13 instead of 14, showing why visibility is different from atomicity."
      },
      {
        "title": "CAS and lock-free structures",
        "body": "Compare-and-set changes a value only when it still matches the expected value. A Treiber stack pushes by publishing a new head with CAS and retries on contention. Lock-free progress guarantees system-wide progress, while an individual thread can starve. If a head changes A → B → A, a CAS can miss the intermediate change. Some algorithms use stamped references or different ownership rules to address this ABA problem.",
        "example": "A stack head moves from node A to B and back to reused A while another worker pauses. Stamping the head exposes the intermediate updates to a CAS."
      },
      {
        "title": "Building a synchronizer with AQS",
        "body": "For an exclusive mutex, use AQS state 0 for unlocked and 1 for locked. Implement tryAcquire with CAS and set ownership after acquisition. Implement tryRelease to validate ownership, clear it, and publish state 0. Let AQS manage the queue and parking. For a latch, shared mode releases waiters when the count reaches zero. Test interruption, timeout, ownership, and whether reentrancy is required.",
        "example": "A custom mutex acquires state 0 → 1 with CAS. A second thread waits in AQS until the owner releases state 1 → 0 and AQS wakes a contender."
      }
    ],
    "topics": [
      "Happens-before and visibility",
      "Volatile, atomicity, and reordering",
      "CAS and lock-free structures",
      "Building a synchronizer with AQS"
    ],
    "concepts": "Happens-before and visibility, Volatile, atomicity, and reordering, CAS and lock-free structures, Building a synchronizer with AQS",
    "question": "A reader sees ready == true in the example. What result is guaranteed under the stated assumptions?",
    "answer": "The volatile handoff and program order establish happens-before from the payload write to the payload read.",
    "diagram": [
      "Write payload",
      "Publish volatile flag",
      "Read the flag",
      "Read published payload"
    ],
    "quiz": [
      {
        "prompt": "A reader sees ready == true in the example. What result is guaranteed under the stated assumptions?",
        "options": [
          "42",
          "-1",
          "Either 0 or 42"
        ],
        "correct": 0,
        "explanation": "The volatile handoff and program order establish happens-before from the payload write to the payload read."
      },
      {
        "prompt": "Why can volatile count++ lose an increment?",
        "options": [
          "Volatile does not provide visibility",
          "The JVM may skip an increment on a volatile field",
          "The read and write can interleave with another increment"
        ],
        "correct": 2,
        "explanation": "Volatile gives ordering and visibility guarantees. The compound read-modify-write is still multiple operations."
      },
      {
        "prompt": "Which responsibility should a custom AQS mutex leave to AQS?",
        "options": [
          "Defining what the state represents",
          "Queuing and parking blocked contenders",
          "Checking who may release the lock"
        ],
        "correct": 1,
        "explanation": "AQS handles waiting. The subclass defines acquisition, release, and ownership rules."
      }
    ]
  },
  {
    "title": "JVM Internals, GC & Performance Profiling",
    "theory": "Start with a symptom the profiler can answer. CPU, allocation rate, retained heap, and pauses call for different evidence. Compare collectors under the same workload and JDK build.",
    "snippet": "jcmd <pid> JFR.start name=latency settings=profile duration=60s filename=latency.jfr\njfr summary latency.jfr",
    "exampleTitle": "Capture a short JFR recording",
    "sections": [
      {
        "title": "JVM execution and memory",
        "body": "Classes load, link, and initialize before use. HotSpot can interpret bytecode and compile hot methods, so warm-up and recompilation can change timings. Distinguish heap objects from native memory such as direct buffers, thread stacks, metaspace, and code cache. Rising process memory with a stable live heap points toward native memory or committed heap differences.",
        "example": "A benchmark speeds up after several seconds as HotSpot compiles hot paths. Compare steady-state runs after warm-up instead of timing only the first few calls."
      },
      {
        "title": "G1, ZGC, and Shenandoah",
        "body": "G1 divides the heap into regions. It performs concurrent marking and evacuates selected regions during stop-the-world pauses, including mixed collections that reclaim selected old regions. ZGC uses colored pointers and barriers to move much of the work, including relocation, out of pauses. Shenandoah uses barriers to support concurrent evacuation and reference updates. Collector modes and availability depend on the JDK and distribution.",
        "example": "If G1 pauses align with p99 spikes, compare pause frequency, CPU, and throughput under the same heap size and request mix before choosing a concurrent collector."
      },
      {
        "title": "Retained heap and Eclipse MAT",
        "body": "Look at the live heap trend after collections. Use a heap dump when you need object retention evidence. In MAT, inspect the dominator tree by retained size, then follow paths to GC roots to find the reference keeping an object alive. A cache entry can be small itself and dominate a large object graph. Capture dumps in a suitable environment because they can contain sensitive application data.",
        "example": "MAT shows a tiny global map retains hundreds of megabytes of sessions. Following the GC-root path reveals the static cache that prevents collection."
      },
      {
        "title": "JFR, async-profiler, and flame graphs",
        "body": "Use JFR to correlate GC, contention, allocation samples, and application events with the latency window. Use async-profiler CPU mode for on-CPU hotspots, wall-clock mode for elapsed waits, and allocation mode for heap allocation sites. In a flame graph, width reflects sample weight in the selected mode. Horizontal order is not a timeline, and a wide allocation stack does not prove a leak.",
        "example": "High latency with low CPU may show blank CPU evidence but a tall wall-clock stack in a socket read. Investigate the downstream wait before optimizing Java arithmetic."
      }
    ],
    "topics": [
      "JVM execution and memory",
      "G1, ZGC, and Shenandoah",
      "Retained heap and Eclipse MAT",
      "JFR, async-profiler, and flame graphs"
    ],
    "concepts": "JVM execution and memory, G1, ZGC, and Shenandoah, Retained heap and Eclipse MAT, JFR, async-profiler, and flame graphs",
    "question": "Heap usage after GC keeps increasing. Which evidence identifies what retains the objects?",
    "answer": "A heap dump shows reachability and retained size. Allocation samples show where objects are created.",
    "diagram": [
      "Measure symptom",
      "Capture matching profile",
      "Find the retaining path or hot stack",
      "Verify against baseline"
    ],
    "quiz": [
      {
        "prompt": "Heap usage after GC keeps increasing. Which evidence identifies what retains the objects?",
        "options": [
          "A CPU flame graph",
          "A heap dump showing dominators and paths to roots",
          "A thread count alone"
        ],
        "correct": 1,
        "explanation": "A heap dump shows reachability and retained size. Allocation samples show where objects are created."
      },
      {
        "prompt": "Which operation commonly happens during a G1 evacuation pause?",
        "options": [
          "Copying live objects out of selected regions",
          "All concurrent marking",
          "Writing all heap objects to a dump"
        ],
        "correct": 0,
        "explanation": "G1 performs concurrent marking, but selected-region evacuation normally occurs during a stop-the-world pause."
      },
      {
        "prompt": "What does a wide frame in an allocation flame graph represent?",
        "options": [
          "Objects proven to remain live forever",
          "Many milliseconds on a time axis",
          "A large share of sampled allocations in that stack"
        ],
        "correct": 2,
        "explanation": "Width measures aggregated sample weight. Use retained-heap evidence when investigating leaks."
      }
    ]
  },
  {
    "title": "High-Throughput Concurrency & Virtual Threads",
    "theory": "Choose concurrency by bottleneck. Virtual threads make blocked tasks cheaper to represent. Throughput still depends on CPU, connections, queues, and downstream capacity.",
    "snippet": "var permits = new java.util.concurrent.Semaphore(32);\ntry (var executor = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {\n    executor.submit(() -> {\n        permits.acquire();\n        try {\n            return fetchResponse();\n        } finally {\n            permits.release();\n        }\n    });\n}",
    "exampleTitle": "Virtual threads with a bounded dependency",
    "sections": [
      {
        "title": "Loom scheduling and carriers",
        "body": "Since Java 21, virtual threads can mount on carrier platform threads and unmount when supported blocking I/O parks them. A continuation retains execution state while the carrier runs another task. A CPU-bound virtual thread still consumes a carrier while executing. Benchmark blocking workloads and CPU-bound workloads separately.",
        "example": "A virtual thread awaiting an HTTP response can unmount from its carrier on supported I/O. Another runnable virtual thread then uses that carrier."
      },
      {
        "title": "Pinning across JDK versions",
        "body": "On Java 21–23, blocking while holding a synchronized monitor can pin a virtual thread to a carrier. Java 24 removed that monitor-related source of pinning. Some native or foreign interactions can still pin. Check the runtime version and use JFR evidence before replacing synchronization or tuning schedulers.",
        "example": "A blocking call in synchronized code on Java 21 can hold a carrier. Run the workload on Java 24 and record pinning events before blaming the same monitor."
      },
      {
        "title": "ForkJoinPool and task granularity",
        "body": "Fork/join workers own task deques and steal from peers when idle. Split independent CPU work until tasks are large enough to justify scheduling costs. Blocking work can starve a pool designed for computation. The virtual-thread scheduler uses its own fork/join pool and is distinct from the common pool used by many parallel streams and asynchronous tasks.",
        "example": "A recursive sum splits a large array into ranges. An idle worker steals a range from a busy worker rather than waiting for that worker's entire queue."
      },
      {
        "title": "Reactive Streams and backpressure",
        "body": "A subscriber requests demand with request(n). A publisher sends no more items than outstanding demand. Use bounded buffers and define overload behavior. A semaphore can limit concurrent calls in a virtual-thread implementation. It does not by itself bound how many tasks wait for permits. Limit admission too when incoming work can outpace the service.",
        "example": "With request(8) and five deliveries, a publisher has three items of outstanding demand. It must stop after those three until the subscriber requests more."
      }
    ],
    "topics": [
      "Loom scheduling and carriers",
      "Pinning across JDK versions",
      "ForkJoinPool and task granularity",
      "Reactive Streams and backpressure"
    ],
    "concepts": "Loom scheduling and carriers, Pinning across JDK versions, ForkJoinPool and task granularity, Reactive Streams and backpressure",
    "question": "What changed for virtual threads in Java 24?",
    "answer": "Java 24 removed monitor-related pinning. Some native or foreign interactions can still pin.",
    "diagram": [
      "Accept bounded work",
      "Schedule a virtual thread",
      "Wait for dependency capacity",
      "Release the permit"
    ],
    "quiz": [
      {
        "prompt": "What changed for virtual threads in Java 24?",
        "options": [
          "All native calls stopped pinning",
          "Every virtual thread received its own carrier",
          "Blocking while holding a monitor no longer pins for that reason"
        ],
        "correct": 2,
        "explanation": "Java 24 removed monitor-related pinning. Some native or foreign interactions can still pin."
      },
      {
        "prompt": "A Reactive Streams subscriber has requested 8 items and received 5. How many more may the publisher send before new demand?",
        "options": [
          "8",
          "3",
          "As many as fit in a buffer"
        ],
        "correct": 1,
        "explanation": "Outstanding demand is 3. Buffer capacity does not grant permission to deliver additional items."
      },
      {
        "prompt": "A service moves to virtual threads with a 20-connection database pool. What still limits simultaneous database calls?",
        "options": [
          "The connection pool",
          "The number of Java source files",
          "The number of virtual threads it can create"
        ],
        "correct": 0,
        "explanation": "Virtual threads reduce the cost of waiting. They do not create more database connections."
      }
    ]
  },
  {
    "title": "Modern Java Architecture (Java 11 to 21+)",
    "theory": "Use modern language features to express domain constraints, and measure allocation costs where performance matters. Keep a clear boundary between the project’s baseline JDK and newer or incubating APIs.",
    "snippet": "sealed interface Result permits Success, Failure {}\nrecord Success(int value) implements Result {}\nrecord Failure(String reason) implements Result {}\n\nstatic String describe(Result result) {\n    return switch (result) {\n        case Success(int value) -> \"Value: \" + value;\n        case Failure(String reason) -> \"Failure: \" + reason;\n    };\n}",
    "exampleTitle": "An exhaustive outcome on Java 21",
    "sections": [
      {
        "title": "Records, sealed types, and patterns",
        "body": "Records became final in Java 16, sealed types in Java 17, and pattern matching for switch and record patterns in Java 21. Model a closed set of outcomes with sealed types and handle them with an exhaustive switch. A record’s component fields are final. A component that refers to a mutable list can still expose mutations unless you copy it.",
        "example": "A sealed Result with records Success and Failure lets a switch compiler tell you if you forget to handle a permitted result type."
      },
      {
        "title": "Foreign Function & Memory API",
        "body": "FFM is final in Java 22. Use an Arena to manage how long a MemorySegment is valid, and layouts to describe the external data shape. The API can safely access native memory and call native functions, subject to lifetime, thread-access, and native-access constraints. Keep native resources bounded even when Java heap usage looks low.",
        "example": "An Arena allocates a segment for a native response. Using that segment after closing the arena fails because its lifetime has ended."
      },
      {
        "title": "Vector API",
        "body": "The Vector API is an incubator in the Java 21 baseline and uses the jdk.incubator.vector module. It expresses SIMD operations over lanes. A typical loop handles full vectors first and then processes the remainder with a mask or scalar loop. Measure on the target CPU and JDK because available instructions and fallback behavior vary.",
        "example": "A vectorized sum over 103 values processes complete vectors and then handles the leftover positions with a mask or scalar loop."
      },
      {
        "title": "Low-allocation coding",
        "body": "Reduce boxing and intermediate object creation on hot paths by using primitive arrays or specialized data structures. Reuse a buffer only with clear ownership and lifetime. HotSpot can eliminate some allocations through escape analysis, so measure allocations with JFR or a profiler and benchmark with JMH under realistic warm-up.",
        "example": "Replacing List<Integer> with int[] in a repeatedly executed counter loop may reduce boxing and memory traffic. Compare allocation profiles and throughput."
      }
    ],
    "topics": [
      "Records, sealed types, and patterns",
      "Foreign Function & Memory API",
      "Vector API",
      "Low-allocation coding"
    ],
    "concepts": "Records, sealed types, and patterns, Foreign Function & Memory API, Vector API, Low-allocation coding",
    "question": "Which Java release finalized the Foreign Function & Memory API?",
    "answer": "The API was still preview in Java 21 and became final in Java 22.",
    "diagram": [
      "Model the domain",
      "Check the JDK baseline",
      "Measure allocations",
      "Optimize the hot path"
    ],
    "quiz": [
      {
        "prompt": "Which Java release finalized the Foreign Function & Memory API?",
        "options": [
          "Java 22",
          "Java 11",
          "Java 17"
        ],
        "correct": 0,
        "explanation": "The API was still preview in Java 21 and became final in Java 22."
      },
      {
        "prompt": "What guarantees that a record's List component cannot change through an external reference?",
        "options": [
          "Declaring the type as a record alone",
          "Adding a sealed interface above the record",
          "A defensive copy with immutable contents where needed"
        ],
        "correct": 2,
        "explanation": "A final reference prevents reassignment, while a defensive copy prevents callers from mutating the stored list structure."
      },
      {
        "prompt": "After vectorizing a loop, what should you do with elements that do not fill a complete vector?",
        "options": [
          "Drop them",
          "Handle them with a mask or scalar tail",
          "Read a full vector past the array boundary"
        ],
        "correct": 1,
        "explanation": "Tail handling preserves correctness for lengths that are not multiples of the vector width."
      }
    ]
  },
  {
    "title": "High-Performance Collections & I/O",
    "theory": "Design around data movement, memory ownership, and queue limits. A fast selector or allocator cannot compensate for a blocked event loop or an unbounded write queue.",
    "snippet": "// socket is an already-connected SocketChannel\ntry (var selector = java.nio.channels.Selector.open()) {\n    socket.configureBlocking(false);\n    socket.register(selector, java.nio.channels.SelectionKey.OP_READ);\n    selector.select();\n    // Inspect and remove selected keys. Drain available bytes. Handle 0 and EOF separately.\n}",
    "exampleTitle": "Register a nonblocking channel with a selector",
    "sections": [
      {
        "title": "Off-heap memory and lifetime",
        "body": "Direct buffers can help reduce intermediate copies for native I/O. Their backing memory counts toward process memory outside the Java heap and still needs lifecycle management. Avoid allocating a fresh direct buffer per small request. Use bounded pools or deterministic Arena lifetimes where appropriate and watch native memory as well as heap.",
        "example": "A process reaches its memory limit while heap usage stays flat. A rising count of pooled direct buffers points to native buffer retention rather than Java heap growth."
      },
      {
        "title": "NIO readiness and NIO.2 completion",
        "body": "A Selector reports readiness on registered nonblocking channels. Read may return zero or only part of a message. Write may be partial, so retain the pending bytes and enable OP_WRITE only while queued output remains. NIO.2 also provides asynchronous channels with completion handlers or futures. Readiness and completion are distinct models.",
        "example": "A nonblocking socket accepts only 300 of 1000 response bytes. Keep the buffer position and retry the remaining 700 when the selector reports writability."
      },
      {
        "title": "Netty event loops and buffers",
        "body": "A channel’s event loop drives I/O and pipeline callbacks. Blocking a handler delays other channels on that loop. Offload blocking work and preserve ordering when returning results. Pooled ByteBuf instances use reference counting. Release buffers when ownership ends and retain when ownership crosses an asynchronous boundary. Watch channel writability and bound queued writes.",
        "example": "One Netty handler performs a slow file read on the event loop. Requests on other channels bound to that loop also wait. Move the file read off the event loop."
      },
      {
        "title": "Cache-friendly collections",
        "body": "A contiguous primitive array can avoid object headers, boxing, and pointer chasing. Choose array-of-structures when you commonly read all fields together, or structure-of-arrays when a hot loop walks one field. Benchmark with realistic sizes and access patterns. Better locality can matter more than changing a big-O label for small inputs.",
        "example": "If a price scan touches only amounts, a contiguous long[] can avoid fetching unrelated objects and fields compared with traversing a list of full order objects."
      }
    ],
    "topics": [
      "Off-heap memory and lifetime",
      "NIO readiness and NIO.2 completion",
      "Netty event loops and buffers",
      "Cache-friendly collections"
    ],
    "concepts": "Off-heap memory and lifetime, NIO readiness and NIO.2 completion, Netty event loops and buffers, Cache-friendly collections",
    "question": "A nonblocking SocketChannel writes only part of a response. What should the application retain?",
    "answer": "The caller owns the pending data and retries when the channel is writable.",
    "diagram": [
      "Channel becomes ready",
      "Event loop reads or writes",
      "Process complete messages",
      "Keep pending bytes bounded"
    ],
    "quiz": [
      {
        "prompt": "A nonblocking SocketChannel writes only part of a response. What should the application retain?",
        "options": [
          "Only the total size of the response",
          "The unsent bytes and their write position",
          "No state, because the channel will finish writing automatically"
        ],
        "correct": 1,
        "explanation": "The caller owns the pending data and retries when the channel is writable."
      },
      {
        "prompt": "Why does a blocking call in a Netty event-loop handler affect other requests?",
        "options": [
          "The same event loop drives multiple channels",
          "TCP requires every connection to use the same socket",
          "Direct buffers cannot be shared by the allocator"
        ],
        "correct": 0,
        "explanation": "The event loop cannot process other ready work while blocked."
      },
      {
        "prompt": "Which representation is likely to reduce boxing in a hot numeric scan?",
        "options": [
          "A LinkedList<Integer>",
          "A list of one-element Integer arrays",
          "A contiguous int[]"
        ],
        "correct": 2,
        "explanation": "Primitive arrays store values directly and avoid per-value wrapper objects."
      }
    ]
  },
  {
    "title": "Java Collections Framework Internals",
    "theory": "Read the collections in terms of array layout, collision cost, copying, and synchronization. The thresholds here describe OpenJDK implementations. Public collection contracts are the portable part.",
    "snippet": "var ids = new java.util.ArrayList<Long>(expectedSize);\nfor (long id : sourceIds) {\n    ids.add(id);\n}\n// Capacity planning avoids growth copies. It does not eliminate Long boxing.",
    "exampleTitle": "Pre-size a list when the workload gives you a size",
    "sections": [
      {
        "title": "HashMap indexing and collisions",
        "body": "OpenJDK spreads high hash bits into low bits, then selects a bucket with (capacity - 1) & hash for its power-of-two table. Distinct keys can share a bucket, so equality still decides which mapping matches. Collision chains can convert to red-black tree bins. TREEIFY_THRESHOLD is 8 and MIN_TREEIFY_CAPACITY is 64. A long bin at a smaller capacity triggers a resize rather than immediate treeification.",
        "example": "At table capacity 16, hashes whose low four bits match select the same bucket. The map still uses equality to distinguish their keys."
      },
      {
        "title": "Load factor and capacity doubling",
        "body": "The default load factor is 0.75. As size crosses the threshold, the table generally doubles up to its maximum. An entry in an old bucket either stays at the same index or moves by oldCapacity, depending on the newly significant hash bit. The transfer uses stored hashes, so it need not call every key’s hashCode again. Pre-size known bulk loads where it materially reduces repeated transfers.",
        "example": "When capacity doubles from 16 to 32, a key in old bucket 5 either stays at 5 or moves to 21 based on the 16 bit of its stored hash."
      },
      {
        "title": "ArrayList growth and copying",
        "body": "ArrayList uses an Object[] backing array. Typical OpenJDK growth prefers about 1.5×, subject to minimum required growth and implementation limits. Appending is amortized constant time, while an individual resize copies existing references. Inserting or removing in the middle shifts elements. Pre-sizing reduces growth copies, and primitive arrays can also avoid boxing in numeric workloads.",
        "example": "Bulk-reading 100,000 records into a pre-sized ArrayList avoids repeated growth copies. It does not avoid allocating each record."
      },
      {
        "title": "ConcurrentHashMap writes and cooperative resize",
        "body": "Lookups generally proceed without a monitor. Insertion into an empty bin can use CAS, while updates to occupied bins can synchronize on a bin head and use tree bins for collisions. The entire map is not lock-free. During a resize, workers claim transfer ranges. After moving a bin they install a forwarding node to the new table. Other operations can follow that node, and updating threads can help transfer.",
        "example": "Two writers targeting different occupied bins can typically update under separate bin locks. After resize transfer, a lookup follows the forwarding node to the new table."
      }
    ],
    "topics": [
      "HashMap indexing and collisions",
      "Load factor and capacity doubling",
      "ArrayList growth and copying",
      "ConcurrentHashMap writes and cooperative resize"
    ],
    "concepts": "HashMap indexing and collisions, Load factor and capacity doubling, ArrayList growth and copying, ConcurrentHashMap writes and cooperative resize",
    "question": "A HashMap bin becomes crowded while its table has capacity 32. What can OpenJDK do before treeifying?",
    "answer": "A crowded bin below the minimum treeification capacity triggers resize instead of immediate conversion to a tree.",
    "diagram": [
      "Spread hash",
      "Choose bucket",
      "Find equal key",
      "Resize or treeify when required"
    ],
    "quiz": [
      {
        "prompt": "A HashMap bin becomes crowded while its table has capacity 32. What can OpenJDK do before treeifying?",
        "options": [
          "Treeify regardless of capacity",
          "Reject new entries in that bucket",
          "Resize the table"
        ],
        "correct": 2,
        "explanation": "A crowded bin below the minimum treeification capacity triggers resize instead of immediate conversion to a tree."
      },
      {
        "prompt": "When a HashMap doubles capacity, what determines which of the two new bucket positions an old entry uses?",
        "options": [
          "A new random seed for each entry",
          "The old-capacity bit of its stored hash",
          "The insertion timestamp"
        ],
        "correct": 1,
        "explanation": "Doubling exposes one more bit to the mask. The entry stays put or moves by oldCapacity."
      },
      {
        "prompt": "Which statement describes ConcurrentHashMap updates?",
        "options": [
          "Empty bins can use CAS and occupied bins can use synchronization",
          "Every write acquires one global map lock",
          "Every operation is lock-free"
        ],
        "correct": 0,
        "explanation": "The implementation combines nonblocking paths and fine-grained synchronization. Forwarding nodes support lookup and transfer during resize."
      }
    ]
  }
]
