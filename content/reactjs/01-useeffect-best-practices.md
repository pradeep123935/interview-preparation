# React useEffect Best Practices, Reactive Values and Dependencies

Typing a review reconnects the stock feed. Switching products shows the wrong price. How do you fix both bugs without hiding a dependency warning?

Imagine a shop with a product page for a pair of headphones. It shows the current price, the number of units left and a review box. You switch to a keyboard, then go back to the headphones. The page needs to show the right price and stock at every step, even on a slow connection.

Start with the stock feed. If you change the product, React should reconnect. If you type a review, it should leave the connection alone. Both actions render the component again. What tells React which one matters to the feed?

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
Track elapsed time | Effect | Start a timer while the preview is open and stop it when the preview closes.
:::

The distinction between submitting a review and following stock matters. Reopening a page should reconnect the stock feed. It should never submit yesterday's review a second time. Start the submission in the form's `onSubmit` handler.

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

## 3. Which fields are reactive?

Imagine pausing the product page twice and writing down the values you see on each render. A **reactive value** is a value from React's render data flow that can differ between those snapshots. Common examples are props, state, values read from context, and variables or functions you define while rendering.

**Reactive** and **a dependency of this Effect** mean different things. The review text is reactive because it changes as you type. It belongs in the dependency list only if the Effect reads it. Let's work through a concrete example.

### Is a field like product.id reactive?

Suppose the parent passes a `product` object with two fields, `id` and `name`. The store has a default region in context. Shoppers can override it by choosing a delivery region. Our stock service identifies a feed by product ID and region.

```jsx
// Inside the component, product is a prop.
const productId = product.id
const defaultRegion = useContext(RegionContext)
const [selectedRegion, setSelectedRegion] = useState(null)
const [review, setReview] = useState("")

const region = selectedRegion ?? defaultRegion
const channel = productId + "/" + region

useEffect(() => {
  const subscription = stockService.open(channel)
  return () => subscription.close()
}, [channel])
```

Here `stockService` is an imported helper. The operator `??` uses the default region when the shopper hasn't chosen one. The Effect only needs the final channel string. Try predicting what happens after each change.

:::timeline Which changes reconnect the stock feed?
Open product 7 | 7/Delhi | There is no selection yet. The default is Delhi, so React opens that channel.
Type a review | 7/Delhi | The review state changes. The channel string stays equal, so the connection stays open.
Select Pune | 7/Pune | React closes the Delhi subscription and opens the Pune subscription.
Default changes to Goa | 7/Pune | The explicit Pune selection still wins. The component renders, but the Effect skips this change.
Open product 9 | 9/Pune | The product ID changes. React replaces the subscription.
:::

Notice the fourth step. A context update caused a render, yet the value read by the Effect stayed the same. **Rendering the component and restarting an Effect are separate decisions.**

### How can a const be reactive?

`const` stops you from reassigning a variable during one call to the component. React calls your component function again on the next render. That new call calculates a new `channel`. It can be different from the one the previous call calculated.

Here the Effect reads `channel`, so `[channel]` is sufficient. If you build the string inside the Effect instead, it now reads two values from the component. The dependencies change accordingly.

```jsx
useEffect(() => {
  const channel = productId + "/" + region
  const subscription = stockService.open(channel)
  return () => subscription.close()
}, [productId, region])
```

The two versions follow the same stock feed. In the second version, `channel` and `subscription` are local to one setup. The cleanup remembers that specific subscription, so neither local variable goes in the array.

What if the product name changes but the ID stays the same? If the parent passes a new object, `[product]` would reconnect even though the service only needs the ID. Reading `product.id` into `productId` lets the Effect depend on the exact field it needs. If the Effect also reads `product.name`, that field must be accounted for too.

React does not watch fields for mutations. Changing `product.id` in place cannot by itself schedule a render. Update the source state immutably so React can render with the new value and compare dependencies.

### How to build a dependency array

Read the setup, cleanup and any callbacks created inside the Effect. Identify the values they read from the component. Include those reactive values, even ones used only during cleanup. If a callback arrives as a prop, its parent can replace it.

```jsx
function StockListener({ productId, onStockChange }) {
  useEffect(() => {
    const feed = stockService.open(productId)
    feed.addListener(onStockChange)

    return () => {
      feed.removeListener(onStockChange)
      feed.close()
    }
  }, [productId, onStockChange])

  return null
}
```

