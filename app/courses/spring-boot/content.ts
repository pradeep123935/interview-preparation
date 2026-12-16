export const lessons = [
  {
    "slug": "why-spring",
    "title": "Why use Spring?",
    "idea": "Imagine checkout sends a receipt after every order. If the checkout class constructs a real email client, a unit test risks sending real email. Every caller also has to decide how to configure that client. Start by separating the business decision to send a receipt from the choice of transport.",
    "flow": [
      "Caller chooses a sender",
      "Checkout accepts the sender",
      "Order triggers a receipt"
    ],
    "code": "interface Receipts {\n    void send(String orderId);\n}\n\nclass Checkout {\n    private final Receipts receipts;\n\n    Checkout(Receipts receipts) {\n        this.receipts = receipts;\n    }\n\n    void place(String id) {\n        receipts.send(id);\n    }\n}\n\n// Inside a test\nvar sent = new ArrayList<String>();\nvar checkout = new Checkout(sent::add);\ncheckout.place(\"A17\");\nSystem.out.println(sent); // [A17]",
    "why": "The list acts as a test double. No mail server is involved. Plain Java already supports this design. When dozens of services depend on shared clients, Spring can build the object graph, manage lifetimes and apply common behavior to managed objects.",
    "question": "Would you use Spring for a tiny command-line converter?",
    "answer": "I would first look at how many collaborators need configuration and lifecycle management. For a pure conversion function, plain Java is simple to test. For a service with database clients, multiple implementations and environment-specific settings, central wiring earns its cost.",
    "quiz": {
      "prompt": "Which change makes checkout easy to test without email?",
      "options": [
        "Make the mail field static",
        "Pass a Receipts implementation into the constructor",
        "Construct a mail client on every call"
      ],
      "correct": 1,
      "explanation": "The test can supply an in-memory implementation while production supplies a real sender."
    }
  },
  {
    "slug": "framework-vs-boot",
    "title": "Spring Framework and Spring Boot",
    "idea": "Spring Framework supplies the container, dependency injection, transaction infrastructure and web framework. Boot builds on it with startup conventions, dependency management, starters and conditional defaults. A Spring bean follows the same container rules in either application.",
    "flow": [
      "Boot starts the application",
      "Spring builds the context",
      "Application requests Checkout"
    ],
    "code": "@SpringBootApplication\npublic class OrdersApplication {\n    public static void main(String[] args) {\n        var context = SpringApplication.run(\n            OrdersApplication.class, args);\n        System.out.println(context.getBean(Checkout.class));\n    }\n}",
    "why": "This assumes Checkout and its dependencies are registered. SpringApplication prepares the environment and starts a context. The context resolves getBean. A plain Java class without registration will still produce a missing-bean error.",
    "question": "Can I use Spring without Boot or run Boot without a web server?",
    "answer": "Yes to both. AnnotationConfigApplicationContext can load a plain Spring configuration. A Boot batch job can use a non-web application context. An embedded HTTP server depends on the application type and installed dependencies.",
    "quiz": {
      "prompt": "Who resolves constructor dependencies at runtime?",
      "options": [
        "The Spring container",
        "The Maven compiler plugin",
        "The embedded server"
      ],
      "correct": 0,
      "explanation": "Boot configures the application. The underlying container constructs and connects beans."
    }
  },
  {
    "slug": "inversion-of-control",
    "title": "Inversion of Control",
    "idea": "Ask who decides when Checkout is created. In handwritten wiring, main chooses the creation order. With inversion of control, you describe the objects and let the container invoke your factories when needed. A bean definition is the creation recipe. A bean is the managed instance.",
    "flow": [
      "Register two recipes",
      "Resolve the Receipts parameter",
      "Invoke the Checkout factory"
    ],
    "code": "@Configuration(proxyBeanMethods = false)\nclass OrdersConfig {\n    @Bean\n    Receipts receipts() {\n        return id -> System.out.println(\"Sent \" + id);\n    }\n\n    @Bean\n    Checkout checkout(Receipts receipts) {\n        return new Checkout(receipts);\n    }\n}",
    "why": "Spring sees the factory parameter and obtains the sender before invoking checkout. Reversing the source order of these methods does not reverse the dependency. The new expression is fine here because the container manages the returned object.",
    "question": "How is IoC different from dependency injection?",
    "answer": "IoC describes who controls creation and execution. Dependency injection is one technique for implementing it. Checkout receives a sender without looking it up. Another example of inverted control is a framework invoking an application callback.",
    "quiz": {
      "prompt": "What forces the sender to be available before checkout is built?",
      "options": [
        "Method position",
        "Alphabetical bean names",
        "The factory method parameter"
      ],
      "correct": 2,
      "explanation": "The parameter creates a dependency edge the container must resolve."
    }
  },
  {
    "slug": "dependency-injection",
    "title": "Dependency injection",
    "idea": "A dependency is another object a class needs to do its job. Injection gives that object to the class from outside. For an order service the repository may be essential, while an audit listener can have a harmless default.",
    "flow": [
      "Container finds OrderStore",
      "Constructor receives required store",
      "Setter can replace default audit"
    ],
    "code": "@Service\nclass OrderService {\n    private final OrderStore store;\n    private Audit audit = id -> {};\n\n    OrderService(OrderStore store) {\n        this.store = store;\n    }\n\n    @Autowired(required = false)\n    void setAudit(Audit audit) {\n        this.audit = audit;\n    }\n\n    void place(String id) {\n        store.save(id);\n        audit.record(id);\n    }\n}",
    "why": "Assume Audit has a single record method. Missing OrderStore prevents construction. With no Audit bean, Spring skips the optional setter and leaves the default in place. A mandatory compliance audit should be a required dependency instead.",
    "question": "When would you use ObjectProvider?",
    "answer": "I use it when the dependency should be resolved later or obtained repeatedly, such as a fresh prototype per order. For a genuinely optional single collaborator I can use Optional or an explicit default. Ambiguous candidates still need a selection rule.",
    "quiz": {
      "prompt": "No Audit bean exists. What happens in this example?",
      "options": [
        "The setter receives a null argument",
        "The default audit stays in place",
        "Spring creates a proxy automatically"
      ],
      "correct": 1,
      "explanation": "The optional setter can be skipped. The initialized field remains usable."
    }
  },
  {
    "slug": "injection-styles",
    "title": "Constructor, setter and field injection",
    "idea": "The time at which an object becomes usable matters. A constructor can require every essential collaborator before returning. Setter and field injection happen after construction. A manually constructed object never receives automatic field injection unless the container processes it.",
    "flow": [
      "Call constructor",
      "Populate injectable fields and setters",
      "Run initialization callbacks"
    ],
    "code": "class FieldCheckout {\n    @Autowired Receipts receipts;\n}\n\nclass ConstructorCheckout {\n    private final Receipts receipts;\n\n    ConstructorCheckout(Receipts receipts) {\n        this.receipts = Objects.requireNonNull(receipts);\n    }\n}\n\n// In a plain Java test\nvar first = new FieldCheckout();\nSystem.out.println(first.receipts); // null\nvar second = new ConstructorCheckout(System.out::println);",
    "why": "The first object exists in an incomplete state. The second declares its requirements in its signature and can use a final reference. Spring can use a single constructor without @Autowired on a registered class.",
    "question": "What does a constructor with twelve dependencies suggest?",
    "answer": "I would inspect which methods use which collaborators. If billing, shipping and notifications form separate groups, split them into focused services. Moving dependencies to fields only hides the size of the class.",
    "quiz": {
      "prompt": "When is a field annotated with @Autowired available during ordinary bean creation?",
      "options": [
        "Before the constructor starts",
        "During the constructor body",
        "After construction during population"
      ],
      "correct": 2,
      "explanation": "Required constructor arguments are available earlier than injected fields."
    }
  },
  {
    "slug": "container",
    "title": "BeanFactory and ApplicationContext",
    "idea": "BeanFactory is the core contract for looking up and managing beans. ApplicationContext extends the container capabilities with events, messages, resource loading and automatic discovery of infrastructure such as bean post-processors. Boot applications normally interact with an ApplicationContext.",
    "flow": [
      "Register OrdersConfig",
      "Refresh and create eager singletons",
      "Resolve Checkout twice"
    ],
    "code": "try (var ctx = new AnnotationConfigApplicationContext(\n        OrdersConfig.class)) {\n    BeanFactory factory = ctx;\n    Checkout a = factory.getBean(Checkout.class);\n    Checkout b = ctx.getBean(Checkout.class);\n    System.out.println(a == b); // true\n}",
    "why": "Both references address the same container and the same default singleton definition. Assigning the context to a BeanFactory variable changes which methods are visible to the compiler. It creates no extra container.",
    "question": "Is BeanFactory always lazy and ApplicationContext always eager?",
    "answer": "That distinction is too broad. A typical context pre-instantiates non-lazy singletons during refresh. Lazy definitions, scopes and dependencies affect creation time. An eager singleton can force creation of a lazy dependency it directly requires.",
    "quiz": {
      "prompt": "Which capability is part of ApplicationContext beyond the basic BeanFactory contract?",
      "options": [
        "Publishing application events",
        "Looking up a bean by name",
        "Checking whether a bean exists"
      ],
      "correct": 0,
      "explanation": "ApplicationContext also implements ApplicationEventPublisher."
    }
  },
  {
    "slug": "lifecycle",
    "title": "Spring bean lifecycle",
    "idea": "When checkout depends on a rate table, loading it before injection may fail. For a typical singleton, Spring resolves constructor arguments, constructs the target, populates fields and setters, and runs initialization callbacks. Post-processors participate around initialization and can expose a proxy. Closing the context triggers managed destruction.",
    "flow": [
      "Construct and inject",
      "Initialize and expose the bean",
      "Close the context and release resources"
    ],
    "code": "@Component\nclass RateTable {\n    private final RateSource source;\n    private Map<String, Integer> rates;\n\n    RateTable(RateSource source) {\n        this.source = source;\n    }\n\n    @PostConstruct\n    void load() {\n        rates = Map.copyOf(source.fetch());\n    }\n\n    @PreDestroy\n    void release() {\n        source.unsubscribe();\n    }\n}",
    "why": "Use jakarta.annotation imports with modern Boot. For this example RateSource supplies fetch and unsubscribe. Assume the subscription belongs to this bean. A constructor can already use its arguments. PostConstruct is useful when all injection must have finished. A failing initializer can stop startup.",
    "question": "In what order do the common initialization hooks execute?",
    "answer": "For distinct methods in a standard annotated context, PostConstruct runs before InitializingBean.afterPropertiesSet and then the custom init method. I avoid relying on proxy advice on self-invocations during initialization. PreDestroy needs an orderly shutdown to run reliably.",
    "quiz": {
      "prompt": "A field-injected dependency is null inside the constructor. What is the cleanest fix for a required dependency?",
      "options": [
        "Add a sleep",
        "Move the field to a static variable",
        "Require the dependency in the constructor"
      ],
      "correct": 2,
      "explanation": "A constructor parameter makes the dependency available at the point it is first needed."
    }
  },
  {
    "slug": "scopes",
    "title": "Bean scopes and thread safety",
    "idea": "A singleton is shared per bean definition within its container. Concurrent HTTP requests can enter the same service instance. If a field holds the current order ID, request B can overwrite it between request A’s assignment and read. Keep request data local or give it an appropriate scope.",
    "flow": [
      "Request A stores A17",
      "Request B stores B42",
      "Request A reads B42"
    ],
    "code": "@Service\nclass ReceiptService {\n    // Unsafe when shared by concurrent requests\n    private String current;\n\n    String unsafe(String id) {\n        current = id;\n        return \"Receipt \" + current;\n    }\n\n    String safe(String id) {\n        return \"Receipt \" + id;\n    }\n}",
    "why": "Each invocation has its own parameter. A volatile current would still allow the illustrated interleaving. Prototype creates a new object on each container lookup. Request scope can bind state to a web request. Session scope can span requests and still experience concurrent access.",
    "question": "Why does a prototype injected into a singleton seem to act like a singleton?",
    "answer": "The constructor runs once and receives one prototype instance. For a fresh one on each order, inject ObjectProvider<Cart> and call getObject inside the operation. The caller should handle cleanup for prototype resources.",
    "quiz": {
      "prompt": "What fixes the cross-request ID bug with the least coordination?",
      "options": [
        "Make current volatile",
        "Use the method argument directly",
        "Use a static current field"
      ],
      "correct": 1,
      "explanation": "Removing shared mutable request state prevents the interleaving."
    }
  },
  {
    "slug": "stereotypes",
    "title": "Components, services, repositories and controllers",
    "idea": "Use stereotypes to explain the role of a class. Component is the general scanning marker. Service represents a business operation. Repository marks a persistence boundary and makes the class eligible for persistence exception translation when that infrastructure is active. Controller marks a web handler.",
    "flow": [
      "Controller accepts an ID",
      "Service applies the business rule",
      "Repository accesses storage"
    ],
    "code": "@RestController\nclass OrderController {\n    private final OrderService orders;\n\n    OrderController(OrderService orders) {\n        this.orders = orders;\n    }\n\n    @PostMapping(\"/orders/{id}\")\n    void place(@PathVariable(\"id\") String id) {\n        orders.place(id);\n    }\n}\n\n@Repository\nclass SqlOrders implements OrderStore {\n    public void save(String id) {\n        // Execute the insert here\n    }\n}",
    "why": "The controller delegates to the earlier service, which receives SqlOrders through the OrderStore interface. RestController combines Controller with response-body semantics. Service communicates intent but does not itself create a transaction.",
    "question": "If I replace Repository with Component will injection break?",
    "answer": "A scanned component can still satisfy the same type. The class loses its explicit persistence stereotype and may lose exception translation that relies on Repository. I would check which post-processors are active.",
    "quiz": {
      "prompt": "Does @Service automatically start a transaction?",
      "options": [
        "No, transaction configuration is separate",
        "Yes, on every public method",
        "Only on methods named save"
      ],
      "correct": 0,
      "explanation": "The stereotype alone does not define transactional boundaries."
    }
  },
  {
    "slug": "bean-vs-component",
    "title": "Choosing @Bean or @Component",
    "idea": "A class you own can declare itself a scan candidate. A third-party type such as Clock cannot be edited to add a component annotation. A factory method lets you choose how to construct the instance, set options and expose a useful return type.",
    "flow": [
      "Configuration creates a UTC Clock",
      "Spring registers it",
      "ExpiryPolicy receives it"
    ],
    "code": "@Configuration(proxyBeanMethods = false)\nclass TimeConfig {\n    @Bean\n    Clock clock() {\n        return Clock.systemUTC();\n    }\n}\n\n@Component\nclass ExpiryPolicy {\n    private final Clock clock;\n    ExpiryPolicy(Clock clock) { this.clock = clock; }\n\n    Instant expiresAt() {\n        return clock.instant().plusSeconds(900);\n    }\n}",
    "why": "A unit test can pass Clock.fixed(Instant.EPOCH, ZoneOffset.UTC) directly into ExpiryPolicy. The result is 1970-01-01T00:15:00Z every time. Both registration approaches produce container-managed beans.",
    "question": "What happens if I scan a class and also return another instance from a Bean method?",
    "answer": "With distinct bean names I can end up with two candidates for one dependency. With conflicting names registration can fail. I prefer one registration path unless two separately configured instances are intentional.",
    "quiz": {
      "prompt": "How do you expose a configured third-party time source?",
      "options": [
        "Subclass SpringApplication",
        "Annotate its consuming field with Component",
        "Return it from a Bean factory method"
      ],
      "correct": 2,
      "explanation": "A factory lets you manage instances of types outside your source tree."
    }
  },
  {
    "slug": "candidate-selection",
    "title": "@Autowired, @Qualifier and @Primary",
    "idea": "Two senders implement Receipts. Autowiring first considers compatible types. Qualifiers narrow the candidates. For a single-valued injection point, one primary candidate can resolve a choice among matching beans. Choose a default only when one implementation really is the normal choice.",
    "flow": [
      "Find two Receipts beans",
      "Apply the sms qualifier",
      "Inject the SMS sender"
    ],
    "code": "@Configuration(proxyBeanMethods = false)\nclass Senders {\n    @Bean @Primary\n    Receipts email() {\n        return id -> System.out.println(\"Email \" + id);\n    }\n\n    @Bean @Qualifier(\"sms\")\n    Receipts text() {\n        return id -> System.out.println(\"SMS \" + id);\n    }\n\n    @Bean\n    Checkout checkout(@Qualifier(\"sms\") Receipts sender) {\n        return new Checkout(sender);\n    }\n}",
    "why": "Calling place(\"A17\") prints SMS A17. The email bean is outside the qualified set. Without the qualifier the primary email sender wins. Injecting List<Receipts> collects matching beans, including non-primary ones.",
    "question": "How would you debug NoUniqueBeanDefinitionException?",
    "answer": "I would inspect the exact injection point and candidate list, then look for duplicate registrations. If both senders belong in the application I use a qualifier for a specific requirement, a primary for a general default or a collection for a strategy registry.",
    "quiz": {
      "prompt": "Which sender is used by the qualified checkout factory?",
      "options": [
        "Email because it is primary",
        "SMS because it matches the qualifier",
        "Both run automatically"
      ],
      "correct": 1,
      "explanation": "Primary selection operates among eligible candidates."
    }
  },
  {
    "slug": "cycles",
    "title": "Circular dependencies",
    "idea": "Checkout needs Inventory to reserve items. Inventory calls Checkout to finish the order. With constructor injection each object needs the other before it can exist. A container cannot complete that graph using ordinary eager constructors.",
    "flow": [
      "Checkout needs Inventory",
      "Inventory needs Checkout",
      "Construction returns to an unfinished bean"
    ],
    "code": "@Service\nclass PlaceOrder {\n    private final Inventory stock;\n    private final Payments payments;\n\n    PlaceOrder(Inventory stock, Payments payments) {\n        this.stock = stock;\n        this.payments = payments;\n    }\n\n    void run(String id) {\n        stock.reserve(id);\n        payments.charge(id);\n    }\n}",
    "why": "The refactoring gives orchestration to PlaceOrder. Inventory and Payments no longer call the orchestrator. This solves the construction cycle. A real payment failure after reservation still needs a release or compensation policy.",
    "question": "Can @Lazy resolve a constructor cycle?",
    "answer": "A lazy proxy can defer resolving one side until first use. Calling it immediately during construction can reintroduce the failure. I first look for an orchestration responsibility that should move out of the two services.",
    "quiz": {
      "prompt": "Why can two eager constructors requiring each other fail?",
      "options": [
        "Neither object can be supplied first",
        "Spring only permits one constructor per application",
        "Singletons cannot depend on other singletons"
      ],
      "correct": 0,
      "explanation": "Each creation request depends on another unfinished creation request."
    }
  },
  {
    "slug": "scanning",
    "title": "Component scanning",
    "idea": "The package of the application class normally determines the starting point for component scanning. A sibling package can be on the classpath yet outside the search. A package contains code. A scan decides which candidates become bean definitions.",
    "flow": [
      "Main class in com.shop.orders",
      "Scan orders and its descendants",
      "Sibling com.shop.mail is missed"
    ],
    "code": "package com.shop;\n\n@SpringBootApplication\npublic class OrdersApplication {\n    public static void main(String[] args) {\n        SpringApplication.run(OrdersApplication.class, args);\n    }\n}\n\n// Separate file in com.shop.mail\n// @Component class MailSender implements Receipts { ... }",
    "why": "Placing the main class at com.shop covers both com.shop.orders and com.shop.mail. Another option is scanBasePackageClasses with marker types. That setting affects component scanning. Entity and repository discovery can have their own configuration.",
    "question": "An annotated service is missing at startup. What would you check?",
    "answer": "I start with the missing type in the deepest exception. I check the package boundary, runtime dependency, active profiles, conditions and exclusions. In a slice test I also check which beans that test intentionally loads.",
    "quiz": {
      "prompt": "Which package does a default scan from com.shop.orders cover?",
      "options": [
        "com.shop.mail",
        "com.shared",
        "com.shop.orders.payment"
      ],
      "correct": 2,
      "explanation": "Scanning descends from the application package."
    }
  },
  {
    "slug": "configuration-proxies",
    "title": "@Configuration and proxy methods",
    "idea": "A call from one Bean method to another looks like an ordinary Java call. In a full configuration class Spring can intercept it and obtain the managed bean. With proxyBeanMethods disabled the same call executes the method body again. This difference matters for resources and identity.",
    "flow": [
      "Container creates sender bean",
      "Direct call runs the factory again",
      "Checkout receives a separate sender"
    ],
    "code": "@Configuration(proxyBeanMethods = false)\nclass ShopConfig {\n    @Bean\n    MailSender sender() {\n        return new MailSender();\n    }\n\n    @Bean\n    Checkout checkout() {\n        return new Checkout(sender());\n    }\n}\n\n// Prefer this replacement for checkout()\n// @Bean\n// Checkout checkout(MailSender sender) {\n//     return new Checkout(sender);\n// }",
    "why": "Assume MailSender implements Receipts. Each direct call constructs a fresh object in this configuration. The replacement parameter asks Spring for the managed instance and works with either proxy setting. Disabling configuration method interception leaves normal bean scope management intact.",
    "question": "Does proxyBeanMethods=false disable transactional proxies?",
    "answer": "It controls interception of calls between configuration factory methods. Transaction advice uses separate infrastructure around eligible application beans. I treat these as different proxy responsibilities.",
    "quiz": {
      "prompt": "How can checkout reliably receive the managed singleton with method proxies disabled?",
      "options": [
        "Call new MailSender() inside checkout",
        "Declare a MailSender parameter on the Bean method",
        "Make the factory private"
      ],
      "correct": 1,
      "explanation": "The container resolves factory parameters using registered beans."
    }
  },
  {
    "slug": "application-annotation",
    "title": "Inside @SpringBootApplication",
    "idea": "A single annotation brings together three responsibilities. SpringBootConfiguration identifies the primary configuration. EnableAutoConfiguration imports conditional infrastructure. ComponentScan discovers application classes. The location of the annotated class therefore affects what Spring can find.",
    "flow": [
      "Primary configuration",
      "Discover application components",
      "Import eligible Boot configuration"
    ],
    "code": "@SpringBootApplication\nclass OrdersApplication {\n    @Bean\n    Clock orderClock() {\n        return Clock.systemUTC();\n    }\n\n    public static void main(String[] args) {\n        SpringApplication.run(OrdersApplication.class, args);\n    }\n}",
    "why": "The clock comes from explicit configuration. A nearby Service comes from scanning. A library default can come from auto-configuration. These are three registration mechanisms, not a strict execution timeline. The main method launches the application.",
    "question": "Will adding @SpringBootApplication alone start an HTTP server?",
    "answer": "Boot determines the application type from available classes and configuration. A servlet application needs appropriate web and server infrastructure. A command-line application can use the same annotation without opening a port.",
    "quiz": {
      "prompt": "Which part discovers your nearby @Service classes?",
      "options": [
        "ComponentScan",
        "SpringBootConfiguration alone",
        "The Java main method"
      ],
      "correct": 0,
      "explanation": "Component scanning identifies eligible application classes in the configured packages."
    }
  },
  {
    "slug": "auto-configuration",
    "title": "How auto-configuration works",
    "idea": "A notification library wants to supply an email sender only when the application has no sender. Boot discovers candidate auto-configurations and evaluates conditions against classpath entries, properties and bean definitions. A default can back off when the application provides its own bean.",
    "flow": [
      "Discover sender configuration",
      "Check for a Receipts bean",
      "Register the default only if missing"
    ],
    "code": "@AutoConfiguration\nclass ReceiptDefaults {\n    @Bean\n    @ConditionalOnMissingBean(Receipts.class)\n    Receipts defaultSender() {\n        return id -> System.out.println(\"Email \" + id);\n    }\n}",
    "why": "Assume this class is registered as an auto-configuration candidate. An application-defined Receipts bean causes the method condition to fail. The default definition is skipped, so no overriding of an existing bean name is required. Conditions see definitions processed so far.",
    "question": "A default unexpectedly disappeared. How would you investigate?",
    "answer": "I run with --debug and read the conditions evaluation report for that configuration. I check negative matches, excluded configurations and user-defined bean types. A missing default can be a correct response to a custom bean.",
    "quiz": {
      "prompt": "The application supplies its own Receipts bean. What happens to this default?",
      "options": [
        "Both send automatically",
        "The default replaces the custom bean",
        "The default method is skipped"
      ],
      "correct": 2,
      "explanation": "ConditionalOnMissingBean backs off when a matching bean is already registered."
    }
  },
  {
    "slug": "conditions",
    "title": "Conditional annotations",
    "idea": "A receipt feature must be enabled explicitly and use an available mail library. Combine classpath and property checks on a configuration. Add a missing-bean check to allow a custom implementation. Each condition answers a separate question.",
    "flow": [
      "Is MailClient available?",
      "Is shop.mail.enabled true?",
      "Create a sender if none exists"
    ],
    "code": "@AutoConfiguration\n@ConditionalOnClass(MailClient.class)\n@ConditionalOnProperty(\n    prefix = \"shop.mail\", name = \"enabled\",\n    havingValue = \"true\", matchIfMissing = false)\nclass MailDefaults {\n    @Bean\n    @ConditionalOnMissingBean(Receipts.class)\n    Receipts sender(MailClient client) {\n        return client::send;\n    }\n}",
    "why": "MailClient.class being present means the type can be loaded. It says nothing about an instance in the container. With the property enabled and no existing sender, construction still needs a MailClient bean. Add ConditionalOnBean when the intended behavior is to skip the feature in its absence.",
    "question": "Why isolate optional library types in a separate configuration?",
    "answer": "A JVM may resolve a method signature before a method-level condition can protect it. Isolating optional types behind a class-level condition lets Spring evaluate metadata before loading that configuration. I also test with the dependency absent.",
    "quiz": {
      "prompt": "The property is missing and the library is installed. What happens?",
      "options": [
        "The default is enabled",
        "The configuration is skipped",
        "A blank property is injected"
      ],
      "correct": 1,
      "explanation": "The explicit matchIfMissing setting makes this feature opt-in."
    }
  },
  {
    "slug": "starters",
    "title": "Starters and dependency management",
    "idea": "A developer adds one dependency and several libraries appear. A starter groups useful dependencies for a feature. A dependency management BOM aligns versions. Auto-configuration makes runtime decisions once those libraries are present. Trace these responsibilities separately when diagnosing startup changes.",
    "flow": [
      "Add the JDBC starter",
      "Build resolves JDBC libraries and pool",
      "Boot checks datasource conditions"
    ],
    "code": "<!-- Maven project with Boot dependency management -->\n<dependency>\n    <groupId>org.springframework.boot</groupId>\n    <artifactId>spring-boot-starter-jdbc</artifactId>\n</dependency>\n\n<!-- Inspect transitive dependencies -->\n<!-- mvn dependency:tree -->",
    "why": "With the usual starter dependencies, Spring JDBC and a connection pool become available. The application still needs an appropriate driver and connection details or a supported embedded database. The starter cannot infer production credentials.",
    "question": "Can I import a BOM and expect JDBC classes to appear?",
    "answer": "A BOM supplies managed versions for dependencies I choose to include. It does not add every managed library. I declare the starter or specific dependencies and inspect the resolved tree for exclusions or conflicts.",
    "quiz": {
      "prompt": "What is the main job of a starter?",
      "options": [
        "Bring related dependencies into the project",
        "Store database credentials",
        "Guarantee every conditional bean exists"
      ],
      "correct": 0,
      "explanation": "Runtime conditions and environment settings are evaluated separately."
    }
  },
  {
    "slug": "startup",
    "title": "Application startup and readiness",
    "idea": "SpringApplication.run prepares the environment, creates a suitable context and loads definitions. Refresh performs the work needed to initialize the context, including creation of regular eager singletons. Boot then runs application and command-line runners before announcing readiness.",
    "flow": [
      "Refresh the application context",
      "Execute startup runners",
      "Publish ApplicationReadyEvent"
    ],
    "code": "@Component\nclass Warmup implements ApplicationRunner {\n    public void run(ApplicationArguments args) {\n        System.out.println(\"Load shipping rules\");\n    }\n\n    @EventListener(ApplicationReadyEvent.class)\n    public void ready() {\n        System.out.println(\"Ready\");\n    }\n}",
    "why": "With synchronous startup this prints Load shipping rules before Ready. A runner that throws can prevent readiness. An asynchronous job started by a runner can continue after it returns, so readiness should reflect what the application truly needs before serving traffic.",
    "question": "The server port is open but requests still fail during deployment. What could be wrong?",
    "answer": "In a web application the server can start during context refresh, before required warmup finishes. I check startup events, runner duration and readiness probes. I keep mandatory work bounded and move optional cache warming out of the critical path.",
    "quiz": {
      "prompt": "What normally runs after refresh but before ApplicationReadyEvent?",
      "options": [
        "A PreDestroy method",
        "The JVM shutdown hook",
        "An ApplicationRunner"
      ],
      "correct": 2,
      "explanation": "Boot invokes the runners before publishing readiness."
    }
  },
  {
    "slug": "custom-auto-configuration",
    "title": "Build a custom auto-configuration",
    "idea": "Package the receipt sender so a second service can use it without scanning the library. The library should contribute a default only when enabled and allow the consumer to replace it. Keep the auto-configuration in a dedicated package outside ordinary application scanning.",
    "flow": [
      "Register the library candidate",
      "Evaluate opt-in and missing-bean conditions",
      "Inject the chosen sender into Checkout"
    ],
    "code": "package com.acme.receipts;\n\n@AutoConfiguration\n@ConditionalOnProperty(prefix = \"shop.receipts\",\n    name = \"enabled\", havingValue = \"true\")\npublic class ReceiptAutoConfiguration {\n    @Bean\n    @ConditionalOnMissingBean(Receipts.class)\n    Receipts receiptSender() {\n        return id -> System.out.println(\"Receipt \" + id);\n    }\n}",
    "why": "Use the public Receipts interface in this library. The imports resource below lists the fully qualified configuration class, one candidate per line. In the consuming application, set shop.receipts.enabled=true. Keep the application’s own sender definition to test back-off, then remove it to test the default.",
    "question": "How do you prove the library behaves correctly without starting a web server?",
    "answer": "I use ApplicationContextRunner with the candidate configuration. I test disabled, enabled and user-supplied sender cases. For the last case I assert identity as well as count. I also start a small consumer application with the packaged library to check discovery because explicitly importing the candidate bypasses that step.",
    "quiz": {
      "prompt": "Which resource advertises an auto-configuration to modern Spring Boot?",
      "options": [
        "application.properties only",
        "META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports",
        "The component class name in pom.xml"
      ],
      "correct": 1,
      "explanation": "Boot reads candidate class names from the imports resource in the library."
    }
  }
]

export const root = "/courses/spring-boot/"
export const pathFor = (slug: string) => root + slug + "/"
export const springIds = lessons.map(item => pathFor(item.slug))
export const groups = [
  "Start with plain Java",
  "Understand the container",
  "Resolve wiring problems",
  "Follow Boot startup and defaults",
]
