# React useEffect Best Practices and When to Use TanStack Query

Typing a review reconnects the stock feed. Switching products shows the wrong price. How do you fix both bugs without hiding a dependency warning?

Imagine a shop with a product page for a pair of headphones. It shows the current price, the number of units left and a review box. You switch to a keyboard, then go back to the headphones. The page needs to show the right price and stock at every step, even on a slow connection.

We'll use that page to answer three questions. Which work belongs in an Effect? How do you decide what goes in the dependency array? And when is it worth using a library for API data?

## 1. Start with what caused the work

Suppose the headphones cost ₹2,000. When a shopper changes the quantity from one to two, the total should immediately become ₹4,000. Here's a tempting way to implement that.

```jsx
const [total, setTotal] = useState(0)

useEffect(() => {
  setTotal(price * quantity)
}, [price, quantity])
```

The dependencies are accurate, yet the design does extra work. React first renders with the new quantity and the old total. After React applies those changes to the DOM, the Effect updates state and triggers another render. The browser might never paint the intermediate result, but React still had to calculate it.

You already have both inputs. Calculate the answer while rendering.

```jsx
const total = price * quantity
```

This also removes a possible bug. You can no longer update the quantity and forget to update the total. If a calculation becomes expensive, measure it before considering `useMemo`. Multiplying two numbers is cheap.

:::choices Choose the right place for the work
Compute a total | Render | The answer follows from data you already have.
Submit a review | Event handler | The user deliberately clicked Submit.
Follow live stock | Effect | An external connection must follow the visible product.
Read a price | Loader or query | The server owns the data and it can go stale.
:::

The distinction between submitting a review and following stock matters. Reopening a page should reconnect the stock feed. It should never submit yesterday's review a second time. Start the submission in the form's `onSubmit` handler. If you use TanStack Query, that handler can call a mutation.

> Ask yourself what should happen if the user simply returns to this screen. If the work should happen only after a deliberate action, put it in the handler for that action.

## 2. See what an Effect actually does

A live stock feed keeps sending updates while a product is visible. The browser needs to connect, listen and eventually disconnect. React cannot infer how your shop's feed works, so you describe those steps in an Effect.

In the examples below, `connectStock` is a helper imported from the shop's API module. It opens a subscription and returns a function that closes that exact subscription. Your own backend or a WebSocket library would provide this helper. The examples use `useEffect` and `useState` imported from React.

```jsx
function StockBadge({ productId }) {
  const [reading, setReading] = useState(null)

  useEffect(() => {
    const unsubscribe = connectStock(productId, count => {
      setReading({ productId, count })
    })
    return unsubscribe
  }, [productId])

  if (reading?.productId !== productId) {
    return <span>Checking…</span>
  }
  return <span>{reading.count} left</span>
}
```

The badge stores the product ID with the stock count. This way, while the first keyboard update is on its way, we can show `Checking…` instead of showing the headphone count under the keyboard. The callback remembers the ID of the product it subscribed to.

Read `useEffect(setup, dependencies)` from left to right. The setup starts the work. If it returns a function, that function is the cleanup. The dependency list tells React which changes require a fresh setup. In this case, `return unsubscribe` hands React a function to call later. Writing `return unsubscribe()` would disconnect immediately.

React compares the dependencies during rendering and runs any required cleanup and setup after the commit.

:::timeline The lifetime of a stock subscription
Open headphones | Set up A | Subscribe to the headphones feed.
Type a review | Keep A | The ID is unchanged. No connection work runs.
Switch to keyboard | Clean up A, then set up B | The old cleanup still knows the headphones ID.
Leave the page | Clean up B | Close the remaining connection.
:::

The cleanup belongs to the setup that created it. React calls it before running a replacement setup and when the component is removed.

The same pattern applies to timers, browser events and other subscriptions. Pair `setInterval` with `clearInterval`, and `addEventListener` with `removeEventListener` using the same listener function. An Effect that simply sets a browser property may have nothing to undo.

### Why does it run twice in development?

With Strict Mode enabled at the root, React can run an extra setup, cleanup and setup cycle in development. If you end up with two active connections, the test exposed missing cleanup. A `useRef` flag that blocks the second setup can leave the component disconnected after the first cleanup. Fix the cleanup and check how many connections remain active.

## 3. Build the dependency array from the code

A dependency is a value the Effect reads that can change from one render to the next. Read both the setup and the cleanup. Include reactive values used in callbacks they create, too.

