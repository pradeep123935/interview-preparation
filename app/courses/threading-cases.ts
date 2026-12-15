import type { QuizItem } from "./java-chapters"

type ThreadCase = {
  problem: string
  code: string
  reason: string
  question: string
  answer: string
  quiz: QuizItem
}

export const threadCases: Record<string, ThreadCase> = {
  "Thread Basics": {
    "problem": "Two customers book the last seat. Can two increments leave a counter at one? A thread has its own call stack, so each worker can hold a different local copy while sharing the same array. The latch deliberately makes both read before either writes.",
    "code": "int[] count = {0};\nvar read = new CountDownLatch(2);\nRunnable book = () -> {\n    int local = count[0];\n    read.countDown();\n    try { read.await(); }\n    catch (InterruptedException e) {\n        Thread.currentThread().interrupt();\n        return;\n    }\n    count[0] = local + 1;\n};\nThread a = new Thread(book);\nThread b = new Thread(book);\na.start();\nb.start();\na.join();\nb.join();\nSystem.out.println(count[0]);",
    "reason": "Both workers save 0 and write 1. Joining waits for both to finish but cannot recover the lost increment. For a real booking, protect the availability check and reservation together.",
    "question": "Could this race happen on a single CPU core?",
    "answer": "Yes. A scheduler can switch tasks between a read and its write. Concurrency means work can overlap in time. Parallelism means work runs simultaneously on different execution resources.",
    "quiz": {
      "prompt": "Two threads each increment once. What does joining both guarantee?",
      "options": [
        "Both have terminated",
        "The increments were atomic",
        "They ran in start order"
      ],
      "correct": 0,
      "explanation": "Joining provides visibility after termination. It cannot serialize updates that already raced."
    }
  },
  "Creating Threads": {
    "problem": "A report runs on the request thread even though the developer created a Thread. Which call actually schedules independent work? Runnable describes the work and Thread controls its execution.",
    "code": "Thread task = new Thread(() ->\n    System.out.println(Thread.currentThread().getName()),\n    \"report-worker\");\ntask.run();\ntask.start();\ntask.join();",
    "reason": "The first call prints the caller’s name, typically main. The second prints report-worker. Calling run directly did not use up the thread’s single allowed start.",
    "question": "Can you restart the worker after join returns?",
    "answer": "A second start throws IllegalThreadStateException. Reuse the Runnable with a new thread, or submit the task to an executor that manages workers.",
    "quiz": {
      "prompt": "A platform thread has only had run() called directly. What is its state afterwards?",
      "options": [
        "TERMINATED",
        "NEW",
        "WAITING"
      ],
      "correct": 1,
      "explanation": "Direct invocation does not start the Thread object."
    }
  },
  "Thread Lifecycle": {
    "problem": "Why does a slow service have so few BLOCKED threads? That state specifically describes waiting to enter or reenter a Java monitor. RUNNABLE includes threads ready for CPU time. WAITING covers indefinite waits and TIMED_WAITING covers timed ones.",
    "code": "var gate = new CountDownLatch(1);\nThread t = new Thread(() -> {\n    try { gate.await(); }\n    catch (InterruptedException e) {\n        Thread.currentThread().interrupt();\n    }\n});\nSystem.out.println(t.getState());\nt.start();\nSystem.out.println(t.getState());\ngate.countDown();\nt.join();\nSystem.out.println(t.getState());",
    "reason": "NEW and TERMINATED are predictable here. The middle observation might catch RUNNABLE before the worker parks or WAITING on the latch. A state snapshot can be stale immediately.",
    "question": "How would you investigate a slow endpoint with low CPU?",
    "answer": "Compare several thread dumps and correlate stacks with pool metrics. Many workers parked on the same connection pool suggest capacity pressure. Many BLOCKED on one monitor suggest lock contention. Look for the owner and what it is doing.",
    "quiz": {
      "prompt": "A worker cannot enter synchronized because another thread owns that monitor. Which state applies?",
      "options": [
        "TIMED_WAITING",
        "WAITING",
        "BLOCKED"
      ],
      "correct": 2,
      "explanation": "BLOCKED specifically covers waiting to acquire a monitor."
    }
  },
  "Thread Methods": {
    "problem": "A service must stop a background poller promptly. Interrupt is a cooperative request. An interruptible wait such as sleep can wake by throwing InterruptedException, which clears the interrupt status.",
    "code": "Thread worker = new Thread(() -> {\n    try {\n        Thread.sleep(60_000);\n    } catch (InterruptedException e) {\n        Thread.currentThread().interrupt();\n        System.out.println(\"Stopping\");\n    }\n});\nworker.start();\nworker.interrupt();\nworker.join();\nSystem.out.println(\"Stopped\");",
    "reason": "Normally Stopping appears before Stopped. Even if the interrupt arrives just before sleep, sleep detects it. The catch restores the signal and the worker exits. join waits for that exit.",
    "question": "What changes if sleep runs inside a synchronized block?",
    "answer": "sleep retains the monitor. Object.wait releases the monitor it waits on and must reacquire it before returning. If the operation can propagate InterruptedException, let the caller decide how to handle cancellation.",
    "quiz": {
      "prompt": "Which operation releases the monitor it is called on while waiting?",
      "options": [
        "Thread.sleep(100)",
        "Object.wait() with ownership",
        "Thread.yield()"
      ],
      "correct": 1,
      "explanation": "wait temporarily releases the target monitor and reacquires it before returning."
    }
  },
  "Thread Priority": {
    "problem": "A payment must be recorded before a receipt is sent. Priority cannot express a dependency. Establish a completion boundary and decide separately how to handle failure.",
    "code": "Thread payment = new Thread(() ->\n    System.out.println(\"Recorded\"));\npayment.setPriority(Thread.MIN_PRIORITY);\npayment.start();\npayment.join();\nSystem.out.println(\"Receipt\");",
    "reason": "Recorded comes first because join waits for termination. Removing join allows the receipt to appear first even if you raise payment to maximum priority.",
    "question": "Does a successful join guarantee a successful payment?",
    "answer": "It establishes termination and visibility of the worker’s writes. An uncaught exception can also terminate a worker. Use a Future or an explicit outcome to decide whether a receipt should be sent.",
    "quiz": {
      "prompt": "Which technique guarantees task B sees task A’s completed writes assuming A was started?",
      "options": [
        "Increase A’s priority",
        "Delay B by one second",
        "Join A successfully before starting B"
      ],
      "correct": 2,
      "explanation": "Termination observed by join and a subsequent start establish the required ordering."
    }
  },
  "Synchronization": {
    "problem": "One seat remains. The business rule is that at most one caller can succeed. Even a thread-safe getter and setter can leave a gap between checking availability and changing it.",
    "code": "class Seats {\n    private int left = 1;\n    synchronized boolean reserve() {\n        if (left == 0) return false;\n        left--;\n        return true;\n    }\n}\nvar seats = new Seats();\nRunnable buy = () -> System.out.println(seats.reserve());\nThread a = new Thread(buy);\nThread b = new Thread(buy);\na.start();\nb.start();\na.join();\nb.join();",
    "reason": "Exactly one call returns true. The winner releases the monitor with zero seats left. The next caller sees zero. The print statements execute outside the monitor, so false can appear first.",
    "question": "Would synchronized prevent overselling across two Spring Boot replicas?",
    "answer": "Each replica has its own objects and monitors. Enforce the invariant at the shared database, for example with a conditional update where remaining is positive. Check the affected row count and handle retries idempotently.",
    "quiz": {
      "prompt": "A synchronized getter and setter separately protect stock. What can still oversell?",
      "options": [
        "A check and update in separate calls",
        "A single synchronized reserve on the shared instance",
        "Reading an immutable product ID"
      ],
      "correct": 0,
      "explanation": "Another thread can reserve between the calls."
    }
  },
  "Synchronized Blocks": {
    "problem": "A slow email call inside a synchronized method makes unrelated reservations wait. Decide which operations must appear indivisible. Keep the state transition inside and return an immutable snapshot for slower work.",
    "code": "class Orders {\n    private final Object lock = new Object();\n    private int sequence;\n    String confirm() {\n        int id;\n        synchronized (lock) {\n            id = ++sequence;\n        }\n        return \"Order \" + id;\n    }\n}\nvar orders = new Orders();\nSystem.out.println(orders.confirm());\nSystem.out.println(orders.confirm());",
    "reason": "The two calls return Order 1 and Order 2. Concurrent calls on this instance also get distinct IDs before overflow, but external notifications can arrive out of order.",
    "question": "Does a static synchronized method exclude an instance synchronized method?",
    "answer": "They typically lock different objects. A static method uses the declaring class object and an instance method uses this. All accesses to a shared invariant must follow the same locking protocol.",
    "quiz": {
      "prompt": "Two callers synchronize on new Object() inside the same method. Why is exclusion lost?",
      "options": [
        "Java ignores local locks",
        "Each call uses a different monitor",
        "Only static fields can be locked"
      ],
      "correct": 1,
      "explanation": "Mutual exclusion requires the same lock identity."
    }
  },
  "volatile Keyword": {
    "problem": "A background job writes a result and signals completion. A volatile flag can publish earlier ordinary writes. The reader must check that flag before consuming the result. Assume a single publication with no reset.",
    "code": "class Result {\n    int value;\n    volatile boolean ready;\n}\nvar r = new Result();\nThread producer = new Thread(() -> {\n    r.value = 42;\n    r.ready = true;\n});\nproducer.start();\nif (r.ready) System.out.println(r.value);\nelse System.out.println(\"Pending\");\nproducer.join();",
    "reason": "Pending and 42 are valid. Seeing true establishes a happens-before path from the earlier write of 42 to the read. Zero cannot print here. Moving the flag write above the value write breaks that reasoning.",
    "question": "Why does replacing a counter with volatile int still lose increments?",
    "answer": "Two threads can both read 5 before either writes 6. Each read and write has visibility guarantees, but the sequence is still three steps. Use incrementAndGet for one counter or a lock when several fields must change together.",
    "quiz": {
      "prompt": "A producer writes volatile ready first and then data. Can a reader see true with old data?",
      "options": [
        "No, volatile covers future writes",
        "Only if data is static",
        "Yes, the data write occurs after publication"
      ],
      "correct": 2,
      "explanation": "Publication covers writes ordered before the flag write."
    }
  },
  "Deadlock": {
    "problem": "Consider transfers A to B and B to A. If each call locks its source first, both can own one lock and wait forever for the other. Assign each account a unique, immutable ID and always acquire the lower ID first.",
    "code": "record Account(long id) {}\nclass Ledger {\n    void inspect(Account a, Account b) {\n        Account first = a.id() < b.id() ? a : b;\n        Account second = first == a ? b : a;\n        synchronized (first) {\n            synchronized (second) {\n                System.out.println(first.id() + \" then \" + second.id());\n            }\n        }\n    }\n}\nvar a = new Account(1);\nvar b = new Account(2);\nvar ledger = new Ledger();\nledger.inspect(a, b);\nledger.inspect(b, a);",
    "reason": "Both calls print 1 then 2. This demonstrates lock ordering, assuming one shared object per account and distinct IDs. A cycle cannot follow strictly increasing IDs. Every code path must respect the order.",
    "question": "How do deadlock, livelock and starvation differ?",
    "answer": "Deadlocked threads wait in a cycle. Livelocked threads keep reacting to each other without completing work. A starved thread gets too few opportunities while others progress. In a thread dump, follow held and requested locks to look for a cycle.",
    "quiz": {
      "prompt": "Two transfers lock accounts in opposite directions. What eliminates the circular ordering?",
      "options": [
        "Use the same strict order for both",
        "Use a larger executor",
        "Sleep after locking the first account"
      ],
      "correct": 0,
      "explanation": "A cycle is impossible if each next lock has a strictly higher rank."
    }
  },
  "Thread Communication": {
    "problem": "A consumer must wait for a message even when the producer starts first. Store the message as state. A notification alone is forgotten if nobody is waiting when it is sent.",
    "code": "class Inbox {\n    private String message;\n    synchronized String take() throws InterruptedException {\n        while (message == null) wait();\n        String value = message;\n        message = null;\n        return value;\n    }\n    synchronized void send(String value) {\n        message = value;\n        notifyAll();\n    }\n}\nvar inbox = new Inbox();\nnew Thread(() -> inbox.send(\"paid\")).start();\nSystem.out.println(inbox.take());",
    "reason": "The single message prints paid in either order. wait releases the inbox monitor. notifyAll wakes waiters but they cannot resume inside take until the sender releases it. A second send could overwrite an unread message in this simplified inbox.",
    "question": "Why is while necessary after a notification?",
    "answer": "A wakeup can be spurious or another consumer can win the monitor and take the message first. Recheck the condition under the same lock. For multiple producers and consumers I would normally use a bounded BlockingQueue.",
    "quiz": {
      "prompt": "What happens immediately after notifyAll inside a synchronized block?",
      "options": [
        "All waiters enter together",
        "The notifier retains the monitor until it exits or releases it",
        "One waiter inherits ownership immediately"
      ],
      "correct": 1,
      "explanation": "Woken threads must reacquire the monitor and recheck their predicate."
    }
  },
  "Thread Pools": {
    "problem": "A service uses two workers and a queue that holds one pending request. Predict what happens to the fourth request when none of the earlier tasks can finish. The gate keeps the example independent of machine speed.",
    "code": "var gate = new CountDownLatch(1);\nvar pool = new ThreadPoolExecutor(2, 2, 0L,\n    TimeUnit.MILLISECONDS, new ArrayBlockingQueue<>(1));\nRunnable job = () -> {\n    try { gate.await(); }\n    catch (InterruptedException e) {\n        Thread.currentThread().interrupt();\n    }\n};\ntry {\n    for (int i = 1; i <= 4; i++) pool.execute(job);\n} catch (RejectedExecutionException e) {\n    System.out.println(\"Rejected\");\n} finally {\n    gate.countDown();\n    pool.shutdown();\n}",
    "reason": "Two jobs occupy workers. One queues. The fourth hits the default abort policy and prints Rejected. With a larger maximum, the pool would try adding a worker after the queue fills, up to that maximum.",
    "question": "Why can a fixed pool still run out of memory?",
    "answer": "Executors.newFixedThreadPool uses an effectively unbounded queue. If arrivals exceed completions, waiting tasks retain their inputs and latency grows. Measure queue age, active workers and rejections. Bound admission and choose an explicit overload response.",
    "quiz": {
      "prompt": "With core 2, max 4 and an empty queue of capacity 5, where does job 3 go if both workers stay busy?",
      "options": [
        "A new worker",
        "Rejection handler",
        "The queue"
      ],
      "correct": 2,
      "explanation": "After the core size is reached, ThreadPoolExecutor tries queueing before growing beyond core."
    }
  },
  "Executor Framework": {
    "problem": "Who owns the executor? A component that creates a pool should define how it stops accepting work and what happens to pending tasks. A request handler borrowing a shared executor should leave lifecycle management to the owner.",
    "code": "var pool = Executors.newSingleThreadExecutor();\ntry {\n    pool.execute(() -> System.out.println(\"A\"));\n    Future<Integer> result = pool.submit(() -> 42);\n    pool.shutdown();\n    System.out.println(result.get());\n    System.out.println(pool.awaitTermination(2, TimeUnit.SECONDS));\n} finally {\n    pool.shutdownNow();\n}",
    "reason": "The single worker processes A before the task returning 42. shutdown allows accepted work to finish. awaitTermination reports whether the executor terminated within the deadline.",
    "question": "How do execute and submit expose failures?",
    "answer": "With a ThreadPoolExecutor, an exception escaping execute can reach the worker’s uncaught exception handler. submit captures the failure in a Future, so ignoring that handle can hide errors. Observe the result and report the underlying cause.",
    "quiz": {
      "prompt": "Which operation stops new submissions and lets accepted tasks finish?",
      "options": [
        "shutdown()",
        "awaitTermination()",
        "Future.get()"
      ],
      "correct": 0,
      "explanation": "shutdown initiates an orderly shutdown and does not itself wait."
    }
  },
  "Callable & Future": {
    "problem": "A report times out after submission. Distinguish the caller’s waiting limit from the lifetime of the task. A Future can represent a pending value, failure or cancellation.",
    "code": "var gate = new CountDownLatch(1);\ntry (var pool = Executors.newSingleThreadExecutor()) {\n    Future<Integer> f = pool.submit(() -> {\n        gate.await();\n        return 42;\n    });\n    try {\n        f.get(20, TimeUnit.MILLISECONDS);\n    } catch (TimeoutException e) {\n        System.out.println(f.isCancelled());\n    } finally {\n        gate.countDown();\n    }\n    System.out.println(f.get());\n}",
    "reason": "The gate prevents completion during the timed wait. The timeout leaves the Future active, so the program prints false and then 42. Calling get again retrieves the same result.",
    "question": "Does cancel(true) guarantee the work has stopped?",
    "answer": "It requests interruption when the task is running and cancellation succeeds. Code that ignores interruption can continue. Use timeouts on the underlying operation and make cleanup and retries safe.",
    "quiz": {
      "prompt": "A timed Future.get expires. What happens by default?",
      "options": [
        "The work is cancelled",
        "The caller gets TimeoutException and work may continue",
        "The executor stops"
      ],
      "correct": 1,
      "explanation": "A waiting deadline does not itself request cancellation."
    }
  },
  "CompletableFuture": {
    "problem": "A checkout page needs price and shipping. These calls are independent. Start both before waiting. A discount lookup depending on the computed total must run later. Use the shape of the dependency to choose the operator.",
    "code": "try (var pool = Executors.newFixedThreadPool(2)) {\n    var price = CompletableFuture.supplyAsync(() -> 100, pool);\n    var shipping = CompletableFuture.supplyAsync(() -> 20, pool);\n    var bill = price.thenCombine(shipping, Integer::sum)\n        .thenCompose(total -> CompletableFuture.supplyAsync(\n            () -> total >= 100 ? total - 10 : total, pool))\n        .thenApply(amount -> \"Due \" + amount);\n    System.out.println(bill.join());\n}",
    "reason": "thenCombine waits for two normal completions and produces 120. thenCompose flattens the asynchronous discount into a single stage holding 110. thenApply formats Due 110. The final join is the only caller-side wait for the result.",
    "question": "What if the price call fails?",
    "answer": "The dependent calculations skip their normal callbacks and the failure propagates. join throws CompletionException for an ordinary exceptional completion. Use whenComplete for observation or handle for an explicit recovery policy. Never silently replace a missing price with zero.",
    "quiz": {
      "prompt": "Which operator combines two independently started futures into a total?",
      "options": [
        "thenApply",
        "thenCompose",
        "thenCombine"
      ],
      "correct": 2,
      "explanation": "thenCombine consumes both normal results. thenCompose starts a dependent stage."
    }
  },
  "Locks & Conditions": {
    "problem": "A bounded buffer has two reasons to wait. Consumers need data and producers need space. Separate conditions let the code wake a waiter whose predicate might now be true.",
    "code": "class Slot {\n    final Lock lock = new ReentrantLock();\n    final Condition available = lock.newCondition();\n    String value;\n    String read() throws InterruptedException {\n        lock.lockInterruptibly();\n        try {\n            while (value == null) available.await();\n            return value;\n        } finally { lock.unlock(); }\n    }\n    void publish(String text) {\n        lock.lock();\n        try {\n            value = text;\n            available.signalAll();\n        } finally { lock.unlock(); }\n    }\n}\nvar slot = new Slot();\nnew Thread(() -> slot.publish(\"ready\")).start();\nSystem.out.println(slot.read());",
    "reason": "This one-time publication prints ready. await releases the lock and reacquires it before returning. The value remains available for all readers. In a consuming buffer, removing a value would also signal the producers’ space condition.",
    "question": "Why must signaling happen while holding the same ReentrantLock?",
    "answer": "The lock coordinates checking the predicate, entering the wait and changing shared state. A Condition created by ReentrantLock requires ownership for await and signal. Violating this throws IllegalMonitorStateException.",
    "quiz": {
      "prompt": "Which operation temporarily releases a ReentrantLock while waiting on its condition?",
      "options": [
        "condition.await()",
        "Thread.sleep(1)",
        "condition.signal()"
      ],
      "correct": 0,
      "explanation": "await reacquires the associated lock before returning normally."
    }
  },
  "ReentrantLock": {
    "problem": "A request may wait only briefly for a lock. ReentrantLock offers tryLock with a timeout. The same owner can also acquire the lock recursively, so it must track every successful acquisition.",
    "code": "var lock = new ReentrantLock();\nlock.lock();\ntry {\n    if (lock.tryLock(50, TimeUnit.MILLISECONDS)) {\n        try { System.out.println(lock.getHoldCount()); }\n        finally { lock.unlock(); }\n    }\n    System.out.println(lock.getHoldCount());\n} finally { lock.unlock(); }",
    "reason": "The owner reacquires immediately and prints 2, then 1. The outer finally brings the count to zero. Another thread can acquire only after the last release.",
    "question": "When would you choose this over synchronized?",
    "answer": "I use synchronized for simple scoped exclusion. I choose ReentrantLock when I need a timed or interruptible acquisition, multiple conditions, or a fairness policy. If acquisition fails, I must skip unlock.",
    "quiz": {
      "prompt": "A thread acquires a ReentrantLock twice and releases once. Can a different thread acquire it immediately?",
      "options": [
        "Yes",
        "No, the hold count is still one",
        "Only with fairness enabled"
      ],
      "correct": 1,
      "explanation": "All successful acquisitions need matching releases."
    }
  },
  "ReadWriteLock": {
    "problem": "A read-heavy cache misses an entry. A reader cannot safely upgrade in place with ReentrantReadWriteLock. Release the read lock, acquire the write lock and check again because another worker may have filled the gap.",
    "code": "class Cache {\n    final ReadWriteLock rw = new ReentrantReadWriteLock();\n    String value;\n    String get() {\n        rw.readLock().lock();\n        try {\n            if (value != null) return value;\n        } finally { rw.readLock().unlock(); }\n        rw.writeLock().lock();\n        try {\n            if (value == null) value = \"loaded\";\n            return value;\n        } finally { rw.writeLock().unlock(); }\n    }\n}\nvar cache = new Cache();\nSystem.out.println(cache.get());\nSystem.out.println(cache.get());",
    "reason": "Both calls print loaded. Only the first needs the write path. In a real cache, loading remotely under a global write lock can stall readers for unrelated keys.",
    "question": "Would a read-write lock always beat a mutex for 95% reads?",
    "answer": "No. Lock bookkeeping can cost more than a tiny read. Measure critical-section length, concurrent readers and writer wait times. For independent keys consider ConcurrentHashMap. For a small immutable configuration consider a volatile snapshot.",
    "quiz": {
      "prompt": "A reader must refresh a missing value. What is the safe upgrade pattern?",
      "options": [
        "Acquire write while holding read",
        "Write under the read lock",
        "Release read, acquire write, recheck"
      ],
      "correct": 2,
      "explanation": "Another writer may have populated the value in the gap."
    }
  },
  "Semaphore": {
    "problem": "A downstream API permits two simultaneous calls. Even with thousands of virtual threads you must enforce that limit. A semaphore tracks available capacity, independently of the number of waiting callers.",
    "code": "var permits = new Semaphore(2);\npermits.acquire(2);\ntry {\n    System.out.println(permits.tryAcquire());\n} finally {\n    permits.release(2);\n}\nSystem.out.println(permits.availablePermits());",
    "reason": "The third permit request returns false without blocking. Returning the original two restores capacity to 2. A failed acquisition must never trigger an extra release.",
    "question": "Will two permits enforce two requests per second?",
    "answer": "No. If each call lasts 10 ms, those permits can be reused many times per second. A semaphore bounds requests in flight. Use a rate limiter for a time-based quota and a timeout for callers waiting on capacity.",
    "quiz": {
      "prompt": "What happens if a failed tryAcquire is followed by an unconditional release?",
      "options": [
        "Available capacity can grow beyond its original limit",
        "The semaphore ignores it",
        "An ownership exception always occurs"
      ],
      "correct": 0,
      "explanation": "Semaphores do not track permit ownership."
    }
  },
  "CountDownLatch": {
    "problem": "A dashboard needs two independently loaded values. A latch lets one coordinator wait for both workers. It does not record whether work succeeded, so inspect the results separately.",
    "code": "var done = new CountDownLatch(2);\nint[] values = new int[2];\nfor (int i = 0; i < 2; i++) {\n    int slot = i;\n    new Thread(() -> {\n        try { values[slot] = slot + 10; }\n        finally { done.countDown(); }\n    }).start();\n}\nif (done.await(2, TimeUnit.SECONDS))\n    System.out.println(values[0] + values[1]);\nelse System.out.println(\"Timeout\");",
    "reason": "A successful await prints 21. Each worker writes its own slot before counting down. Those writes happen-before the coordinator proceeds after successful await. A timeout does not establish that both values are ready.",
    "question": "Why put countDown in finally if a task can fail?",
    "answer": "Otherwise a failure can leave the coordinator waiting forever. Report failure independently through a Future or result type. For another batch, create a new latch because a zero count cannot be reset.",
    "quiz": {
      "prompt": "A latch reaches zero. What happens on another await in a non-interrupted thread?",
      "options": [
        "It starts a new countdown",
        "It returns immediately",
        "It throws BrokenBarrierException"
      ],
      "correct": 1,
      "explanation": "CountDownLatch is a one-shot gate."
    }
  },
  "CyclicBarrier": {
    "problem": "Two simulation workers must finish each round before either starts the next. Both workers participate in the wait. The barrier action runs once per successful round before they continue.",
    "code": "var round = new AtomicInteger();\nvar barrier = new CyclicBarrier(2, () ->\n    System.out.println(round.incrementAndGet()));\nCallable<Void> worker = () -> {\n    for (int i = 0; i < 2; i++)\n        barrier.await(2, TimeUnit.SECONDS);\n    return null;\n};\ntry (var pool = Executors.newFixedThreadPool(2)) {\n    var a = pool.submit(worker);\n    var b = pool.submit(worker);\n    a.get();\n    b.get();\n}",
    "reason": "With both workers arriving in time, the action prints 1 and 2. If one times out, its peer may receive BrokenBarrierException. The application needs a coordinated failure policy.",
    "question": "What if the pool has one thread and the barrier needs two parties?",
    "answer": "The first task occupies the only worker while waiting for the queued second task. An untimed wait can stall forever. Give all participants execution capacity or compose completions without blocking workers on each other.",
    "quiz": {
      "prompt": "One worker waits at a two-party barrier. The other task is queued behind it on a single worker pool. What happens without timeout or interruption?",
      "options": [
        "A new worker is guaranteed",
        "The barrier trips early",
        "Neither task can finish"
      ],
      "correct": 2,
      "explanation": "The first task occupies the only worker needed by its peer."
    }
  },
  "Fork/Join Framework": {
    "problem": "A CPU-heavy calculation splits into independent subranges. Fork one half, compute the other locally, then join. Idle workers can steal queued subtasks. A threshold prevents the bookkeeping from overwhelming useful work.",
    "code": "class Sum extends RecursiveTask<Long> {\n    final int lo, hi;\n    Sum(int lo, int hi) { this.lo = lo; this.hi = hi; }\n    protected Long compute() {\n        if (hi - lo <= 2) {\n            long sum = 0;\n            for (int i = lo; i < hi; i++) sum += i;\n            return sum;\n        }\n        int mid = lo + (hi - lo) / 2;\n        var left = new Sum(lo, mid);\n        left.fork();\n        long right = new Sum(mid, hi).compute();\n        return right + left.join();\n    }\n}\nSystem.out.println(ForkJoinPool.commonPool().invoke(new Sum(1, 5)));",
    "reason": "The ranges [1, 3) and [3, 5) produce 3 and 7. The sum is 10. A threshold of two illustrates splitting. Sequential addition would be cheaper for four numbers.",
    "question": "Would you run blocking JDBC calls in this common pool?",
    "answer": "I would usually isolate blocking work using a dedicated executor or virtual threads with bounded database access. Blocking shared workers can delay unrelated parallel computations. Measure throughput and tail latency before tuning parallelism.",
    "quiz": {
      "prompt": "Why stop splitting a recursive task below a threshold?",
      "options": [
        "Scheduling costs can dominate small computations",
        "Subtasks cannot return values",
        "Forking is limited to two tasks"
      ],
      "correct": 0,
      "explanation": "Measure the threshold for the real workload."
    }
  },
  "Atomic Classes": {
    "problem": "A seat count must never fall below zero. A separate get followed by decrementAndGet can oversell because the condition and decrement are separate. Compare-and-set checks the value and commits the change in one atomic step.",
    "code": "var seats = new AtomicInteger(1);\njava.util.function.BooleanSupplier reserve = () -> {\n    for (;;) {\n        int old = seats.get();\n        if (old == 0) return false;\n        if (seats.compareAndSet(old, old - 1)) return true;\n    }\n};\ntry (var pool = Executors.newFixedThreadPool(2)) {\n    var a = pool.submit(() -> reserve.getAsBoolean());\n    var b = pool.submit(() -> reserve.getAsBoolean());\n    System.out.println(a.get() + \" \" + b.get());\n}",
    "reason": "Exactly one result is true. If both read 1, only one CAS changes 1 to 0. The loser retries, sees zero and returns false. Keep external side effects outside a retry loop.",
    "question": "Would LongAdder work for selling the last ticket?",
    "answer": "LongAdder is useful for high-contention metrics where a concurrent sum can be approximate. It cannot atomically test a limit and reserve capacity. A CAS loop suits one value. For coupled fields, use a lock or atomically replace one immutable state object.",
    "quiz": {
      "prompt": "A CAS update fails because another caller changed the value. What should a conditional decrement do?",
      "options": [
        "Always set the previous value minus one",
        "Reread and recheck the condition",
        "Treat failure as success"
      ],
      "correct": 1,
      "explanation": "The previous decision may be invalid after contention."
    }
  },
  "Virtual Threads (Project Loom)": {
    "problem": "A request spends most of its time waiting on a remote service. Java 21 virtual threads let you keep ordinary blocking code while the JVM schedules many tasks on fewer platform threads. Supported blocking operations can release the carrier to run another task.",
    "code": "var api = new Semaphore(2);\ntry (var pool = Executors.newVirtualThreadPerTaskExecutor()) {\n    var results = new java.util.ArrayList<Future<Boolean>>();\n    for (int i = 0; i < 6; i++) {\n        results.add(pool.submit(() -> {\n            api.acquire();\n            try {\n                Thread.sleep(20);\n                return Thread.currentThread().isVirtual();\n            } finally { api.release(); }\n        }));\n    }\n    for (var f : results) System.out.println(f.get());\n}",
    "reason": "Six tasks each print true through their Future. At most two hold a permit at once. This intentionally models a scarce dependency. The duration is illustrative and is not a benchmark.",
    "question": "Should a Spring Boot service replace every pool with virtual threads?",
    "answer": "First identify where requests wait. Virtual threads can improve throughput for many blocking calls but cannot add CPU cores or database connections. Keep deadlines and resource limits, then compare throughput, p99 latency and downstream saturation under the same load.",
    "quiz": {
      "prompt": "A virtual-thread service exhausts its database connections. What should you limit?",
      "options": [
        "The number of CPU cores",
        "The number of Java classes",
        "Concurrent database access"
      ],
      "correct": 2,
      "explanation": "Lightweight threads do not increase the database connection budget."
    }
  }
}

