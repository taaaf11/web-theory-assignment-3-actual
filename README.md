# Bright Future Training Academy — Assignment 3

Interactive booking and budget planner for a training academy.
**Muhammad Altaaf · Roll no 443 · Section BSCS-5 · Web Technologies**

I extended my Assignment 2 website (same topic, same page names, same brown
theme) into a JavaScript application: a Home page, an interactive planner and a
validated registration form.

## Files

| File | Purpose | JavaScript |
| --- | --- | --- |
| `index.html` | Home, introduction, calculated summary | Inline handler + embedded `<script>` |
| `planner.html` | Catalogue, plan, quotation, budget check | External `planner.js` |
| `registration.html` | Validated request form | External `registration.js` |
| `data.js` | Nine sample course records in one array of objects | shared by all pages |
| `style.css` | One responsive stylesheet for the three pages | — |
| `loop-practice.js` | Separate `do...while` console test (not loaded by any page) | standalone |
| `TESTING.md` | 16 documented test cases and manual calculations | — |
| `DESIGN-NOTE.md` | Page sketch, record structure, pseudocode, DOM tree | — |
| `DEVELOPMENT-LOG.md` | Stages, four real bugs, one changed design decision | — |
| `ASSISTANCE-DECLARATION.md` | How AI assistance was used and checked | — |

## How to run

Open `index.html` in a browser. Any static server works too (`python3 -m http.server`
inside this folder). No database, no build step, no server-side code.

Run the separate loop test with `node loop-practice.js`.

## Business rules (roll number 443, so R = 3)

| Rule | Value |
| --- | --- |
| Discount | 5 + R = **8 %** of the subtotal, only with 3+ different courses |
| Service charge | 100 + (20 × R) = **PKR 160**, once per non-empty plan |
| Maximum quantity | smaller of the course capacity and 2 + R = **5** |
| My own rule | a plan holds at most **12 seats** in total |

## Explanation (about 470 words)

HTML gives the site its structure: the header, the navigation, the catalogue
table and the registration form are plain elements that mean something to the
browser and to a screen reader. CSS takes that structure and decides how it
looks; the shared `style.css` holds the brown-and-cream palette, the two-column
planner layout and the media queries that stack them on a narrow screen.
JavaScript adds behaviour. None can do the others' job: a table cannot filter
itself, and CSS cannot recalculate a fee.

The DOM is the bridge. When a page loads, the browser turns the HTML into a tree
of objects; `planner.js` walks that tree with `getElementById()` and
`querySelector()`, builds rows with `createElement()`, and writes values back
with `textContent`. Because the DOM is live, changing a node changes the page at
once.

JavaScript appears in all three placements. The inline handler is the `onclick`
on the Home page's "Say hello" button: one action, one attribute. Embedded JavaScript sits in a `<script>` block at the end of
`index.html` and works out the summary numbers from `data.js`. External files
hold the real logic, `planner.js` and `registration.js`, plus `data.js` and the
standalone `loop-practice.js`. Scripts load at the end of the body, and `data.js` loads before the page script, so both exist before use. The planner and the form attach every listener with
`addEventListener()`, so the two approaches never share one action.

The data lives in `COURSES`, an array of nine course objects. The plan is a second array of
smaller objects — `id`, `name`, `price`, `quantity`. The functions that matter are `renderCatalogue()`,
which filters the table, `addToPlan()`, which enforces the quantity
limit and refuses duplicates, `calculateQuotation()`, which returns the subtotal,
discount, service charge and total, and `checkBudget()`, which compares it with the user's
budget.

`calculateQuotation(items)` takes a plan and returns an object, so parameters and
return values work together. Its subtotal, discount and total are declared with
`let` inside the function, so nothing outside can overwrite them; a leftover
total from the last click would corrupt the next quotation. I
hit the same rule in `checkBudget()`, where the quotation is declared before the
`try` block, because a variable declared inside `try` is not visible in `catch`.

Numeric conversion prevents a real error. Form values are strings, so
`"15000" + "2"` would give `"150002"`; `Number()` converts first. Blank input is
handled separately: `Number("")` is `0`, which would look like a valid budget, so
the budget check tests the trimmed string for emptiness before converting, and
then accepts `0` as a real budget.

My own rule caps a plan at twelve seats, because one trainer runs one batch.
`addToPlan()` counts the seats already chosen and reduces the requested quantity
instead of accepting it.

The main limitation is that each page keeps its own state: a plan built on the
planner is not carried into the registration form, and a refresh loses it; sharing it
would need `localStorage` or a server.

##  AI Assistance Disclosure

I used an AI assistant while building this project. I gave it the assignment requirements, and it produced the first version of the three pages, the stylesheet, the data file and the JavaScript. After that I went through the code myself: I read every line, checked that every class used in the HTML exists in style.css, and checked that every getElementById call matches an id that is actually on the page and that every function I call is defined. I then opened the site in the browser, tested the planner, the quotation, the budget check and the form validation, and fixed the mistakes I found. I can trace the quotation calculation and the add-to-plan logic line by line, and I can change the discount rule or the quantity limit without help.