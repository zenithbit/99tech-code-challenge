# Problem 3 — Messy React

Refactored file: [`WalletPage.tsx`](./WalletPage.tsx)

---

## Issues Found

### Critical Bugs

#### 1. `lhsPriority` is an undefined variable
```ts
// Before
const balancePriority = getPriority(balance.blockchain);
if (lhsPriority > -99) { ... }   // ← ReferenceError at runtime
```
`balancePriority` is assigned but `lhsPriority` (never declared) is checked. This crashes at runtime.

**Fix:** use `balancePriority` consistently.

---

#### 2. Filter logic is inverted
```ts
// Before — keeps zero and negative balances
if (balance.amount <= 0) {
  return true;
}
```
The intent is to display wallets that have a positive balance.

**Fix:**
```ts
balance.amount > 0
```

---

#### 3. `WalletBalance` interface is missing the `blockchain` field
```ts
// Before
interface WalletBalance {
  currency: string;
  amount: number;
  // blockchain used throughout but never declared → TypeScript error
}
```

**Fix:** add `blockchain: Blockchain` to the interface and replace the loose `any` in `getPriority` with a proper `Blockchain` union type.

---

#### 4. `formattedBalances` is computed but never used; `rows` reads from the wrong array
```ts
// Before
const formattedBalances = sortedBalances.map(...);  // dead code

const rows = sortedBalances.map((balance: FormattedWalletBalance, ...) => {
  // balance.formatted is always undefined — sortedBalances has no `formatted` field
  formattedAmount={balance.formatted}
```
`formattedBalances` is created but never referenced. Meanwhile `rows` iterates `sortedBalances` and tries to access `balance.formatted`, which doesn't exist there.

**Fix:** merge the formatting step directly into the `rows` map (one pass instead of two).

---

#### 5. Sort comparator returns `undefined` for equal priorities
```ts
// Before
if (leftPriority > rightPriority) { return -1; }
else if (rightPriority > leftPriority) { return 1; }
// equal case falls off the end → returns undefined, not 0
```
A comparator must always return a number. Returning `undefined` produces inconsistent sort order across JS engines.

**Fix:** use subtraction, which handles all three cases and is shorter:
```ts
return getPriority(rhs.blockchain) - getPriority(lhs.blockchain);
```

---

### Performance Issues

#### 6. `getPriority` is recreated on every render
Defined inside the component body, this pure function is re-instantiated on every render despite having no closure dependencies.

**Fix:** move it outside the component. The priority lookup table (`BLOCKCHAIN_PRIORITY`) moves with it.

---

#### 7. `prices` is a spurious dependency in `useMemo`
```ts
// Before
useMemo(() => {
  return balances.filter(...).sort(...); // prices never read here
}, [balances, prices]);  // ← prices triggers unnecessary recalculation
```

**Fix:** remove `prices` from the dependency array.

---

#### 8. `formattedBalances` and `rows` are both unmemoized
Both are recalculated on every render. After merging them into one step, wrap that single pass in `useMemo`.

---

### Anti-Patterns

#### 9. `blockchain: any` defeats TypeScript
```ts
const getPriority = (blockchain: any): number => { ... }
```
`any` disables type checking silently. The valid blockchain names are a closed set.

**Fix:** use a string union type `type Blockchain = 'Osmosis' | 'Ethereum' | ...` and a `Record<string, number>` lookup table instead of a `switch`.

---

#### 10. `key={index}` for a sorted/filtered list
```tsx
key={index}
```
When items are reordered or filtered, React uses the key to identify nodes. An index-based key causes React to reuse DOM nodes incorrectly, leading to stale state and broken animations.

**Fix:** use a stable, unique identifier — `key={balance.currency}`.

---

#### 11. `children` is destructured but never rendered
```ts
const { children, ...rest } = props;
// children extracted, then ignored
```

**Fix:** remove the `children` destructuring.

---

## Summary Table

| # | Category | Problem | Fix |
|---|----------|---------|-----|
| 1 | Bug | `lhsPriority` undefined variable | Use `balancePriority` |
| 2 | Bug | Filter keeps `amount <= 0` | Change to `amount > 0` |
| 3 | Bug | `blockchain` missing from interface | Add field + `Blockchain` type |
| 4 | Bug | `formattedBalances` unused; `rows` uses wrong source | Merge into single map pass |
| 5 | Bug | Sort returns `undefined` on equal priority | Use subtraction comparator |
| 6 | Performance | `getPriority` recreated every render | Move outside component |
| 7 | Performance | `prices` in `useMemo` deps unnecessarily | Remove from deps |
| 8 | Performance | `rows` unmemoized | Wrap in `useMemo` |
| 9 | Anti-pattern | `blockchain: any` | Use `Blockchain` union + `Record` lookup |
| 10 | Anti-pattern | `key={index}` on reorderable list | Use `key={balance.currency}` |
| 11 | Anti-pattern | `children` destructured but unused | Remove destructuring |
