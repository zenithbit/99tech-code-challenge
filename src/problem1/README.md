# Problem 1 — Summation to N

## Task

Implement a function that returns the sum of all integers from 1 to `n` (inclusive).

```
sum_to_n(5) === 1 + 2 + 3 + 4 + 5 === 15
```

**Constraint:** The input `n` will always produce a result less than `Number.MAX_SAFE_INTEGER`.

---

## Implementations

Three distinct approaches are provided in [index.js](./index.js).

### A — Gauss Closed-Form Formula

```js
var sum_to_n_a = function(n) {
    return (n * (n + 1)) / 2;
};
```

Uses the mathematical identity discovered by Gauss: pairing numbers from each end of the sequence `(1+n, 2+(n-1), ...)` gives `n/2` pairs each summing to `(n+1)`.

| Complexity | Value |
|---|---|
| Time | O(1) |
| Space | O(1) |

**Pros:** Fastest possible — no loops or recursion.  
**Cons:** Less immediately obvious to readers unfamiliar with the formula.

---

### B — Iterative Loop

```js
var sum_to_n_b = function(n) {
    let sum = 0;
    for (let i = 1; i <= n; i++) {
        sum += i;
    }
    return sum;
};
```

Accumulates the total by stepping through every integer from 1 to `n`.

| Complexity | Value |
|---|---|
| Time | O(n) |
| Space | O(1) |

**Pros:** Highly readable; safe for large `n` (no stack overflow risk).  
**Cons:** Linear time — slower than the formula for large inputs.

---

### C — Recursion

```js
var sum_to_n_c = function(n) {
    if (n <= 1) return n;
    return n + sum_to_n_c(n - 1);
};
```

Expresses the problem as `sum(n) = n + sum(n-1)`, reducing toward the base case `n <= 1`.

| Complexity | Value |
|---|---|
| Time | O(n) |
| Space | O(n) — call stack |

**Pros:** Clean declarative expression of the mathematical definition.  
**Cons:** Each call occupies a stack frame; very large `n` risks a stack overflow in JavaScript.

---

## Comparison

| | Formula (A) | Iterative (B) | Recursive (C) |
|---|:---:|:---:|:---:|
| Time | O(1) | O(n) | O(n) |
| Space | O(1) | O(1) | O(n) |
| Safe for large n | Yes | Yes | No |
| Readability | Medium | High | High |