- `useEffect(sync)` runs after every commit of this component.
- `useEffect(sync, [])` sets up on mount. Use this when the code reads no changing reactive values. Remounting sets it up again.
- `useEffect(sync, [productId, region])` sets up on mount and resynchronizes when either value changes.

Keep the list inline with a fixed number of entries. React checks each position using `Object.is`. Two strings with the same contents compare equal. Two separately created objects compare different, even when their fields match.

### What belongs in the list?

Suppose shoppers in different regions see different stock levels. The product ID comes from props, the region comes from context, and typing a review changes local state.

```jsx
const region = useContext(RegionContext)
const [review, setReview] = useState("")
const [stock, setStock] = useState(null)

useEffect(() => {
  const options = { productId, region }
  return subscribeToStock(options, setStock)
}, [productId, region])
```

- **Include productId and region.** Both determine which feed you should hear from. A new region must replace the old connection even if the product stays the same.
- **Leave out review.** The Effect never reads it. Including it would reconnect on every keystroke.
- **Leave out setStock.** React guarantees a stable setter from `useState`. The same applies to the dispatch function returned by `useReducer`. Including these stable values is harmless.
- **Leave out options.** It is created inside the Effect from the dependencies already listed.
- **Leave out the imported helper.** An ordinary module-level function is outside the component's render scope. If a parent supplies that function as a prop, include it.

The rule also covers variables calculated during rendering. If the Effect reads a calculated `channelId`, include `channelId`. If it reads `product.id` alone, extracting `const productId = product.id` makes the narrower dependency easy to see.

### What about refs?

A ref created by `useRef` retains its identity. Assigning to `ref.current` does not schedule a render, so putting `ref.current` in the array cannot reliably detect changes. Use state for changes that should trigger synchronization. For a DOM node that can appear or disappear, a callback ref can observe attachment and detachment. A ref object supplied by a parent can itself be replaced, so include that object if the Effect uses it.

### The keystroke bug

Now move the options object into the component body. The review box and feed share this component. This one change brings back our original bug.

```jsx
const options = { productId, region }

useEffect(() => {
  return subscribeToStock(options, setStock)
}, [options])
```

Typing changes `review`. The component runs again and creates a fresh `options` object. React sees a different reference and reconnects. You can reproduce the comparison in the console.

```js
Object.is({ id: 7 }, { id: 7 }) // false
Object.is(7, 7)                 // true
```

Moving `options` inside the Effect, as in the previous example, fixes the problem. Functions declared during rendering can cause the same issue. Move a helper inside the Effect if only that Effect uses it. Move it outside the component if it needs no component values. Consider `useCallback` or `useMemo` when a function or object really must be shared and its identity matters.

> Keep the exhaustive-deps lint rule enabled. If adding a dependency causes too much work, first inspect why the Effect reads that value and why its identity changes.

## 4. Recognize stale closures and update loops

Imagine a timer showing how many seconds a shopper has spent waiting for a restock. It reaches one second and stays there.

```jsx
const [seconds, setSeconds] = useState(0)

useEffect(() => {
  const id = setInterval(() => {
    setSeconds(seconds + 1)
  }, 1000)
  return () => clearInterval(id)
}, []) // Bug: the callback captured the initial seconds
```

Each render has its own snapshot of state. The interval keeps the callback from the first render, where `seconds` was zero. Each tick asks React to set the value to `0 + 1` again. This is a **stale closure**.

Adding `seconds` to the array would recreate the timer every second. Here the timer only needs to tell React how to update the previous value.

```jsx
useEffect(() => {
  const id = setInterval(() => {
    setSeconds(previous => previous + 1)
  }, 1000)
  return () => clearInterval(id)
}, [])
```

The empty array is now accurate. The callback reads the previous value from React's updater argument. If the interval duration came from a `delayMs` prop, that prop would still belong in the array.

An **infinite update loop** has a different cause. An Effect such as `useEffect(() => { setCount(count + 1) }, [count])` changes its own dependency on every run. Each update starts the next one. Decide what should actually increment the counter. A click belongs in an event handler, and a timer belongs in a managed interval.

### Keep independent work separate

If one Effect subscribes to stock and also saves the current theme, its dependencies might be `[productId, theme]`. Changing the theme then reconnects the stock feed. Split the operations so each can follow its own inputs.

```jsx
useEffect(() => {
  return connectStock(productId, setStock)
}, [productId])

useEffect(() => {
  localStorage.setItem("theme", theme)
}, [theme])
```

