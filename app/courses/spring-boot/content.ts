import type { QuizItem } from "../java-chapters"

type LessonBlock = { heading?: string; text?: string; code?: string; diagram?: boolean; ask?: string; hint?: string; explain?: string }
type Lesson = {
  slug: string
  title: string
  idea: string
  blocks: LessonBlock[]
  flow: string[]
  summary: string
  question: string
  answer: string
  quiz: QuizItem
}

export const lessons: Lesson[] = [
  {
    "slug": "why-spring",
    "title": "Why use Spring?",
    "idea": "Imagine you’ve joined a team building an online shop. A customer places order A17. The shop checks stock, collects payment, saves the order and sends a receipt. You can do all four jobs in Java. So why would the team bring in Spring? Let’s build the payment part twice and find out.",
    "flow": [
      "main creates one RazorpayService",
      "OrderService saves a reference to it",
      "placeOrder calls pay on that object"
    ],
    "question": "Why do we need Spring if Java already supports constructor injection?",
    "answer": "We can do constructor injection ourselves. In my shop example, main creates the payment provider and passes it to OrderService. As more services share clients and database connections, managing their creation, configuration and cleanup becomes more work. Spring manages those relationships for us. I can still unit test OrderService with a payment object I supply directly.",
    "quiz": {
      "prompt": "A developer writes private final PaymentService payment = new StripeService() inside OrderService. Has the payment dependency been injected?",
      "options": [
        "Yes, the field has an interface type",
        "No, OrderService still chooses and creates the provider",
        "Yes, the field is final"
      ],
      "correct": 1,
      "explanation": "The interface describes what the field can hold. Injection happens when another object supplies the dependency, for example through the constructor."
    },
    "summary": "Dependency injection is the design choice. Spring is one way to automate the setup. If you can point to who creates the sender in each program, you have understood this lesson.",
    "blocks": [
      {
        "heading": "What happens when you press Place order?"
      },
      {
        "text": "Think of OrderService as the class responsible for deciding what happens next. It asks InventoryService whether the item is available, a payment service to collect the money and a receipt service to notify the customer. Since OrderService needs those other objects to do its job, we call them its dependencies."
      },
      {
        "text": "Let’s put stock and receipts aside for a minute. We’ll pretend the shop uses Razorpay. The print statement stands in for the provider’s work. Nothing here contacts a payment system or moves money."
      },
      {
        "code": "class RazorpayService {\n    void pay(String id) {\n        System.out.println(\"Razorpay processed \" + id);\n    }\n}\n\nclass OrderService {\n    private final RazorpayService payment = new RazorpayService();\n\n    void placeOrder(String id) {\n        payment.pay(id);\n    }\n}\n\n// These two lines go inside main\nOrderService orders = new OrderService();\norders.placeOrder(\"A17\");"
      },
      {
        "text": "Start with the last two lines. The first creates an OrderService object. While Java builds it, the field initializer runs new RazorpayService(). We now have two objects. The second line calls placeOrder, which calls pay on the payment object. The console prints Razorpay processed A17."
      },
      {
        "ask": "How many payment objects will you create if you call orders.placeOrder three times on that same OrderService?",
        "hint": "Find the line containing new RazorpayService(). Does that line run inside placeOrder?",
        "explain": "One. The field is initialized when the OrderService is created. Calling placeOrder three times uses the same payment object three times. Creating a second OrderService would create a second payment object in this design."
      },
      {
        "heading": "Now the business asks for Stripe"
      },
      {
        "text": "Find the exact line you would change. You have to open OrderService and change both the field type and the object it creates. If returns, subscriptions and checkout each make the same choice independently, the change spreads to three places. This dependence on a particular implementation is called tight coupling."
      },
      {
        "text": "What does the order actually need to know? It needs to be able to ask someone to pay for A17. It doesn’t need to know how to build a Razorpay or Stripe client. Let’s give that shared operation a name."
      },
      {
        "code": "interface PaymentService {\n    void pay(String id);\n}"
      },
      {
        "text": "An interface is a contract. Any class that implements PaymentService must provide the pay operation. The interface itself cannot make a payment. We still need a concrete object, such as an instance of StripeService."
      },
      {
        "heading": "Give the order its payment object"
      },
      {
        "text": "Here’s a complete replacement program. Save it as Demo.java and run java Demo.java with JDK 21. Look at main first. Then follow the object named provider into the constructor, the block called OrderService that runs when that object is created."
      },
      {
        "code": "interface PaymentService {\n    void pay(String id);\n}\n\nclass RazorpayService implements PaymentService {\n    public void pay(String id) {\n        System.out.println(\"Razorpay processed \" + id);\n    }\n}\n\nclass StripeService implements PaymentService {\n    public void pay(String id) {\n        System.out.println(\"Stripe processed \" + id);\n    }\n}\n\nclass OrderService {\n    private final PaymentService payment;\n\n    OrderService(PaymentService provider) {\n        this.payment = provider;\n    }\n\n    void placeOrder(String id) {\n        payment.pay(id);\n    }\n}\n\npublic class Demo {\n    public static void main(String[] args) {\n        PaymentService provider = new RazorpayService();\n        OrderService orders = new OrderService(provider);\n        orders.placeOrder(\"A17\");\n    }\n}"
      },
      {
        "heading": "Follow one object through three lines"
      },
      {
        "text": "First, new RazorpayService() creates the actual object. PaymentService on the left tells Java which operations the variable promises to support. The object on the right determines which version of pay will run."
      },
      {
        "text": "Second, new OrderService(provider) passes a reference to that object. Inside the constructor, this.payment means the field on the new order service. The assignment stores the reference for later. There is no second payment object."
      },
      {
        "text": "Third, orders.placeOrder(\"A17\") reaches payment.pay(id). Java follows the saved reference and runs RazorpayService.pay. You see Razorpay processed A17."
      },
      {
        "diagram": true
      },
      {
        "ask": "Change only new RazorpayService() in main to new StripeService(). Which line prints now? Does OrderService need an edit?",
        "hint": "Check whether OrderService mentions either provider by name.",
        "explain": "The output becomes Stripe processed A17. Both implementations satisfy PaymentService, so the same constructor accepts either object. The choice moved into main."
      },
      {
        "heading": "You’ve just used dependency injection"
      },
      {
        "text": "The dependency is the payment object. Injection is the act of supplying it from outside. In this program it happens at new OrderService(provider). Because the constructor receives it, we call this constructor injection. No Spring code has run yet."
      },
      {
        "text": "There are two separate ideas here. The interface makes the provider interchangeable. Injection lets the caller choose the instance. Even a constructor taking a concrete RazorpayService would be injection, although it would give you fewer choices."
      },
      {
        "heading": "What work is left for Spring?"
      },
      {
        "text": "Suppose the real sender needs a mail client. The payment client needs settings. Inventory and order storage both need the same database connection pool, a group of reusable connections. Who creates that pool? How do you make sure both services use the same one? Who closes it when the application stops?"
      },
      {
        "text": "You can handle all of this in ordinary Java. Here’s a sketch of what the setup might grow into. The business classes are placeholders. Notice how many relationships main now needs to know before an order can even be placed."
      },
      {
        "code": "ConnectionPool pool = new ConnectionPool(settings);\nInventory inventory = new Inventory(pool);\nOrderStore store = new OrderStore(pool);\nMailClient mail = new MailClient(settings);\nReceipts sender = new EmailReceipts(mail);\nCheckout checkout = new Checkout(inventory, store, payment, sender);"
      },
      {
        "text": "Spring provides a container, a manager for application objects. You give it instructions describing what it can create. It figures out which objects are needed first, supplies them to their consumers, reuses shared instances and can call cleanup methods when the application closes. Spring calls an object it manages a bean."
      },
      {
        "heading": "Compare Spring with the line you wrote in main"
      },
      {
        "text": "Return to the small payment program. In a Spring project, the following configuration can supply the two objects that main created manually. An annotation is a label beginning with @ that a framework can read. @Configuration identifies a class of setup instructions. @Bean identifies a method whose return value Spring should manage."
      },
      {
        "code": "@Configuration\nclass PaymentConfig {\n    @Bean\n    PaymentService paymentService() {\n        return new RazorpayService();\n    }\n\n    @Bean\n    OrderService orderService(PaymentService provider) {\n        return new OrderService(provider);\n    }\n}"
      },
      {
        "text": "Read the second method first. It needs a PaymentService. Spring finds the first method, obtains the RazorpayService object and passes that object as provider. The constructor assignment works exactly as it did in plain Java. The difference is who supplies the argument."
      },
      {
        "text": "This small example has more setup lines than the Java version. The benefit becomes clearer when several services need the same configured object. Spring can reuse its managed instance across those services. It also offers support for web requests and database transactions, where several changes must succeed or be rolled back together."
      },
      {
        "heading": "Try the same reasoning with receipts"
      },
      {
        "text": "The next lesson uses the receipt part of checkout. Let’s give it a clean starting point. These are the complete business classes for that example. They are independent of the earlier sketch that included inventory and storage."
      },
      {
        "code": "interface Receipts {\n    void send(String id);\n}\n\nclass EmailReceipts implements Receipts {\n    public void send(String id) {\n        System.out.println(\"Email for \" + id);\n    }\n}\n\nclass Checkout {\n    private final Receipts receipts;\n\n    Checkout(Receipts sender) {\n        this.receipts = sender;\n    }\n\n    void place(String id) {\n        receipts.send(id);\n    }\n}"
      },
      {
        "ask": "Which object does Checkout need, and which class can supply it?",
        "hint": "Read the type inside Checkout’s constructor. Now look for the class that implements that type.",
        "explain": "Checkout requires a Receipts object. An EmailReceipts instance qualifies. In ordinary Java you can write new Checkout(new EmailReceipts()). In the configuration below, Spring provides that same kind of object."
      },
      {
        "code": "@Configuration\nclass ShopConfig {\n    @Bean\n    Receipts receipts() {\n        return new EmailReceipts();\n    }\n\n    @Bean\n    Checkout checkout(Receipts sender) {\n        return new Checkout(sender);\n    }\n}"
      },
      {
        "text": "This is the ShopConfig that we’ll use next. Look for the same pattern you saw in PaymentConfig. The first method creates a dependency. The second method receives it. The next question is how to start the container that reads these instructions."
      }
    ]
  },
  {
    "slug": "framework-vs-boot",
    "title": "Spring Framework and Spring Boot",
    "idea": "The checkout example still needs someone to start Spring. You might have seen projects where a single main method starts a web server, creates hundreds of objects and connects to a database. Which part of that is Spring, and which part is Spring Boot?",
    "flow": [
      "Boot reads settings and starts a context",
      "Spring discovers ShopConfig and constructs Checkout",
      "The same place method sends the receipt"
    ],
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
    },
    "summary": "Spring Framework provides the container and application features. Boot starts and configures a Spring application using conventions you can override.",
    "blocks": [
      {
        "text": "Before running the two versions, circle the line that actually sends the receipt. In both programs it is shop.place(\"A17\"). Everything above it prepares the shop. Keeping those two jobs separate makes it easier to see what Boot adds."
      },
      {
        "heading": "Separate the application from its startup"
      },
      {
        "text": "Checkout.place is application code. It records the decision to send a receipt. The Spring Framework provides the container that can create Checkout and connect it to the sender. It also includes facilities for handling web requests, accessing data and coordinating transactions."
      },
      {
        "text": "Spring Boot is built on that framework. It supplies a standard way to start an application and chooses many common settings based on the libraries available and the choices you have already made."
      },
      {
        "heading": "What plain Spring looks like"
      },
      {
        "text": "Use ShopConfig from lesson 1. An application context is Spring’s working container. The long class name below means that the context reads Java classes marked with configuration annotations."
      },
      {
        "code": "try (AnnotationConfigApplicationContext context =\n         new AnnotationConfigApplicationContext(ShopConfig.class)) {\n    Checkout shop = context.getBean(Checkout.class);\n    shop.place(\"A17\");\n}"
      },
      {
        "text": "Passing ShopConfig tells Spring where the creation instructions live. getBean asks for an object of the given type. Closing the block closes the context. This is enough to print Email for A17. No HTTP server or Boot launcher is required."
      },
      {
        "heading": "What changes when Boot starts it?"
      },
      {
        "text": "Place OrdersApplication and ShopConfig in the same package, such as com.shop. In a Boot project the following is an alternative entry point. A package is the named group of classes declared at the top of a Java file."
      },
      {
        "code": "@SpringBootApplication\npublic class OrdersApplication {\n    public static void main(String[] args) {\n        ConfigurableApplicationContext context =\n            SpringApplication.run(OrdersApplication.class, args);\n        Checkout shop = context.getBean(Checkout.class);\n        shop.place(\"A17\");\n    }\n}"
      },
      {
        "diagram": true
      },
      {
        "ask": "You remove SpringApplication.run and create the plain Spring context shown above. Will sending A17 still work?",
        "hint": "What does ShopConfig already know how to create?",
        "explain": "Yes. ShopConfig provides the sender and Checkout. Once the plain context reads those instructions, shop.place still prints Email for A17. Boot made startup more convenient. The business method belongs to your code."
      },
      {
        "text": "The business logic and the sender have not changed. Boot can also read application.properties and prepare infrastructure for installed libraries. For example, with a suitable web starter and server available, Boot can configure a server to accept HTTP requests. You still write the operation that should handle each request."
      },
      {
        "heading": "Diagnose a common misunderstanding"
      },
      {
        "text": "If you delete ShopConfig and leave Checkout as an ordinary unregistered class, the lookup fails. Boot has no instruction telling it to create that Checkout. A starter helps install libraries. It cannot guess which business objects your application needs."
      }
    ]
  },
  {
    "slug": "inversion-of-control",
    "title": "Inversion of Control",
    "idea": "In lesson 1 you saw new Checkout(sender) inside a Spring configuration. If the code still says new, how can Spring be in control? The key question is who calls that line and decides what sender is available.",
    "flow": [
      "Spring reads the Checkout recipe",
      "The parameter requires Receipts",
      "Spring supplies the sender and invokes checkout"
    ],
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
    },
    "summary": "IoC describes who controls creation. Injection describes how the created sender gets into Checkout. In this example Spring controls the call and the constructor receives the dependency.",
    "blocks": [
      {
        "text": "Imagine you are Spring for a minute. You have a list of methods you can call, but you must supply every required argument. Start with the object the customer needs, then work backward until you find something you can build immediately."
      },
      {
        "heading": "Who calls whom?"
      },
      {
        "text": "In ordinary hand-written setup, main calls a constructor for the sender and then a constructor for checkout. If the sender later needs a mail client, main must construct that client first too. The caller chooses the order."
      },
      {
        "code": "Receipts sender = new EmailReceipts();\nCheckout shop = new Checkout(sender);"
      },
      {
        "text": "Now imagine writing instructions for creating each object and handing them to a manager. The manager works out which instructions must run first. That change in responsibility is inversion of control, often shortened to IoC."
      },
      {
        "heading": "Give Spring the creation instructions"
      },
      {
        "code": "@Configuration\nclass OrdersConfig {\n    @Bean\n    Checkout checkout(Receipts sender) {\n        return new Checkout(sender);\n    }\n\n    @Bean\n    Receipts receipts() {\n        return new EmailReceipts();\n    }\n}"
      },
      {
        "text": "A configuration class groups instructions. A method marked @Bean is a factory method, which means it returns an object for the container to manage. A bean definition is the instruction Spring records. The actual sender created from it is the bean."
      },
      {
        "diagram": true
      },
      {
        "ask": "If the receipts method needs a MailClient, which object must be available first?",
        "hint": "Write the argument beside each method. Stop at the method with nothing left to request.",
        "explain": "Assuming MailClient has no dependencies, obtain it first. Use it to create the sender, then pass that sender to checkout. If no recipe supplies the client, the chain stops at the missing argument even though the error may mention Checkout first."
      },
      {
        "heading": "Why is the checkout method written first?"
      },
      {
        "text": "It is deliberate. Spring resolves dependencies using the method parameters. It can read both definitions before creating the objects. If the sender already exists in the container, Spring can use that instance. Otherwise it can create it first. Moving the methods around in the file does not remove or reverse the dependency."
      },
      {
        "heading": "What if we remove the sender recipe?"
      },
      {
        "text": "With no other Receipts bean, Spring cannot satisfy the required parameter. A normal eager startup fails before the first order arrives. The useful part of the error is the missing type and the method parameter that requested it. Start there rather than reading a long stack trace from top to bottom."
      }
    ]
  },
  {
    "slug": "dependency-injection",
    "title": "Dependency injection",
    "idea": "A checkout needs a sender in the same way that a printer needs paper to produce a page. The practical question is how the sender reaches the checkout object. Let’s follow a single argument from the caller into the field and then into a method call.",
    "flow": [
      "email refers to one sender",
      "The constructor copies that reference into the field",
      "place uses the saved reference to call send"
    ],
    "question": "Where exactly does dependency injection happen in new Checkout(email)?",
    "answer": "The caller created a sender and passed it into the constructor. Checkout stores that reference and uses it later. The caller can swap in a test sender without changing the order logic. Spring can act as that caller when it manages the object.",
    "quiz": {
      "prompt": "No Audit bean exists. What happens in this example?",
      "options": [
        "The setter receives a null argument",
        "The setter is skipped and track safely skips recording",
        "Spring creates a proxy automatically"
      ],
      "correct": 1,
      "explanation": "The optional setter is skipped. The field remains null and the guard prevents a call on a missing object."
    },
    "summary": "A dependency is the object you need. Injection means receiving it from outside. Constructor injection makes the required inputs visible at creation time.",
    "blocks": [
      {
        "text": "The word injection can sound like a special Java operation. Keep your eye on an ordinary assignment. Before the constructor runs the caller holds the sender. Afterwards Checkout also has a reference to it."
      },
      {
        "heading": "Read the constructor slowly"
      },
      {
        "code": "class Checkout {\n    private final Receipts receipts;\n\n    Checkout(Receipts sender) {\n        this.receipts = sender;\n    }\n\n    void place(String id) {\n        receipts.send(id);\n    }\n}"
      },
      {
        "text": "Receipts is the required type. sender is a local name that exists while the constructor runs. this.receipts is the field the object keeps for later. Assigning the argument to the field copies a reference. It creates no second sender. The word final prevents reassignment of the field after construction."
      },
      {
        "heading": "Inject it yourself first"
      },
      {
        "code": "EmailReceipts email = new EmailReceipts();\nCheckout shop = new Checkout(email);\nshop.place(\"A17\");"
      },
      {
        "diagram": true
      },
      {
        "ask": "After new Checkout(email), the caller assigns email = new EmailReceipts(). Does checkout switch to that new sender?",
        "hint": "The constructor copied the value of the reference. It did not save the caller’s variable.",
        "explain": "Checkout still holds the first object. Reassigning the caller’s variable changes only that variable. If both sides instead kept the original reference, changes to that same object could be visible through either reference."
      },
      {
        "text": "The middle line is the injection. Java accepts email because EmailReceipts implements Receipts. For a test, the exact same constructor accepts TestReceipts. The interface defines what the object can do. The implementation supplies the behavior."
      },
      {
        "heading": "Then let Spring provide it"
      },
      {
        "code": "@Bean\nCheckout checkout(Receipts sender) {\n    return new Checkout(sender);\n}"
      },
      {
        "text": "Assume the context contains one compatible sender. Spring supplies the factory argument. The factory passes it to the constructor. Calling place still happens separately. Creating a bean does not trigger an order."
      },
      {
        "heading": "What about optional dependencies?"
      },
      {
        "text": "Suppose the shop can also record a marketing event. Losing that event should not stop checkout. One option is a setter that Spring may skip when no matching bean exists. Put the following members inside a managed class. Here Audit is an interface with a record method."
      },
      {
        "code": "private Audit audit;\n\n@Autowired(required = false)\nvoid setAudit(Audit audit) {\n    this.audit = audit;\n}\n\nvoid track(String id) {\n    if (audit != null) audit.record(id);\n}"
      },
      {
        "text": "Without an Audit bean the field stays null, and the guard safely skips the call. If recording is required by the business, make it a required constructor argument instead. A different requirement, obtaining a fresh object later, can be met with ObjectProvider, a handle that asks Spring for a bean when needed."
      }
    ]
  },
  {
    "slug": "injection-styles",
    "title": "Constructor, setter and field injection",
    "idea": "All three injection styles can give Checkout a receipt sender. The difference becomes obvious when a teammate creates an instance in a plain Java test. At what moment can they safely call place?",
    "flow": [
      "Supply required constructor inputs",
      "Spring populates fields and setters",
      "Initialization can use the populated object"
    ],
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
    },
    "summary": "Constructor injection makes missing requirements visible early. Setter injection suits a deliberate default. Field injection depends on a later container step.",
    "blocks": [
      {
        "text": "Suppose I give you a class and ask you to use it in a test with no Spring running. Can you tell from its constructor what it needs? Keep that test in mind while comparing these three designs."
      },
      {
        "heading": "Constructor injection for a required sender"
      },
      {
        "code": "@Service\nclass Checkout {\n    private final Receipts receipts;\n\n    Checkout(Receipts receipts) {\n        this.receipts = Objects.requireNonNull(receipts);\n    }\n}"
      },
      {
        "text": "Here @Service marks a business class for discovery by Spring. With one constructor, Spring can use it without @Autowired. A Java caller has to supply an argument, and requireNonNull rejects a null value immediately. This makes a missing sender easy to diagnose."
      },
      {
        "heading": "Setter injection for a later choice"
      },
      {
        "code": "class Settings {\n    private int retries = 2;\n\n    @Autowired(required = false)\n    void setPolicy(RetryPolicy policy) {\n        retries = policy.attempts();\n    }\n}"
      },
      {
        "text": "Assume Settings is a registered bean. It has a usable default before Spring calls the setter. If no RetryPolicy bean exists, two retries remain. A setter can be appropriate when that default is deliberate and valid."
      },
      {
        "heading": "Field injection and a surprising null"
      },
      {
        "code": "@Service\nclass FieldCheckout {\n    @Autowired Receipts receipts;\n}\n\n// Inside a test\nFieldCheckout shop = new FieldCheckout();\nSystem.out.println(shop.receipts); // null"
      },
      {
        "text": "@Autowired asks Spring to find and supply a matching object. Plain new does not run the container’s injection steps. Even when Spring creates the object, a field marked for injection is populated after the constructor has run. Reading that field in the constructor is too early."
      },
      {
        "diagram": true
      },
      {
        "heading": "Choose the style by asking what must be true"
      },
      {
        "text": "If an order is invalid without a sender, require one in the constructor. If a setting has a safe default, an optional setter can express that. A field hides the requirement from a caller reading the constructor, so tests often need extra setup to populate it."
      },
      {
        "ask": "You forgot to provide a sender. Which version catches that mistake when you write new Checkout() in a plain Java test?",
        "hint": "Look for the constructor Java must call. Does it have a parameter?",
        "explain": "The constructor-injected version requires an argument, so a no-argument call fails to compile. A class with only an injectable field can still be constructed directly and fail later when the missing field is used."
      }
    ]
  },
  {
    "slug": "container",
    "title": "BeanFactory and ApplicationContext",
    "idea": "When you ask Spring for Checkout, who answers? You may have seen both BeanFactory and ApplicationContext in interview questions. To understand the difference, picture one running container and two ways of talking to it.",
    "flow": [
      "Create one application context",
      "Both variable names refer to it",
      "The two lookups return one shared Checkout"
    ],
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
    },
    "summary": "BeanFactory describes the basic bean operations. ApplicationContext includes those operations and adds services for a running application. The declared interface alone cannot tell you when every bean is created.",
    "blocks": [
      {
        "text": "Think back to assigning a RazorpayService to a PaymentService variable. You changed which operations the variable exposed without changing the object. Exactly the same Java rule explains why two container interfaces can refer to one object."
      },
      {
        "heading": "Start with the smallest question"
      },
      {
        "text": "Suppose the application needs a Checkout. BeanFactory is a Java interface that describes basic container operations. You can ask for a bean by type or name and check whether a name is known. The container uses its registered instructions to return a suitable instance."
      },
      {
        "text": "ApplicationContext is a larger interface that includes those capabilities. It adds features applications often need, such as publishing events to interested listeners, loading files and resolving messages for different languages. A typical context also detects special components that customize how other beans are created."
      },
      {
        "heading": "One container, two views"
      },
      {
        "text": "Use OrdersConfig from the IoC lesson. It registers one checkout and one sender. Read the assignment to factory carefully."
      },
      {
        "code": "try (AnnotationConfigApplicationContext context =\n         new AnnotationConfigApplicationContext(OrdersConfig.class)) {\n    BeanFactory factory = context;\n    Checkout first = factory.getBean(Checkout.class);\n    Checkout second = context.getBean(Checkout.class);\n    System.out.println(first == second);\n}"
      },
      {
        "diagram": true
      },
      {
        "ask": "If you call factory.publishEvent(\"paid\") on the BeanFactory variable in this example, will it compile?",
        "hint": "Which type does the compiler see on the left of the dot?",
        "explain": "It fails at compile time because BeanFactory does not declare publishEvent. Calling context.publishEvent(\"paid\") works because the context type exposes event publishing. Both variables still point to the same object."
      },
      {
        "text": "The assignment creates no container. It gives the same object a second reference whose declared type exposes fewer methods. Java’s == checks whether both variables refer to the same object. Here it prints true because the checkout definition uses the default singleton scope, meaning one shared instance for that definition in this context."
      },
      {
        "heading": "When is that object created?"
      },
      {
        "text": "A typical context prepares its regular singleton beans during a startup phase called refresh. A bean marked lazy can wait until it is requested. But if an eager Checkout requires that sender immediately, Spring still has to obtain it to construct Checkout."
      },
      {
        "text": "Try changing the experiment to create two independent contexts from OrdersConfig. Each owns its own singleton checkout. Comparing those two checkout instances would give false."
      }
    ]
  },
  {
    "slug": "lifecycle",
    "title": "Spring bean lifecycle",
    "idea": "A shop reads shipping prices from a file. Reading the file on every order is wasteful. Reading it during construction can be too early if the file location is supplied later. How can the class say “load these prices once I’m ready”?",
    "flow": [
      "Created during construction",
      "Loaded before ordinary use",
      "Closing during orderly shutdown"
    ],
    "question": "Why did the shipping price stay at zero when a test created ShippingRates directly?",
    "answer": "Calling new ran the Java constructor, but the test never called load. Spring normally calls it after injection because it is marked @PostConstruct. In a unit test I can invoke the initialization explicitly or pass ready-to-use rates into the constructor. A Spring context test checks that the callback is wired correctly.",
    "quiz": {
      "prompt": "A field-injected dependency is null inside the constructor. What is the cleanest fix for a required dependency?",
      "options": [
        "Add a sleep",
        "Move the field to a static variable",
        "Require the dependency in the constructor"
      ],
      "correct": 2,
      "explanation": "A constructor parameter makes the dependency available at the point it is first needed."
    },
    "summary": "A constructor creates an object. Container initialization prepares it for use. Destruction callbacks give managed resources a chance to close.",
    "blocks": [
      {
        "text": "Imagine a customer getting free shipping because the program read a price too early. To find out how, write down when the rate field changes from Java’s default value of zero to the configured price."
      },
      {
        "heading": "What a lifecycle means"
      },
      {
        "text": "A bean’s lifecycle is the sequence from its creation through its use to cleanup. A callback is a method you write for Spring to invoke at a particular point. For an ordinary bean, Spring resolves the constructor arguments, constructs the object and supplies any annotated fields or setters. Then initialization callbacks can run."
      },
      {
        "heading": "Observe each stage"
      },
      {
        "text": "The following class prints a line at each important point. In a modern Boot application PostConstruct and PreDestroy come from jakarta.annotation. Assume the application discovers this component at startup."
      },
      {
        "code": "@Component\nclass ShippingRates {\n    private int standard;\n\n    ShippingRates() {\n        System.out.println(\"Created\");\n    }\n\n    @PostConstruct\n    void load() {\n        standard = 50;\n        System.out.println(\"Loaded\");\n    }\n\n    int price() { return standard; }\n\n    @PreDestroy\n    void close() {\n        System.out.println(\"Closing\");\n    }\n}"
      },
      {
        "diagram": true
      },
      {
        "ask": "What does new ShippingRates().price() return in a plain unit test? Why might the application show a different price?",
        "hint": "Look for the line assigning 50. Who calls the method containing it?",
        "explain": "The direct construction prints Created and price returns zero. A Spring-managed instance also runs load during initialization, so its price is 50. The annotation is an instruction to Spring. Java alone does not call load when it sees the annotation."
      },
      {
        "text": "Here 50 stands in for the result of a file read. Once Spring hands the initialized bean to checkout, price returns 50. Calling new ShippingRates yourself prints Created only. With no one invoking load, the primitive int field keeps its Java default of zero. Imagine the accidental free shipping that could cause."
      },
      {
        "heading": "What does the container do around these callbacks?"
      },
      {
        "text": "Spring can run helpers called bean post-processors before and after initialization. One can invoke an annotated method. Another can wrap the object in a proxy, an object that intercepts calls to add behavior. The reference a caller receives may therefore be a wrapper around the original instance."
      },
      {
        "heading": "What happens when something fails?"
      },
      {
        "text": "If a required rate file is unreadable, failing initialization can stop startup. For essential prices that may be safer than taking orders at zero. During a normal context close, a managed singleton can release files or connections it owns. A sudden process kill may leave no time for callbacks."
      }
    ]
  },
  {
    "slug": "scopes",
    "title": "Bean scopes and thread safety",
    "idea": "Two customers open the shop at the same time. Does Spring create a separate checkout for each customer? Usually both requests reach the same service object. That one detail explains a common production bug.",
    "flow": [
      "A writes A17 to the shared field",
      "B overwrites it with B42",
      "A builds a receipt for B42"
    ],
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
    },
    "summary": "Scope determines reuse. Thread safety depends on how the object handles state. Keep customer-specific values out of shared service fields.",
    "blocks": [
      {
        "text": "Picture two customer requests arriving one millisecond apart. Draw one box for the service object and give each request its own sheet of paper for local variables. As you read the code, decide where each order ID is stored."
      },
      {
        "heading": "What is a scope?"
      },
      {
        "text": "Scope is Spring’s rule for deciding whether to reuse an instance or create another one. The default is singleton. One bean definition supplies one shared instance in a container. Two different bean definitions of the same class can still produce two instances."
      },
      {
        "text": "Prototype asks Spring for a new instance on each lookup. In a web application, request scope keeps one instance for one HTTP request. Session scope can keep one for several requests from the same session. A session can still receive overlapping requests."
      },
      {
        "heading": "Read the unsafe method first"
      },
      {
        "code": "@Service\nclass ReceiptService {\n    // Unsafe when shared by concurrent requests\n    private String current;\n\n    String unsafe(String id) {\n        current = id;\n        return \"Receipt \" + current;\n    }\n\n    String safe(String id) {\n        return \"Receipt \" + id;\n    }\n}"
      },
      {
        "text": "Imagine request A enters unsafe with A17. It saves that ID into current. Before the next line runs, request B enters the same instance and writes B42. Request A resumes and reads current. The value now belongs to customer B."
      },
      {
        "diagram": true
      },
      {
        "ask": "Would making the shared current field volatile guarantee that A always gets A17?",
        "hint": "Assume every write becomes visible. What if B writes after A and just before A reads?",
        "explain": "A can still read B42. Visibility guarantees do not bind a shared value to one request. The method argument belongs to that invocation, so reading it directly removes the shared field from the operation."
      },
      {
        "text": "The safe method reads its own parameter. Each call has its own id, so B cannot overwrite A’s local reference. Marking current volatile would still permit the sequence above. Visibility of the latest write is exactly what hurts here."
      },
      {
        "heading": "A prototype surprise"
      },
      {
        "text": "Suppose a Cart bean is marked @Scope(\"prototype\") and a singleton Checkout receives a Cart in its constructor. Spring resolves that argument when it constructs Checkout. The constructor is called once, so the field still holds one cart. If each order needs a fresh cart, ask for one at the point of use."
      },
      {
        "code": "class Checkout {\n    private final ObjectProvider<Cart> carts;\n    Checkout(ObjectProvider<Cart> carts) { this.carts = carts; }\n\n    Cart beginOrder() { return carts.getObject(); }\n}"
      },
      {
        "text": "The provider asks the container each time. It is the prototype scope that makes each lookup return a new Cart. A singleton Cart would still be shared."
      }
    ]
  },
  {
    "slug": "stereotypes",
    "title": "Components, services, repositories and controllers",
    "idea": "An order reaches the shop as a web request. Someone needs to read the order ID, someone must decide what to do with it, and someone must store it. Spring offers different labels for these jobs. What changes when you choose one?",
    "flow": [
      "Controller receives A17",
      "Service checks and places the order",
      "Repository saves A17"
    ],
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
    },
    "summary": "Choose a stereotype by the job of the class. When asked what it does, distinguish discovery, architectural meaning and any extra framework behavior.",
    "blocks": [
      {
        "text": "Imagine the shop accepts orders both through its website and through a nightly file import. Only the website receives an HTTP request. Both paths must reject an invalid order. This gives you a practical way to decide where each line belongs."
      },
      {
        "heading": "Follow a single request"
      },
      {
        "text": "A controller handles the web-facing part. A service implements the business operation. A repository communicates with storage. These names describe responsibilities, so a developer can find the relevant code without opening every class."
      },
      {
        "diagram": true
      },
      {
        "ask": "Where would you reject a blank order ID if both the website and a batch job call place?",
        "hint": "Which object do both callers use before the database write?",
        "explain": "Put the shared business check in OrderService. The controller may also validate the incoming web request for faster feedback. If the only check lives in the controller, a batch caller can bypass it."
      },
      {
        "text": "@Component is the general label for a class that Spring can discover. @Service, @Repository and @Controller are specialized component labels called stereotypes. They allow scanning to register classes and can provide additional information to framework features."
      },
      {
        "heading": "Read the boundaries in the code"
      },
      {
        "text": "Assume a web project with an OrderStore interface declaring void save(String id). The OrderService from our order example needs a place method. Below are the three cooperating classes."
      },
      {
        "code": "@RestController\nclass OrderController {\n    private final OrderService orders;\n    OrderController(OrderService orders) { this.orders = orders; }\n\n    @PostMapping(\"/orders/{id}\")\n    void place(@PathVariable(\"id\") String id) {\n        orders.place(id);\n    }\n}\n\n@Service\nclass OrderService {\n    private final OrderStore store;\n    OrderService(OrderStore store) { this.store = store; }\n\n    void place(String id) {\n        if (id.isBlank()) throw new IllegalArgumentException();\n        store.save(id);\n    }\n}\n\n@Repository\nclass SqlOrders implements OrderStore {\n    public void save(String id) {\n        System.out.println(\"Saving \" + id);\n    }\n}"
      },
      {
        "text": "A POST request to /orders/A17 supplies A17 as the method argument. The service checks it before calling save. Printing stands in for the database insert. A batch job could call the same service and get the same validation without making a web request."
      },
      {
        "heading": "Which labels change behavior?"
      },
      {
        "text": "@RestController includes @Controller and response-body behavior, which lets handlers return data directly. @Repository can participate in converting database-specific exceptions into Spring data-access exceptions when translation is enabled. @Service describes business intent. Transactions still require their own configuration."
      }
    ]
  },
  {
    "slug": "bean-vs-component",
    "title": "Choosing @Bean or @Component",
    "idea": "The shop cancels unpaid orders after 15 minutes. Calling the system clock directly makes the exact expiry time change every time you run a test. Java already has a Clock class, but you cannot edit the JDK to put a Spring annotation on it. How do you supply that clock?",
    "flow": [
      "The factory chooses a UTC clock",
      "Spring passes it to ExpiryPolicy",
      "The policy adds 900 seconds"
    ],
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
    },
    "summary": "Use component scanning for a class Spring can construct directly. Use a factory method when you need explicit construction or an external library type. Both can produce managed beans.",
    "blocks": [
      {
        "text": "Imagine running the expiry test at exactly 10:00. You expect 10:15. By the time the assertion asks the clock for the current time again, a few milliseconds may have passed. Supplying a fixed clock removes that uncertainty."
      },
      {
        "heading": "Two ways an object becomes a bean"
      },
      {
        "text": "With @Component you mark a class that Spring can discover and construct. This is convenient when you own the class. With @Bean you write a method that returns the instance. You choose the constructor, factory method or settings and Spring manages the result."
      },
      {
        "text": "An expiry policy belongs to our application. A Clock comes from java.time. That makes this a natural place to use both approaches together."
      },
      {
        "heading": "Read from the dependency upward"
      },
      {
        "code": "@Configuration\nclass TimeConfig {\n    @Bean\n    Clock clock() {\n        return Clock.systemUTC();\n    }\n}\n\n@Component\nclass ExpiryPolicy {\n    private final Clock clock;\n    ExpiryPolicy(Clock clock) { this.clock = clock; }\n\n    Instant expiresAt() {\n        return clock.instant().plusSeconds(900);\n    }\n}"
      },
      {
        "diagram": true
      },
      {
        "ask": "If the fixed clock reads 10:00 UTC, what will two calls to expiresAt return a minute apart?",
        "hint": "Which clock does the code actually read, the computer clock or the object you supplied?",
        "explain": "Both return 10:15 UTC on the same date. The fixed clock always reports 10:00. Using a shared system clock in production still gives changing times because that implementation reads the current time on each call."
      },
      {
        "text": "The clock method returns the current time source. The constructor stores it. Each call to expiresAt asks for the current instant, then adds 900 seconds, which is 15 minutes. Registering the clock once does not freeze time. The clock object can keep reporting a new instant."
      },
      {
        "heading": "Make the test predictable"
      },
      {
        "code": "Clock fixed = Clock.fixed(Instant.EPOCH, ZoneOffset.UTC);\nExpiryPolicy policy = new ExpiryPolicy(fixed);\nSystem.out.println(policy.expiresAt());"
      },
      {
        "text": "Instant.EPOCH is midnight UTC on 1 January 1970. Clock.fixed always reports that moment. Adding 900 seconds prints 1970-01-01T00:15:00Z. This unit test does not start a Spring context because it can supply the dependency itself."
      },
      {
        "heading": "What if both registration techniques target the same class?"
      },
      {
        "text": "Imagine annotating ExpiryPolicy with @Component and also returning another ExpiryPolicy from a differently named @Bean method. A consumer asking for a single ExpiryPolicy now has two candidates. The next lesson explains how to decide which one should be used."
      }
    ]
  },
  {
    "slug": "candidate-selection",
    "title": "@Autowired, @Qualifier and @Primary",
    "idea": "Our shop now has two ways to send receipts. Both EmailReceipts and SmsReceipts implement Receipts. What should Spring pass to Checkout when the constructor asks for exactly one Receipts object?",
    "flow": [
      "Find both implementations",
      "Keep candidates marked sms",
      "Pass the SMS sender to Checkout"
    ],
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
    },
    "summary": "Primary declares a default. A qualifier states a particular requirement. A per-order decision needs application logic that can inspect the order.",
    "blocks": [
      {
        "text": "Go back to the checkout constructor and read its request literally. It asks for one object that implements Receipts. With one matching object the answer was obvious. The second sender forces us to state the choice that had previously been implicit."
      },
      {
        "heading": "Reproduce the ambiguity"
      },
      {
        "text": "Assume each implementation is registered once. The classes are named differently, but both satisfy the same interface. The following parameter gives Spring no business reason to prefer one. Assume neither bean is named sender."
      },
      {
        "code": "@Bean\nCheckout checkout(Receipts sender) {\n    return new Checkout(sender);\n}"
      },
      {
        "text": "With two equally eligible candidates, Spring reports NoUniqueBeanDefinitionException, often inside a larger startup exception. Read the message as “I found more than one object that fits.” This requires a different fix from a missing dependency, where Spring found none."
      },
      {
        "heading": "Decide whether the choice is general or specific"
      },
      {
        "text": "Suppose most orders should get email. Mark that sender @Primary to express the normal choice for a single dependency. A mobile checkout must specifically send SMS, so attach a qualifier, a label describing which candidate that parameter accepts."
      },
      {
        "code": "@Configuration\nclass Senders {\n    @Bean\n    @Primary\n    Receipts email() { return new EmailReceipts(); }\n\n    @Bean\n    @Qualifier(\"sms\")\n    Receipts text() { return new SmsReceipts(); }\n\n    @Bean\n    Checkout checkout(@Qualifier(\"sms\") Receipts sender) {\n        return new Checkout(sender);\n    }\n}"
      },
      {
        "diagram": true
      },
      {
        "ask": "The SMS bean is removed, but the parameter still asks for sms. Does the primary email sender take over?",
        "hint": "Apply the qualifier first. Which candidates remain?",
        "explain": "None remain. The required parameter cannot be satisfied. A default among eligible beans cannot override an explicit qualifier. Check the label and the registration of the intended SMS bean."
      },
      {
        "text": "The qualifier narrows the eligible set. Email is primary but does not match this parameter. Remove the parameter qualifier and the primary email sender becomes the choice. If a constructor is the only constructor, the same parameter annotation works there without writing @Autowired on the constructor."
      },
      {
        "heading": "What if each customer can choose?"
      },
      {
        "text": "Annotations select dependencies when the object is assembled. A choice that changes on every order belongs in the order logic. You could inject a collection of senders and let a service select the one matching the customer’s preference. Injecting all matching beans does not automatically send any message."
      }
    ]
  },
  {
    "slug": "cycles",
    "title": "Circular dependencies",
    "idea": "Imagine that creating Checkout requires Inventory, but creating Inventory requires Checkout. Both constructors look sensible in isolation. Starting with either class leads you back to the one you are still trying to build.",
    "flow": [
      "Begin building Checkout",
      "Pause to build Inventory",
      "Inventory requests the unfinished Checkout"
    ],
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
    },
    "summary": "A constructor cycle is a problem in the object graph. Separate the responsibility that is causing both sides to call back into each other.",
    "blocks": [
      {
        "text": "Take two empty boxes and label them Checkout and Inventory. Try filling either one first without borrowing a half-built object. The moment you need to open the other box again is the point where Spring gets stuck."
      },
      {
        "heading": "Draw the constructors before reading the error"
      },
      {
        "code": "@Service\nclass Checkout {\n    Checkout(Inventory stock) {}\n}\n\n@Service\nclass Inventory {\n    Inventory(Checkout checkout) {}\n}"
      },
      {
        "text": "Spring starts building Checkout. Before Java can enter that constructor, Spring must supply an Inventory object. Creating Inventory requires a completed Checkout. The first constructor has not run, so there is no object to pass back. This is a circular dependency."
      },
      {
        "diagram": true
      },
      {
        "text": "Switching the declaration order only changes which constructor gets stuck first. A startup error may name BeanCurrentlyInCreationException. Follow the list of dependencies until a class appears twice."
      },
      {
        "heading": "Find the responsibility that created the cycle"
      },
      {
        "text": "Suppose Inventory calls Checkout to collect payment once stock is reserved. That means Inventory is trying to coordinate the entire purchase. A cleaner design lets Inventory reserve stock and lets Payments charge. A third class decides the order of these operations. In this replacement design, Inventory has a reserve method and no longer requires Checkout. Payments supplies a charge method."
      },
      {
        "code": "@Service\nclass PlaceOrder {\n    private final Inventory stock;\n    private final Payments payments;\n\n    PlaceOrder(Inventory stock, Payments payments) {\n        this.stock = stock;\n        this.payments = payments;\n    }\n\n    void run(String id) {\n        stock.reserve(id);\n        payments.charge(id);\n    }\n}"
      },
      {
        "text": "Now the container can construct Inventory and Payments independently, then supply them to PlaceOrder. Calling run triggers the business sequence. Payment could still fail after reservation, so real checkout needs a policy for releasing stock. Fixing construction does not fix that separate business failure."
      },
      {
        "heading": "Why does a lazy reference sometimes seem to solve it?"
      },
      {
        "text": "A proxy is a stand-in object that can locate the real target when a method is called. @Lazy on an injection point can supply such a stand-in. If the constructor immediately calls through it, the real dependency may still be requested too early. Look for a design change before relying on deferred lookup."
      },
      {
        "ask": "Would registering Inventory before Checkout solve this constructor cycle?",
        "hint": "Start with Inventory and name the first argument its constructor requires.",
        "explain": "Inventory immediately asks for Checkout. Checkout still asks for Inventory. Reversing the starting point leaves both required arguments unresolved. Moving coordination to PlaceOrder changes the dependencies themselves."
      }
    ]
  },
  {
    "slug": "scanning",
    "title": "Component scanning",
    "idea": "You wrote @Component above EmailReceipts, the class compiles, and yet startup says that Checkout needs a Receipts bean. How can Spring miss a class that exists in your project?",
    "flow": [
      "Start in com.shop.orders",
      "Find Checkout in the child package",
      "Miss EmailReceipts in its sibling package"
    ],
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
    },
    "summary": "A missing bean is a registration problem. Trace the class from the runtime classpath through the scan boundary and any conditions before changing the constructor.",
    "blocks": [
      {
        "text": "Suppose the compiler can see EmailReceipts and lets you construct it manually. That proves the class exists at compile time. The next question is how Spring learns that this class should be created automatically when the application runs."
      },
      {
        "heading": "Being available and being registered are different"
      },
      {
        "text": "The classpath is the set of locations from which Java can load classes and resources. Component scanning is a search Spring performs within selected packages for classes marked as components. A class can be on the classpath without being in any of those packages."
      },
      {
        "text": "Consider this project. The first line is the package of the class with @SpringBootApplication. The other lines show the complete names of two application classes."
      },
      {
        "code": "com.shop.orders.OrdersApplication\ncom.shop.orders.checkout.Checkout\ncom.shop.mail.EmailReceipts"
      },
      {
        "text": "By default the application package is a starting point. com.shop.orders.checkout is underneath com.shop.orders. The mail package sits beside orders. Sharing the prefix com.shop does not put mail under orders."
      },
      {
        "diagram": true
      },
      {
        "ask": "If you move only EmailReceipts to com.shop.orders.mail, will the original scan find it?",
        "hint": "Compare the start of that package name with com.shop.orders.",
        "explain": "Yes, assuming the class is annotated, present at runtime and eligible for scanning. The new package is under the original root. Moving the main class to com.shop is another solution when several sibling packages belong to the application."
      },
      {
        "heading": "Make the search boundary deliberate"
      },
      {
        "text": "Move the main class into com.shop. The class can keep its existing main method. Both orders and mail now fall under the same starting package."
      },
      {
        "code": "package com.shop;\n\n@SpringBootApplication\npublic class OrdersApplication {\n    public static void main(String[] args) {\n        SpringApplication.run(OrdersApplication.class, args);\n    }\n}"
      },
      {
        "text": "If moving it is impractical, set scanBasePackageClasses on @SpringBootApplication with classes in each package you intend to scan. Be precise. An overly broad scan may pull in configuration that belongs to another application."
      },
      {
        "heading": "When changing packages is not enough"
      },
      {
        "text": "Check whether the implementation is in the running application, whether it is annotated or registered by a factory, and whether an environment rule disables it. For example, a bean restricted to a production profile will be absent when only a test profile is active. A profile is a named set of configuration choices."
      }
    ]
  },
  {
    "slug": "configuration-proxies",
    "title": "@Configuration and proxy methods",
    "idea": "Two developers create a mail sender and inject it into Checkout. One uses a direct call to a method named sender. The other declares a sender parameter. The code looks almost identical, but a small configuration change can make the first version create an extra client.",
    "flow": [
      "Container manages sender A",
      "Direct call constructs sender B",
      "Checkout uses B while another bean may use A"
    ],
    "question": "Does proxyBeanMethods=false disable transactional proxies?",
    "answer": "It controls interception of calls between configuration factory methods. Transaction advice uses separate infrastructure around eligible application beans. I treat these as different proxy responsibilities.",
    "quiz": {
      "prompt": "How can checkout reliably receive the managed singleton with method proxies disabled?",
      "options": [
        "Call new EmailReceipts() inside checkout",
        "Declare a EmailReceipts parameter on the Bean method",
        "Make the factory private"
      ],
      "correct": 1,
      "explanation": "The container resolves factory parameters using registered beans."
    },
    "summary": "A singleton guarantee applies to container lookups of that definition. A direct factory method call without interception can still execute new again.",
    "blocks": [
      {
        "text": "Imagine each sender creates a separate network connection. You ask Spring for the sender and checkout also gets a sender. If they are different objects, your service could open two connections when you intended to share one. Count the times the factory body executes."
      },
      {
        "heading": "Start with ordinary Java behavior"
      },
      {
        "text": "Every execution of return new EmailReceipts() creates a different object. Calling that method twice normally produces two different senders. This matters when the real sender opens a network connection or tracks delivery statistics."
      },
      {
        "heading": "Try the direct method call"
      },
      {
        "code": "@Configuration(proxyBeanMethods = false)\nclass ShopConfig {\n    @Bean\n    EmailReceipts sender() {\n        return new EmailReceipts();\n    }\n\n    @Bean\n    Checkout checkout() {\n        return new Checkout(sender());\n    }\n}"
      },
      {
        "text": "Imagine Spring has already created the managed sender. When Spring invokes checkout, the call to sender is an ordinary Java call because method interception was disabled. The method body runs again. The second object goes directly into Checkout."
      },
      {
        "diagram": true
      },
      {
        "ask": "With method interception disabled, does retrieving checkout from the context twice create two more senders?",
        "hint": "Distinguish calling the Java factory method yourself from looking up a singleton through Spring.",
        "explain": "The context normally returns its existing singleton Checkout both times. The extra sender was created when checkout was first built and called sender directly. Later lookups of the same Checkout do not rerun that factory."
      },
      {
        "heading": "What does a configuration proxy do?"
      },
      {
        "text": "With the default full @Configuration behavior, Spring creates an enhanced version of the configuration class. It can intercept a call from one factory method to another. Intercept means getting control before the ordinary method body runs. Spring can ask the container for the managed sender and respect its scope."
      },
      {
        "text": "In our singleton example, this allows a direct call to return the existing instance. Disabling method proxies leaves the registered bean’s singleton scope intact. It changes how the direct Java call behaves."
      },
      {
        "heading": "Use a parameter to make the dependency visible"
      },
      {
        "text": "Replace the checkout method above with this one."
      },
      {
        "code": "@Bean\nCheckout checkout(EmailReceipts sender) {\n    return new Checkout(sender);\n}"
      },
      {
        "text": "Spring now resolves the argument through the container in either configuration mode. There is no call from checkout to the sender factory, so the result no longer depends on interception. This is also easier to understand when reading the method signature."
      }
    ]
  },
  {
    "slug": "application-annotation",
    "title": "Inside @SpringBootApplication",
    "idea": "When you generate a Boot application, one annotation often appears above the main class. It is easy to memorize its three parts and still have no idea which part matters when a bean goes missing. Let’s account for three objects in the shop.",
    "flow": [
      "Explicit factory supplies Clock",
      "Scanning supplies the shop service",
      "Conditional library configuration may supply a pool"
    ],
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
    },
    "summary": "When you see @SpringBootApplication, ask which objects the application declares, which it discovers and which libraries supply conditionally.",
    "blocks": [
      {
        "text": "Pretend a teammate asks where a particular object came from. Start by looking for an explicit factory method. Then check the application’s component classes. Finally look at the conditional configurations supplied by libraries. Each source gives you a different place to investigate."
      },
      {
        "heading": "Look at what is visible in the main class"
      },
      {
        "code": "@SpringBootApplication\nclass OrdersApplication {\n    @Bean\n    Clock orderClock() {\n        return Clock.systemUTC();\n    }\n\n    public static void main(String[] args) {\n        SpringApplication.run(OrdersApplication.class, args);\n    }\n}"
      },
      {
        "text": "orderClock is explicitly declared in the class. EmailReceipts might live in another file marked @Component. A database connection pool might come from a library even if nobody on the team wrote a pool factory. Spring can learn about those three objects in different ways."
      },
      {
        "heading": "First responsibility — configuration"
      },
      {
        "text": "@SpringBootConfiguration identifies the primary Boot configuration class. It is a form of Spring configuration, so the class can declare @Bean methods. That explains where orderClock comes from. You can change the time source by editing its factory."
      },
      {
        "heading": "Second responsibility — finding application classes"
      },
      {
        "text": "@ComponentScan searches the application’s packages for eligible components. That explains how a nearby @Service or @Component appears. If EmailReceipts is missing, inspect its package and annotation before trying to change database settings."
      },
      {
        "heading": "Third responsibility — bringing in library defaults"
      },
      {
        "text": "@EnableAutoConfiguration allows Boot to consider configurations supplied by libraries. A default can depend on which classes are installed, which settings are present and which beans the application already provides. The next lesson follows one such decision."
      },
      {
        "diagram": true
      },
      {
        "ask": "You remove the orderClock method and nothing else provides Clock. Can the main annotation recreate that exact clock by itself?",
        "hint": "Which of the three registration paths originally supplied this object?",
        "explain": "The explicit method chose Clock.systemUTC(). Without another registration there is no managed Clock. A required Clock parameter now fails to resolve even though the main annotation is still present."
      },
      {
        "text": "These three sources of bean definitions can coexist. The diagram groups responsibilities. The main method starts the application by calling SpringApplication.run."
      },
      {
        "heading": "Test your explanation"
      },
      {
        "text": "Imagine the team removes the web starter. The main annotation stays in place. The application can still have a Clock and a checkout service even though the web infrastructure may disappear. Those objects came from different registration mechanisms."
      }
    ]
  },
  {
    "slug": "auto-configuration",
    "title": "How auto-configuration works",
    "idea": "Suppose five teams use the same receipt library. Four want the library’s email sender. The fifth already has a company-specific sender. How can one library help all five teams without forcing them to edit its source?",
    "flow": [
      "Boot discovers the candidate",
      "Spring checks registered Receipts definitions",
      "If none matches, it adds defaultSender"
    ],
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
    },
    "summary": "Auto-configuration is discoverable configuration with rules. Explain the candidate, the condition and the resulting bean in that order.",
    "blocks": [
      {
        "text": "Suppose one team has already built its own sender. If a library supplies another one unconditionally, checkout may have two equally valid choices. The useful question for the library is whether it should register its sender at all."
      },
      {
        "heading": "Start with a default that causes trouble"
      },
      {
        "text": "Imagine the library always registers EmailReceipts. That works for the first four teams. The fifth application now has two senders for a job that asks for one. A better library makes a promise. If the application already supplies a Receipts bean, it keeps control. Otherwise the library supplies a usable default."
      },
      {
        "heading": "Write the decision in code"
      },
      {
        "code": "@AutoConfiguration\npublic class ReceiptDefaults {\n    @Bean\n    @ConditionalOnMissingBean(Receipts.class)\n    Receipts defaultSender() {\n        return new EmailReceipts();\n    }\n}"
      },
      {
        "text": "Assume the library has made this configuration discoverable. We will package it in the final lesson. @AutoConfiguration marks a configuration intended for Boot to consider automatically. @ConditionalOnMissingBean tells Spring to register the method’s bean only if the requested type is missing."
      },
      {
        "diagram": true
      },
      {
        "heading": "Follow two applications through startup"
      },
      {
        "text": "Application A has Checkout but no sender definition. The missing-bean test succeeds. Spring registers defaultSender and can use its result for Checkout. Application B supplies its own @Bean returning Receipts. The same test fails, so the library skips its default. This is what developers mean when they say a default backs off."
      },
      {
        "text": "Notice what never happened in application B. Spring did not create an email client and then replace it. It decided whether to register the default in the first place. Conditions inspect definitions processed so far, which is why the order in which configurations are considered matters."
      },
      {
        "heading": "How would you see that decision?"
      },
      {
        "text": "Start a packaged Boot application with the debug flag. Replace orders.jar with the name of the built application."
      },
      {
        "code": "java -jar orders.jar --debug"
      },
      {
        "text": "Look for the conditions evaluation report. Positive matches tell you which checks passed. Negative matches explain which requirements were absent or already satisfied. Search for ReceiptDefaults before guessing about the implementation."
      },
      {
        "ask": "The application defines a Receipts bean named companyMail. The library factory is named defaultSender. Will both be registered?",
        "hint": "Read the condition carefully. Does it name a method or a Java type?",
        "explain": "The library checks the Receipts type. The existing companyMail bean already supplies that type, so the default is skipped even though the names differ."
      }
    ]
  },
  {
    "slug": "conditions",
    "title": "Conditional annotations",
    "idea": "The shop now wants a stronger rule. Some installations have no email library. Some have it installed but must keep email disabled. Others provide their own sender. These are three different facts, so we should test them separately.",
    "flow": [
      "Check for the MailClient class",
      "Read shop.mail.enabled",
      "Look for an existing Receipts definition"
    ],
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
    },
    "summary": "Check class availability, configuration values and managed instances separately. Each answers a different question about whether a feature can run.",
    "blocks": [
      {
        "text": "Read a condition as a yes-or-no question. When a feature fails to start, record each answer separately. This prevents the common mistake of assuming that installing a client library also created a configured client object."
      },
      {
        "heading": "Distinguish a class from an object"
      },
      {
        "text": "A MailClient class on the classpath means Java can load its definition. A MailClient bean means Spring knows how to supply a managed instance. Think of installing a library and configuring a connected client as separate tasks. Installing the library alone cannot supply account settings."
      },
      {
        "heading": "Read the rules from top to bottom"
      },
      {
        "text": "Assume MailClient has a send(String id) method. The excerpt contributes an adapter, a Receipts implementation that delegates delivery to the client. The method body uses an explicit implementation so you can see which object receives the call."
      },
      {
        "code": "@AutoConfiguration\n@ConditionalOnClass(MailClient.class)\n@ConditionalOnProperty(prefix = \"shop.mail\",\n    name = \"enabled\", havingValue = \"true\",\n    matchIfMissing = false)\npublic class MailDefaults {\n    @Bean\n    @ConditionalOnMissingBean(Receipts.class)\n    Receipts sender(MailClient client) {\n        return new MailReceipts(client);\n    }\n}\n\nclass MailReceipts implements Receipts {\n    private final MailClient client;\n    MailReceipts(MailClient client) { this.client = client; }\n    public void send(String id) { client.send(id); }\n}"
      },
      {
        "diagram": true
      },
      {
        "heading": "Predict four outcomes"
      },
      {
        "text": "If the library is absent, Boot skips the configuration. If the library is present but the property is missing, matchIfMissing=false keeps it disabled. If the property is true but another sender exists, that sender wins. If the property is true and no sender exists, Spring needs an actual MailClient bean to invoke the factory."
      },
      {
        "text": "That fourth case catches a common mistake. All the written conditions can pass and the factory can still fail because its argument is missing. If the feature should quietly skip that situation, add @ConditionalOnBean(MailClient.class) and ensure the client configuration is processed first. If mail is mandatory, a clear startup failure may be better."
      },
      {
        "heading": "Why keep optional library code isolated?"
      },
      {
        "text": "Java sometimes needs to resolve a type when it examines a method signature. Keeping library-specific signatures inside a separate configuration protected by a class-level check helps avoid loading them when the library is unavailable."
      },
      {
        "ask": "The mail library exists and the property is true. There is no custom sender and no MailClient bean. Which line still needs something?",
        "hint": "Look at the argument required by the sender factory after all the conditions pass.",
        "explain": "The factory still asks Spring for a MailClient instance. Class availability cannot supply that object. Register a configured client, or require a client bean as a condition if the feature is meant to be optional."
      }
    ]
  },
  {
    "slug": "starters",
    "title": "Starters and dependency management",
    "idea": "A teammate adds one entry to pom.xml. The next time the application starts, it tries to create a database connection pool and fails. Nobody wrote new database code. Why did the application change?",
    "flow": [
      "Maven resolves the starter and its libraries",
      "The runtime classpath now includes JDBC support",
      "Boot reevaluates the database configuration conditions"
    ],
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
    },
    "summary": "A starter changes which libraries are available. A BOM manages versions. Auto-configuration decides which beans to register at runtime.",
    "blocks": [
      {
        "text": "Think of two different moments. At build time Maven chooses what goes into the application. At startup Spring examines what is available. A change made during the first moment can affect the second even if no Java method changed."
      },
      {
        "heading": "First understand the build"
      },
      {
        "text": "Maven is a build tool. Its pom.xml lists libraries the application needs. A library can depend on more libraries. Maven follows those relationships and brings the additional libraries into the project. Those extra libraries are called transitive dependencies."
      },
      {
        "text": "A Spring Boot starter is a convenient dependency that groups libraries commonly used together. The JDBC starter is for Java database access. It normally brings Spring’s JDBC support and a connection pool implementation. A pool keeps database connections available so requests can reuse them."
      },
      {
        "heading": "Look at the one-line decision behind the change"
      },
      {
        "text": "In a Maven project already using Boot dependency management, place this dependency inside the dependencies section. The version can be supplied by the project’s dependency management."
      },
      {
        "code": "<dependency>\n    <groupId>org.springframework.boot</groupId>\n    <artifactId>spring-boot-starter-jdbc</artifactId>\n</dependency>"
      },
      {
        "diagram": true
      },
      {
        "ask": "Someone adds only a BOM to an otherwise empty project. Should a JDBC connection pool appear on the classpath?",
        "hint": "Compare declaring a version for a library with requesting the library itself.",
        "explain": "No. A BOM manages versions for dependencies the project selects. Declaring the JDBC starter brings in its dependencies. Once those libraries are present, Boot can consider the matching database configuration."
      },
      {
        "heading": "Why might startup fail?"
      },
      {
        "text": "The new libraries make database auto-configuration eligible. Boot can try to create a DataSource, the object used to obtain database connections. A real database still needs a suitable driver and settings such as a connection URL. If there is no supported embedded database and no usable external configuration, startup can fail."
      },
      {
        "text": "First inspect which libraries arrived. Run the following from the project directory with Maven installed. Look for the JDBC starter, the pool and the database driver."
      },
      {
        "code": "mvn dependency:tree"
      },
      {
        "heading": "Where did the versions come from?"
      },
      {
        "text": "A BOM, short for bill of materials, lists versions intended to work together. Importing a BOM gives Maven version choices for dependencies you select. Declaring a starter actually brings libraries into the dependency graph. Auto-configuration runs later, when the application starts."
      }
    ]
  },
  {
    "slug": "startup",
    "title": "Application startup and readiness",
    "idea": "A new version of the shop is deployed. The server accepts a connection, but the first order fails because shipping rules are still loading. How can a service be reachable before it is ready for customers?",
    "flow": [
      "The context finishes refresh",
      "The runner loads shipping rules",
      "Boot publishes ApplicationReadyEvent"
    ],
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
    },
    "summary": "Opening a port and completing business initialization are different milestones. Explain which milestone a check observes before relying on it.",
    "blocks": [
      {
        "text": "Imagine the shipping service takes five seconds to download prices. Draw one timeline for the main startup work and another for any background work. The question is whether the first timeline actually waits for the second."
      },
      {
        "heading": "Follow the application from main"
      },
      {
        "text": "SpringApplication.run prepares the environment, which holds settings from sources such as configuration files and command-line arguments. It chooses an appropriate application context and loads the instructions for the application’s beans."
      },
      {
        "text": "The context then goes through refresh. During this phase Spring processes configuration, prepares its infrastructure and creates ordinary eager singleton beans. A web application can also start its embedded server during this process. At this point some application-specific startup tasks can still remain."
      },
      {
        "heading": "Run a task once before readiness"
      },
      {
        "text": "An ApplicationRunner is a bean whose run method Boot invokes during startup after the context has refreshed. An event is a message the framework publishes when something happens. @EventListener marks a method that should react to a particular event."
      },
      {
        "code": "@Component\nclass Warmup implements ApplicationRunner {\n    public void run(ApplicationArguments args) {\n        System.out.println(\"Load shipping rules\");\n    }\n\n    @EventListener(ApplicationReadyEvent.class)\n    public void ready() {\n        System.out.println(\"Ready\");\n    }\n}"
      },
      {
        "diagram": true
      },
      {
        "ask": "A runner starts a background download and returns in 10 milliseconds. Can Ready print before the five-second download finishes?",
        "hint": "Boot can observe when the runner returns. What does the runner actually wait for?",
        "explain": "Yes. Returning after scheduling work tells Boot the runner finished. If correct prices are required for every order, complete or explicitly coordinate the load before declaring the service ready."
      },
      {
        "text": "In this example the first line printed by this class is Load shipping rules. The second is Ready. The print statement stands in for a real load. When loading is essential, the runner should finish it before returning or fail clearly if it cannot proceed."
      },
      {
        "heading": "How can the sequence still go wrong?"
      },
      {
        "text": "Suppose run starts a background thread and returns immediately. Boot sees a completed runner. The thread may still be downloading rules when the ready event is published. A customer can reach the service during that gap."
      },
      {
        "text": "A readiness probe is a check the deployment system uses to decide whether to send traffic. A simple port check only establishes that a connection is possible. Use a readiness signal that reflects required initialization, put a time limit on that work and keep optional tasks separate."
      },
      {
        "heading": "Choose the right place for work"
      },
      {
        "text": "Use a bean initialization callback for setup that belongs to that one object. Use a runner for startup work involving several prepared services. Use a ready-event listener when you need to react to the application reaching that later point."
      }
    ]
  },
  {
    "slug": "custom-auto-configuration",
    "title": "Build a custom auto-configuration",
    "idea": "You now own the receipt library used by several shops. You want another team to add your library, enable a property and receive a working sender. They should also be able to supply their own sender. This final exercise connects registration, conditions, injection and startup.",
    "flow": [
      "Boot reads the library’s candidate list",
      "The enabled property permits the configuration",
      "The absence of a custom sender permits the default"
    ],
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
    },
    "summary": "Prove the rules in isolated tests, then prove discovery by running a consumer with the packaged library. A test that explicitly supplies the configuration cannot catch a missing imports file.",
    "blocks": [
      {
        "text": "You are now the person building a library for another team. The team will not copy your configuration into its application. Work backwards from what the consumer must observe, then decide how to test each promise separately."
      },
      {
        "heading": "Define what the consumer can depend on"
      },
      {
        "text": "A library is a reusable collection of classes, usually packaged in a JAR file. The consumer is the application that includes that JAR. Give both sides a public interface so checkout can request delivery without knowing which implementation is installed."
      },
      {
        "code": "// Receipts.java\npackage com.acme.receipts;\n\npublic interface Receipts {\n    void send(String id);\n}"
      },
      {
        "heading": "Write the default and its two rules"
      },
      {
        "text": "In the same library, create ReceiptAutoConfiguration.java. This file uses imports from Spring Boot auto-configuration and Spring Framework. The console sender is deliberately simple so you can tell whether it was selected without connecting to an email service."
      },
      {
        "code": "package com.acme.receipts;\n\nimport org.springframework.boot.autoconfigure.AutoConfiguration;\nimport org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;\nimport org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;\nimport org.springframework.context.annotation.Bean;\n\n@AutoConfiguration\n@ConditionalOnProperty(prefix = \"shop.receipts\",\n    name = \"enabled\", havingValue = \"true\")\npublic class ReceiptAutoConfiguration {\n    @Bean\n    @ConditionalOnMissingBean(Receipts.class)\n    Receipts receiptSender() {\n        return new ConsoleReceipts();\n    }\n}\n\nclass ConsoleReceipts implements Receipts {\n    public void send(String id) {\n        System.out.println(\"Receipt \" + id);\n    }\n}"
      },
      {
        "text": "The property controls the whole feature. The missing-bean condition controls the default sender. If an application supplies a custom implementation, it can keep that implementation regardless of whether this default is enabled."
      },
      {
        "heading": "Make the configuration discoverable"
      },
      {
        "text": "Keep the library package separate from the shop’s normal component scan. Otherwise the example might seem to work because scanning found it. Boot looks for a special list of configuration candidates inside packaged libraries. The resource path and its single line are shown below."
      },
      {
        "diagram": true
      },
      {
        "ask": "The isolated tests pass, but a separate consumer with the feature enabled cannot find a sender. What would you inspect before changing the Java implementation?",
        "hint": "The tests explicitly pass the configuration class to the runner. How does a real application discover that class?",
        "explain": "Inspect the packaged JAR for the imports resource and check the full class name. The isolated test supplied the configuration directly, so it could succeed even if the resource was absent. Then check the consumer’s property and condition report."
      },
      {
        "heading": "What the shop team should observe"
      },
      {
        "text": "In the consumer’s application.properties set shop.receipts.enabled=true. Its Checkout constructor should accept the public com.acme.receipts.Receipts type. With the library on the classpath and no other sender, placing A17 prints Receipt A17. When the feature is disabled and no other sender exists, a required Checkout dependency would be missing. The tests below isolate the library so you can check absence without that unrelated failure."
      },
      {
        "heading": "Understand the test before reading it"
      },
      {
        "text": "ApplicationContextRunner starts a small test context with only the configuration you request. Each run is independent. Check three cases. With the property absent the library adds no sender. With it enabled there is exactly one. With a custom sender the single bean must be that exact object. Counting alone would miss an accidental replacement."
      }
    ]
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