If the parent supplies a different callback, the old feed still holds the old listener. Cleanup needs that exact function reference to remove it. React runs the previous cleanup before setting up the new listener. Omitting `onStockChange` could leave the feed calling an outdated function.

- `useEffect(sync)` runs after every commit of this component.
- `useEffect(sync, [])` sets up on mount. Use this when the code reads no changing reactive values. Remounting sets it up again.
- `useEffect(sync, [productId, region])` sets up on mount and resynchronizes when either value changes.

Keep the list inline with a fixed number of entries. React checks each position using `Object.is`. Two strings with the same contents compare equal. Two separately created objects compare different, even when their fields match.

### Which values can stay out?

Here is another version using a helper that accepts an options object and a callback. Assume the shopper uses the default region.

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
- **Leave out setStock.** React guarantees a stable setter from `useState`. The same applies to the dispatch function returned by `useReducer`. The `stock` state itself is reactive, but calling `setStock` does not read `stock`. Including these stable values is harmless.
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

### When should you use a third-party tool?

- **Use an Effect** when a small browser-only preview should fetch one product whenever its ID changes. This works well if only that preview needs the result and you can handle loading, errors and cleanup locally.
- **Consider a third-party data-fetching library** when several screens request the same products and you need shared caching, duplicate request prevention, retries or background updates. A basic HTTP client can send requests but may leave those responsibilities to you.
- **Use the framework's data loader** when the page needs data for its initial display and your framework supports it. Effects run only in the browser, so waiting for one can delay the first useful screen.
- **Use the event handler** when the user deliberately clicks Save or Place order. Reopening a page should never repeat a purchase.

## 6. Fetch safely when an Effect is justified

Let's build that small product preview. Opening it starts a request, switching products replaces the request and closing it cancels the remaining work. Assume each product has a valid ID and the API returns JSON such as `{ "price": 2000 }`.

Define this helper outside the component. It receives everything it needs through arguments. Check `response.ok` because an HTTP error such as a 404 can still produce a response.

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

Now look for the reactive values used by the Effect. Before reading the last line of the Hook, try to predict its dependency array.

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

**Why only `[productId]`?** The ID comes from props. The helper is outside the component. The state setter is stable. The controller, flag and loading function belong to a single setup. The Effect writes a result but never reads `result`. Adding it as a dependency would start a new request after each successful update.

## 7. Clean up a pending search timer

Suppose a shopper types the word "iphone" quickly. The input should respond on every keystroke, but the search can wait for a short pause. This is called debouncing. A timer is an external resource, so it gives us another good reason to use an Effect.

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

When the shopper types `i`, React starts a timer. If `p` arrives 100 milliseconds later, cleanup clears the first timer before a new one starts. After 300 milliseconds of silence, the surviving timer updates `term`. Use that value to drive the search. Clearing a timer prevents a request from starting. If a request has already started, handle it separately with the cancellation pattern above.

The number `300` is fixed here. If you change the Hook to accept a `delayMs` argument and use it in `setTimeout`, the array becomes `[text, delayMs]`.

## 8. Test your understanding

**A shopper changes the theme and the product API runs again. Where do you look first?**

Inspect the Network panel to see which request fired. Check whether the component remounted, whether the Effect combines unrelated work, and whether an object or function dependency changed identity. A render alone does not prove a network request occurred.

**If the review text is reactive, why can we leave it out of the stock Effect?**

The stock Effect reads the channel. Typing changes the review without changing that channel. A separate Effect that saves a draft after a pause would read `review` and would need it as a dependency. The same field can belong in one Effect and be irrelevant to another.

**How would you verify the fix?**

Open the Network panel, type a review and confirm the stock feed stays connected. Switch products on a throttled connection and check that the previous price never appears under the new title. Close the preview while the request is pending and confirm that cleanup cancels it.

> For an interview, start by naming the work. Calculate derived values during rendering, perform deliberate actions in handlers, synchronize external resources in Effects, and give shared server data a clear owner.

## Further reading

- [React guidance on useEffect](https://react.dev/reference/react/useEffect)
- [Removing Effect Dependencies](https://react.dev/learn/removing-effect-dependencies)
- [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [Lifecycle of Reactive Effects](https://react.dev/learn/lifecycle-of-reactive-effects)