The useful test is whether one operation should restart when the other changes. Two separate Effects are appropriate here.

## 5. Should API calls go in useEffect?

A product price is **server state**. The server owns the current value, and your browser has a copy that may become outdated. Compare that with a draft review. The browser owns the unsaved text, and no other shopper can change it.

Fetching a price looks simple until you open headphones, quickly switch to a keyboard and receive the headphones response last.

:::timeline Two requests finish in the wrong order
0 ms | Ask for A | The headphones request starts on a slow connection.
80 ms | Ask for B | The shopper has switched to the keyboard.
180 ms | B returns ₹3,500 | The keyboard price is correct.
600 ms | A returns ₹2,000 | An unguarded setter overwrites the keyboard price.
:::

Both responses are valid. Only one belongs to the page the user is viewing. This is a **race condition**. The timings are illustrative.

### Choose who should load the data

- **Initial page data.** If your framework provides server-side data loading or a route loader, start there. For example, a Next.js App Router Server Component can fetch a product before sending the page. Effects run only in the browser. Waiting for a parent Effect to finish before a child even starts its request can create a slow chain of requests.
- **Repeated client-side reads.** For a dashboard, product search or data shared across screens, I recommend TanStack Query, formerly React Query, when you need caching, request sharing, retries or background refreshes. These are common reasons to avoid writing a separate fetching Effect in every component.
- **A small isolated browser request.** A manual Effect can be reasonable when the request follows a visible component, the result needs no shared cache and your app has no suitable data layer. You take responsibility for errors, changing inputs and late responses.
- **A deliberate write.** Saving a review or placing an order belongs in a user action. Call your API from the handler or use a mutation. Mounting a component is a poor signal of purchase intent.

A framework loader and a client cache can work together. For example, load the initial page on the server and let a client query keep a frequently changing price fresh. Avoid fetching the same data twice by sharing the initial result through the framework's supported integration.

## 6. Load the price with TanStack Query

Here is a small client-side React example using TanStack Query v5. Assume the shop's endpoint returns JSON like `{ "price": 2000 }` and the price is in rupees. Install the package with `npm install @tanstack/react-query`.

For a browser-only application, create one client outside the rendering function and provide it to the component tree. Recreating the client during each render would discard the cache you want to reuse.

```jsx
import {
  QueryClient,
  QueryClientProvider,
  useQuery
} from "@tanstack/react-query"

const client = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={client}>
      <Price productId="headphones" />
    </QueryClientProvider>
  )
}
```

Keep the request in a plain function. This lets us reuse it in the manual example later. The `fetch` Promise can resolve for an HTTP error such as a 404, so check `response.ok` and throw when the request failed.

```js
async function getProduct(productId, signal) {
  const id = encodeURIComponent(productId)
  const response = await fetch("/api/products/" + id, {
    signal
  })

  if (!response.ok) {
    throw new Error("Product request failed")
  }

  return response.json()
}
```

Now describe which product this component wants. Assume the parent supplies a valid product ID.

```jsx
function Price({ productId }) {
  const query = useQuery({
    queryKey: ["product", productId],
    queryFn: ({ signal }) => getProduct(productId, signal),
    staleTime: 60_000
  })

  if (query.isPending) return <p>Loading price…</p>
  if (!query.data) {
    return (
      <button onClick={() => query.refetch()}>
        Price unavailable. Try again
      </button>
    )
  }

  return (
    <p>
      ₹{query.data.price}
      {query.isFetching && " · Updating…"}
      {query.isError && " · Last update failed"}
    </p>
  )
}
```

### What did we gain?

**Separate results.** The query key identifies a cache entry. Headphones and keyboards have different keys, so a late headphones response cannot replace the keyboard entry. If region or currency changes the returned price, include those inputs in the key and send them to the API. A constant key like `["product"]` would incorrectly treat all products as the same record.

**Shared work.** Components using the same query client and key can read the same cached result and share an in-flight request. You don't have to pass the response through every parent or copy it into another state variable.

**A freshness policy.** In this example, a successful response is fresh for 60 seconds unless invalidated. By default, TanStack Query treats cached data as stale immediately. Stale data can still be displayed while the library checks for updates.

:::timeline Reopening the same product with a 60-second staleTime
First visit | Fetch A | No cached price exists. Show a loading message.
After 20 seconds | Reuse A | A fresh cache entry can satisfy the new mount.
After 60 seconds | A becomes stale | Time passing alone does not start a request.
After 90 seconds | Revisit A | If still cached, show the price and refresh in the background under the default mount policy.
:::

