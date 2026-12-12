import ConceptExample from "./concept-example"
import layout from "./java-prep.module.css"
import styles from "./intro.module.css"

function Diagram({ caption, steps }: { caption: string; steps: string[] }) {
  return <figure className={styles.figure}><figcaption>{caption}</figcaption>
    <ol>{steps.map((step, i) => <li key={step}>{i > 0 && <span aria-hidden="true">→ </span>}{step}</li>)}</ol>
  </figure>
}

export default function Introduction({ concept }: { concept: number }) {
  return <div className={styles.module}>
    {concept === 0 && <section className={layout.block}><h2>What is Java?</h2>
      <p>Java is both a language and a platform. The language defines what you can write. The standard library supplies reusable types such as String and ArrayList. The virtual machine executes compiled classes. When a backend team ships a Java service, it can build the classes once and deploy them to machines with compatible runtimes.</p>
      <Diagram caption="What travels with the application?" steps={["Hello.java · source","javac · compiler","Hello.class · portable bytecode","Host JVM · execution"]}/>
      <p>A Linux server can use the same class file as a Windows laptop. Each machine needs its own JVM build, and dependencies, file paths, and runtime versions still have to match the application.</p>
      <ConceptExample>{"A team compiles a billing service on a Windows laptop and runs the same class files on a Linux server with a compatible JDK. The application still needs its configuration and dependencies on both machines."}</ConceptExample>
    </section>}
    {concept === 1 && <section className={layout.block}><h2>History of Java</h2>
      <p>At Sun Microsystems, James Gosling and colleagues developed Oak for devices with different hardware. Java debuted publicly in 1995. Remember the original engineering problem: recompiling an application for every device makes distribution expensive. A shared instruction format moves much of that work into the runtime.</p>
      <Diagram caption="Three milestones worth recognizing in code" steps={["1995 · Java launches","2014 · Java 8 adds lambdas and streams","2017 · Java 9 introduces modules"]}/>
      <p>A lambda lets you pass behavior to a library, such as a filter for a stream. A module declares dependencies and which packages a library exposes. These milestones explain code you will encounter in interviews.</p>
      <ConceptExample>{"A Java 7 payment filter might loop over orders and append qualifying ones to a new list. Java 8 let developers express the same selection as a stream filter with a lambda."}</ConceptExample>
    </section>}
    {concept === 2 && <section className={layout.block}><h2>Features of Java</h2>
      <dl><dt>Static typing</dt><dd><code>int count = "3";</code> fails during compilation. A type-correct program can still fail at runtime, for example when it indexes past the end of an array.</dd>
      <dt>Objects and interfaces</dt><dd>A checkout service can accept a Payment interface. Its callers can supply different implementations without changing the checkout logic.</dd>
      <dt>Managed memory</dt><dd>The garbage collector can reclaim unreachable objects. A static list that retains every completed request can still exhaust the heap.</dd>
      <dt>Portability</dt><dd>Class files target the JVM. An application that opens a Windows-only file path still depends on its environment.</dd></dl>
      <ConceptExample>{"A compiler rejects int quantity = \"3\". If a request contains the text \"3\", parse it explicitly, then handle invalid input such as \"three\"."}</ConceptExample>
    </section>}
    {concept === 3 && <section className={layout.block}><h2>JDK / JRE / JVM</h2>
      <p>The JVM is the execution engine. A Java runtime environment supplies that engine and the libraries needed by applications. The JDK adds development tools, including javac for compilation and javap for inspection.</p>
      <figure className={styles.figure}><figcaption>What a developer installs</figcaption><div className={styles.layer}><b>JDK</b> · compiler and inspection tools<div className={styles.layer}><b>Runtime</b> · standard libraries<div className={styles.layer}><b>JVM</b> · runs bytecode</div></div></div></figure>
      <p>This diagram describes roles. Modern distributions can package a custom runtime image, and the JDK need not contain a directory named jre. Install a JDK for the exercises here.</p>
      <ConceptExample>{"A build machine needs the JDK to run javac. A server that receives already-compiled classes needs a compatible runtime to launch them."}</ConceptExample>
    </section>}
    {concept === 4 && <section className={layout.block}><h2>Setting Up Environment</h2>
      <ol><li>Install a JDK 21 distribution for your operating system and CPU architecture. The examples require no IDE or build tool.</li>
      <li>Set JAVA_HOME to the JDK installation directory if your build tools use it. Put the JDK’s bin directory on PATH so your terminal can find java and javac.</li>
      <li>Open a new terminal and run both checks below. Both should report major version 21 for this walkthrough.</li></ol>
      <pre><code>{"java -version\njavac -version"}</code></pre>
      <p>If one version differs or javac is missing, check which executables the shell finds. In PowerShell use <code>Get-Command java, javac</code>. On macOS or Linux use <code>command -v java</code> and <code>command -v javac</code>. Correct PATH before changing your program.</p>
      <ConceptExample>{"If java -version reports 21 but javac -version reports 17, the commands resolve to different installations. Point PATH at the intended JDK bin directory and open a fresh terminal."}</ConceptExample>
    </section>}
    {concept === 5 && <section className={layout.block}><h2>First Java Program</h2>
      <p>Create a file named <code>Hello.java</code>. Predict its output twice: once with the argument Ada and once with no arguments.</p>
      <pre><code>{`public class Hello {
    public static void main(String[] args) {
        String name = args.length == 0 ? "world" : args[0];
        System.out.println("Hello, " + name + "!");
    }
}`}</code></pre>
      <p>In the same directory, compile the file and launch the class. The dot in the class path tells the launcher where to find Hello.class. Arguments after the class name become entries in args.</p>
      <pre><code>{"javac Hello.java\njava -cp . Hello Ada\njava -cp . Hello"}</code></pre>
      <details><summary>Check your predictions</summary><pre><code>{"Hello, Ada!\nHello, world!"}</code></pre><p>The length check chooses a fallback before reading args[0]. Edit the fallback, compile again, and run the final command to see your change.</p></details>
      <ConceptExample>{"Compile Hello.java once, then run java -cp . Hello Ada. Now change Ada to Grace in the command. The greeting changes without recompiling because args supplies the name at launch."}</ConceptExample>
    </section>}
    {concept === 6 && <section className={layout.block}><h2>How Java Works</h2>
      <Diagram caption="Launching the Hello class" steps={["Load class data","Link and verify","Initialize Hello","Invoke main"]}/>
      <p>The class loader locates Hello. During linking, the JVM checks the class file and prepares static fields. Symbolic references may be resolved later as they are used. Initialization runs static initializers; a static block in Hello would execute before its main method.</p>
      <p>HotSpot can interpret bytecode and compile frequently executed code to native instructions while the process runs. To inspect the compiled program yourself, run <code>javap -c Hello</code> and find the instruction that calls println.</p>
      <p><b>Interview scenario.</b> Your laptop builds a service, but an older server reports UnsupportedClassVersionError. Compare the build target with the server’s Java version. Upgrade the runtime or rebuild with a supported target such as <code>javac --release 17 Hello.java</code> when the source and APIs support Java 17.</p>
      <ConceptExample>{"Add a static initializer that prints \"Loaded\" to Hello. The launcher prints Loaded before the greeting because class initialization happens before main."}</ConceptExample>
    </section>}
  </div>
}
