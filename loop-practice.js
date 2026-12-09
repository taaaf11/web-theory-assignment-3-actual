"use strict";

const samplePlan = [
    { id: "PR-01", name: "Python Programming", price: 15000, quantity: 2 },
    { id: "WD-01", name: "Web Design Basics", price: 12000, quantity: 1 },
    { id: "PR-03", name: "Git and GitHub", price: 6000, quantity: 3 },
];

const emptyPlan = [];

/**
 * Sums the seats and the money in a plan with a do...while loop.
 *
 * Guard: a do...while body always runs at least once. With an empty array the
 * first pass would read plan[0], which is undefined, and plan[0].quantity
 * would throw a TypeError. So an empty plan is checked before the loop starts.
 *
 * @param {Array<object>} plan
 * @returns {{seats: number, value: number, passes: number}}
 */
function summarisePlanWithDoWhile(plan) {
    let index = 0;
    let seats = 0;
    let value = 0;

    if (plan.length === 0) {
        console.log("Guard: the plan is empty, so the loop is skipped.");
        return { seats: 0, value: 0, passes: 0 };
    }

    do {
        const item = plan[index];
        seats = seats + item.quantity;
        value = value + item.price * item.quantity;
        console.log(
            "  pass " +
                (index + 1) +
                ": " +
                item.name +
                " x " +
                item.quantity +
                " = PKR " +
                (item.price * item.quantity),
        );
        index = index + 1;
    } while (index < plan.length);

    return { seats: seats, value: value, passes: index };
}

console.log("Test 1 - a plan with three courses:");
const filled = summarisePlanWithDoWhile(samplePlan);
console.log(
    "  passes: " + filled.passes + ", seats: " + filled.seats + ", value: PKR " + filled.value,
);

console.log("Test 2 - an empty plan:");
const empty = summarisePlanWithDoWhile(emptyPlan);
console.log("  passes: " + empty.passes + ", seats: " + empty.seats);

console.log(
    "Why the guard matters: without the length check the empty test would run " +
        "the body once, read undefined.quantity and crash.",
);
