/**
 * Problem 1 — Summation to n
 * Task: return the sum of all integers from 1 to n (inclusive).
 * Example: sum_to_n(5) === 1 + 2 + 3 + 4 + 5 === 15
 */

/**
 * Approach A — Gauss closed-form formula
 *
 * The sum of the first n natural numbers equals n*(n+1)/2.
 * This is derived by pairing numbers from each end of the sequence:
 *   1 + n, 2 + (n-1), 3 + (n-2), ...  → each pair sums to (n+1),
 *   and there are n/2 such pairs.
 *
 * Time complexity : O(1) — single arithmetic expression, no iteration.
 * Space complexity: O(1) — no extra memory used.
 *
 * Best choice when raw performance matters.
 */
var sum_to_n_a = function(n) {
    return (n * (n + 1)) / 2;
};

/**
 * Approach B — Iterative loop
 *
 * Starts from 1 and accumulates the running total up to n.
 * Straightforward and easy to follow; no risk of stack overflow
 * for large n (unlike the recursive approach).
 *
 * Time complexity : O(n) — one pass through all values 1…n.
 * Space complexity: O(1) — only two variables regardless of input size.
 *
 * Best choice when readability and safety for large n are priorities.
 */
var sum_to_n_b = function(n) {
    let sum = 0;
    for (let i = 1; i <= n; i++) {
        sum += i;
    }
    return sum;
};

/**
 * Approach C — Recursion
 *
 * Breaks the problem into: sum(n) = n + sum(n-1), bottoming out at n <= 1.
 * Each call waits on the next, so the call stack grows proportionally to n.
 * For very large n this can cause a stack overflow in JavaScript.
 *
 * Time complexity : O(n) — n recursive calls before reaching the base case.
 * Space complexity: O(n) — n stack frames are held in memory simultaneously.
 *
 * Best choice for demonstrating recursive thinking; avoid for large n.
 */
var sum_to_n_c = function(n) {
    if (n <= 1) return n; // base case: sum of 1 is 1, sum of 0 is 0
    return n + sum_to_n_c(n - 1);
};