export function javaSource(code: string) {
  return `import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;

class Demo {
    public static void main(String[] args) throws Exception {
${code.split("\n").map(line => "        " + line).join("\n")}
    }
}
`
}

export const threadingScenarios: QuizItem[] = [
  {
    "prompt": "A checkout service runs on three JVMs. Each uses a synchronized reserve method. Which change protects the last seat across all three?",
    "options": [
      "Use a static synchronized method",
      "Use a shared database update conditioned on remaining seats and verify one row changed",
      "Give checkout threads higher priority"
    ],
    "correct": 1,
    "explanation": "Each JVM owns different monitors. A conditional database update puts the check and change at the shared state boundary."
  },
  {
    "prompt": "Two pool workers each submit a child to the same two-worker pool and wait on get. Both children are queued. What explains the stall?",
    "options": [
      "A volatile visibility failure",
      "An error in priority ordering",
      "The parents occupy all workers needed by their children"
    ],
    "correct": 2,
    "explanation": "This is thread starvation deadlock. Compose results without blocking both workers or isolate dependent work on an appropriately provisioned executor."
  },
  {
    "prompt": "A service sets a volatile reference to a fully constructed configuration snapshot. What keeps later reads consistent across multiple fields?",
    "options": [
      "Make each snapshot immutable and read the reference once per operation",
      "Read the volatile reference separately for every field",
      "Reuse one mutable snapshot and change its fields without coordination"
    ],
    "correct": 0,
    "explanation": "Two reference reads could pick different versions. Capture one published immutable snapshot for a consistent operation."
  },
  {
    "prompt": "Which design makes a lost-update test repeatable without guessing a sleep duration?",
    "options": [
      "Increase iteration count only",
      "Have both workers store local reads, count down and await a shared latch before writing",
      "Join the first worker before starting the second"
    ],
    "correct": 1,
    "explanation": "The latch forces both reads to occur before either write. Joining the first before starting the second serializes the updates."
  },
  {
    "prompt": "A pricing future times out while the remote service may still be processing. Which approach best avoids duplicate charges on retry?",
    "options": [
      "Assume a timeout rolled the work back",
      "Retry with a new transaction ID every time",
      "Use a stable idempotency key and reconcile the original outcome"
    ],
    "correct": 2,
    "explanation": "A local wait ending says nothing definitive about a remote commit. Enforce idempotency where the payment is applied."
  },
  {
    "prompt": "Two thousand virtual threads await a 20-connection pool. CPU use is low and p99 rises. What should you investigate first?",
    "options": [
      "Connection acquisition wait, query time and database saturation",
      "Whether the service needs two thousand platform threads",
      "Whether every thread should be raised to maximum priority"
    ],
    "correct": 0,
    "explanation": "Waiting can move to the database boundary. Measure queue time separately and control the work admitted to that resource."
  },
  {
    "prompt": "A cached value becomes stale between releasing a read lock and acquiring the write lock. What should a refresher do before storing its own result?",
    "options": [
      "Always overwrite the current value",
      "Revalidate that a refresh is still needed under the write lock",
      "Release another reader’s lock"
    ],
    "correct": 1,
    "explanation": "The unlocked interval allows another worker to refresh. Check state again to avoid overwriting newer work."
  },
  {
    "prompt": "Two independent calls take 80 ms and 120 ms. A local merge takes 10 ms. With enough workers, no overhead and both calls started together, what is the earliest result?",
    "options": [
      "210 ms",
      "90 ms",
      "130 ms"
    ],
    "correct": 2,
    "explanation": "The slower branch takes 120 ms. The merge then needs 10 ms. Blocking on the first result before launching the second would make the waits sequential."
  }
]