Freshness and retention are separate. `staleTime` controls when the data is considered stale. `gcTime` controls how long an inactive query stays in the cache. A 60-second freshness window is an example, not a rule for pricing. A checkout system should always confirm the final price on the server.

**Cancellation.** TanStack Query supplies an `AbortSignal`. Passing it to `fetch` lets the network request respond to cancellation. Separate keys protect the displayed result even when a request completes. Cancellation can also save unnecessary work.

### When would I skip the library?

If your route loader already provides everything the screen needs, adding a second data layer may add complexity. A calculator, an unsaved form and a filtered list of already loaded items can all use ordinary React state or calculations. A WebSocket still needs an owner to open and close it, even if incoming messages update a query cache.

## 7. Fetch safely when an Effect is justified

Suppose you are building a small product preview inside an existing browser widget. There is no router or shared cache, and opening the preview should load the selected item. Here's what a manual implementation has to do. It uses the same `getProduct` helper and React's `useState` and `useEffect` Hooks.

```jsx
function Preview({ productId }) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function load() {
      try {
        const data = await getProduct(
          productId, controller.signal
        )
        if (active) setResult({ productId, data })
      } catch (error) {
        if (active) setResult({ productId, error })
      }
    }

    load()
    return () => {
      active = false
      controller.abort()
    }
  }, [productId])

  if (result?.productId !== productId) {
    return <p>Loading preview…</p>
  }
  if (result.error) return <p>Preview unavailable.</p>
  return <p>₹{result.data.price}</p>
}
```

Read the example in the order the shopper experiences it.

1. On the first visit there is no matching result, so the preview shows a loading message.
2. Each product ID starts a request with its own controller. The outer Effect stays synchronous so it can immediately return cleanup. An `async` Effect callback would return a Promise instead.
3. On a switch from A to B, the product ID check keeps A's price out of B's first render, even before the next Effect runs.
4. Cleanup marks the previous work inactive and asks the browser to abort it. The flag prevents a late completion or cancellation error from updating the old result.
5. The current request can show either the price or an error. If the widget closes, cleanup runs again for the remaining request.

This version has no shared cache, automatic retries or background refetch policy. If several screens start copying this logic, that is a good time to adopt a data layer.

### What if the user types a search term?

A cache can share identical requests, but `"ip"` and `"iphone"` are different keys. To wait for a pause in typing, debounce the term you send to the query. Keep the input itself bound to the immediate text so typing stays responsive.

```jsx
function useDebouncedTerm(text) {
  const [term, setTerm] = useState("")

  useEffect(() => {
    const id = setTimeout(() => setTerm(text.trim()), 300)
    return () => clearTimeout(id)
  }, [text])

  return term
}
```

Use the returned term in both the search query key and its request. With TanStack Query, `enabled: term.length >= 2` can skip very short searches. The timer is a good use of an Effect. The query manages the server response. Debouncing prevents some requests from starting, while cancellation deals with work already in progress.

## 8. Test your understanding

**A shopper changes the theme and the product API runs again. Where do you look first?**

Inspect the Network panel to see which request fired. Check whether the component remounted, whether the Effect combines unrelated work, and whether an object or function dependency changed identity. With a query library, also check freshness and refetch settings. A component render alone does not prove a network request occurred.

**Can you put an object in a query key if objects cause problems in an Effect?**

Yes. React compares Effect dependencies by identity for objects. TanStack Query hashes serializable query keys by their contents. An object such as `{ page, category }` inside a query key can represent filters even when it is recreated. Keep the array order consistent.

**How would you verify the fix?**

Open the Network panel, type a review and confirm the stock feed stays connected. Switch products on a throttled connection and check that the previous price never appears under the new title. Then return to a recently visited product and check whether the observed request matches your freshness policy.

> For an interview, start by naming the work. Calculate derived values during rendering, perform deliberate actions in handlers, synchronize external resources in Effects, and give shared server data a clear owner.

## Further reading

- [React guidance on useEffect](https://react.dev/reference/react/useEffect)
- [Removing Effect Dependencies](https://react.dev/learn/removing-effect-dependencies)
- [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [TanStack Query quick start](https://tanstack.com/query/latest/docs/framework/react/quick-start)
- [Query keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys)
- [Important defaults](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults)
- [Query cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation)
