# Design note — Bright Future Training Academy, Assignment 3

Muhammad Altaaf · Roll no 443 · Section BSCS-5
Written before coding, then kept up to date. One page.

## 1. Sketch of the three pages

```
index.html (Home)                      planner.html (Planner)
┌──────────────────────────────┐      ┌───────────────────────────────────────────┐
│ header: academy name         │      │ header + nav                              │
│ nav: Home | Plan | Register  │      ├──────────────────────┬────────────────────┤
├──────────────────────────────┤      │ Catalogue            │ Your plan          │
│ Welcome + what the site does │      │ [search] [category]  │ course | qty | cost│
│ [Say hello]  → alert()       │      │ [Show all]           │ row  row  row      │
│                              │      │ ┌──────────────────┐ │ Quotation          │
│ Academy at a glance          │      │ │ course  fee  qty │ │ subtotal           │
│  9 | PKR 6,000 | PKR 16,000  │      │ │ ...              │ │ − discount (8 %)   │
│  120 seats | 3 categories    │      │ └──────────────────┘ │ + service 160      │
│                              │      │ "No course matches…" │ = total            │
│ JavaScript-required notice   │      │                      │ [budget] → verdict │
│ audio / video (details)      │      │                      │ [Clear plan]       │
└──────────────────────────────┘      └──────────────────────┴────────────────────┘

registration.html (Request form)
┌───────────────────────────────────────────────┐
│ fieldset: name | email | age | preferred date │
│ fieldset: course select | mode radio ×2       │
│           extras checkbox ×3                  │
│ fieldset: comments (max 200) + live counter   │
│ [Send request]  [Clear form]                  │
│ confirmation card (hidden until valid)        │
└───────────────────────────────────────────────┘
```

## 2. Record structure

`data.js` holds one array of nine objects (three categories, three each):

```js
{
  id: "PR-01",                 // unique, string
  name: "Python Programming",  // string
  category: "Programming",     // one of three
  price: 15000,                // number, PKR per seat
  capacity: 16,                // number, seats in the next batch
  description: "Variables, loops and functions…"
}
```

The plan is a second, smaller array so a bought course is not a full copy:

```js
{ id: "PR-01", name: "Python Programming", price: 15000, quantity: 2 }
```

## 3. Pseudocode

**Adding a course to the plan**

```
FUNCTION addToPlan(id, rawQuantity)
    course  ← find COURSES where id matches
    IF course not found → message, RETURN

    requested ← Number(rawQuantity)
    IF rawQuantity is blank OR requested is not a number OR requested < 1
        → message "type a whole number", RETURN
    IF requested is not whole → message, RETURN

    limit        ← MIN(course.capacity, 2 + R)          // R = 3 → 5
    index        ← -1
    i            ← 0
    WHILE i < length(selectedItems) AND selectedItems[i].id ≠ id
        i ← i + 1
    END WHILE
    IF i < length(selectedItems) THEN index ← i

    already ← (index = -1) ? 0 : selectedItems[index].quantity
    wanted  ← already + requested

    IF wanted > limit
        wanted ← limit            // clamp to the course limit
        note   ← "at most <limit> seats"

    seatsElsewhere ← totalSeats() − already
    IF seatsElsewhere + wanted > 12       // my own rule
        wanted ← 12 − seatsElsewhere
        note   ← "one plan holds at most 12 seats"

    IF wanted ≤ already → show note, RETURN   // nothing gained, don't add
    IF index = -1 → push new {id, name, price, quantity: wanted}
    ELSE selectedItems[index].quantity ← wanted

    renderPlan(); renderCatalogue(); checkBudget(); show note
END
```

**Calculating the quotation**

```
FUNCTION calculateQuotation(plan)
    subtotal ← 0
    FOR i ← 0 TO length(plan) − 1
        item ← plan[i]
        IF item.price not a finite number ≥ 0 → THROW "fee is not valid"
        IF item.quantity not a finite number ≥ 1 → THROW "quantity is not valid"
        subtotal ← subtotal + item.price × item.quantity
    END FOR

    distinct ← length(plan)
    discount ← distinct ≥ 3 ? subtotal × 0.08 : 0
    service  ← distinct > 0 ? 160 : 0
    total    ← ROUND((subtotal − discount + service) × 100) / 100

    RETURN {subtotal, discount, service, total, distinct}
END

FUNCTION renderQuotation()
    TRY
        quote ← calculateQuotation(selectedItems)
        write quote values to the page (textContent, 2 decimals)
    CATCH error
        show "We cannot calculate the quotation: " + error.message
        show "—" in the money boxes
    END TRY
END
```

## 4. My additional business rule

**A plan holds at most 12 seats in total (a batch limit).**

Purpose: the academy runs one trainer and one classroom per batch, so twelve
seats is the most one group can absorb. Without the rule a user could book 5
seats of each of nine courses for demo purposes and produce a quotation nobody
could deliver. The per-course limit does not cover this, because it only looks at
one course at a time.

Implementation: `addToPlan()` adds up the seats already in the plan
(`totalSeatsSelected()`), subtracts what the current course already holds, and
reduces the requested quantity so the plan stops at twelve. It refuses the click
when the plan is already full instead of silently doing nothing. `updateQuantity()`
applies the same check when an existing row is edited. The rule is shown to the
user as the chip "up to 12 seats per plan".

## 5. DOM tree of one section (the plan panel on `planner.html`)

```
aside                       ← parent (the "Your Plan" card, aria-labelledby="plan-heading")
├── h2#plan-heading         ← child 1  … its text "Your Plan" is a text node
├── div.table-wrap          ← child 2  (sibling of h2#plan-heading)
│   └── table
│       ├── caption         "Selected courses"
│       ├── thead
│       └── tbody#planBody  ← filled by planner.js
│           ├── tr  (first selected course)   ┐ two siblings,
│           │   ├── td  name                   │ created by createPlanRow()
│           │   ├── td  > input[type=number]   │
│           │   ├── td  cost                   │
│           │   └── td  > button.remove-btn    ┘
│           └── tr  (second selected course)
├── p#planEmpty             ← child 3
├── h3                       "Quotation"
├── dl.summary-list          ← dt/dd rows for subtotal, discount, service, total
├── p#quoteMessage
├── h3                       "Budget check"
├── div.field  > label + input#budgetInput
├── p#budgetMessage
└── div.form-actions > button#clearPlanBtn
```

- **Parent:** the `aside` card.
- **Children:** `h2#plan-heading`, `div.table-wrap`, `p#planEmpty`, `h3`,
  `dl.summary-list`, `p#quoteMessage`, `p#budgetMessage`, `div.form-actions`.
- **Two siblings:** `tr` rows inside `tbody#planBody` (the two selected courses);
  also `p#quoteMessage` and `h3` ("Budget check").
- **Text node:** the words "Your Plan" inside `h2#plan-heading`.
