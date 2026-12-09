# TESTING.md — Bright Future Training Academy, Assignment 3

Muhammad Altaaf · Roll no 443 · R = 3 (discount 8 %, service charge PKR 160,
quantity limit min(capacity, 5), plan cap 12 seats).

Every case below was run in a real browser against the files in this folder.
Screenshots are in `screenshots/`.

## 1. Test cases

| # | Test | Input / action | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|---|
| 1 | Empty plan | Open `planner.html`, add nothing | Subtotal, discount, service charge and total all `PKR 0.00`; empty-plan message shown | All four read `PKR 0.00`, "Your plan is empty…" visible | **Pass** |
| 2 | Adding an existing item again | Add Web Design Basics ×2, then ×1 again | One row only, quantity becomes 3 | One row, qty 3, subtotal `PKR 36,000.00` (3 × 12,000) | **Pass** |
| 3 | Quantity at the permitted maximum | Add Web Design Basics ×5 | Accepted, 5 seats | Accepted, qty 5, no error | **Pass** |
| 4 | Quantity above the maximum | Type 9 in the plan quantity box for the same course | Clamped to 5 with a message | Quantity reset to 5, message "Web Design Basics allows at most 5 seats." | **Pass** |
| 5 | Discount with two versus three distinct items | Plan A: Web Design ×2 + Python ×1 (2 courses). Plan B: add Git and GitHub ×2 | A: discount `PKR 0.00`. B: discount 8 % of 51,000 = `PKR 4,080.00` | A: `PKR 0.00`, B: `PKR 4,080.00`, total `PKR 47,080.00` | **Pass** |
| 6 | Removing an item so the discount no longer applies | Remove Git and GitHub (3 → 2 courses) | Discount returns to 0 and total rises by the discount | Discount `PKR 0.00`, subtotal 135,000, total `PKR 135,160.00` | **Pass** |
| 7 | Search with mixed case and surrounding spaces | Type `  PYTHON  ` | Only Python Programming listed | 1 row shown, "Showing 1 of 9 courses." | **Pass** |
| 8 | Search with no matches | Type `zzz` | No rows, helpful message, plan untouched | 0 rows, message "No course matches "zzz" in any category…", plan still 3 rows | **Pass** |
| 9 | Budget equal to the final total | Total 135,400, budget `135400` | "Exactly on budget" | "Exactly on budget: your plan costs PKR 135,400.00…" (green) | **Pass** |
| 10a | Blank budget | Budget box empty | Invalid, warning, not treated as zero | Warning "Enter your budget… (0 is allowed)." | **Pass** |
| 10b | Zero budget | Budget `0` | Valid; compared with the total | Over budget by PKR 135,400.00 with a 135,400 total — a real zero, not "blank" | **Pass** |
| 10c | Negative budget | Budget `-5` | Invalid | "The budget cannot be negative." (red) | **Pass** |
| 10d | Non-numeric budget | Budget `abc` | Invalid | "The budget must be a number, for example 25000." (red) | **Pass** |
| 11 | Invalid form submission including a past date | Empty submit, then name `   `, email `ali@example`, age `15`, date `2020-01-01`, no course, no extras | Six errors, one beside each control, no confirmation, no reload | All six errors shown; confirmation stayed hidden; URL unchanged | **Pass** |
| 12 | Valid submission followed by Reset | Name `Ali Raza`, email `ali.raza@example.com`, age 20, future date, course PR-01, Online, two extras, comment text | Confirmation summary appears; Reset clears it, the errors and the counter | Summary showed every field; after Reset: hidden, 0 errors, counter `0 / 200` | **Pass** |
| 13 | Plan seat cap (my own rule) | 5 + 5 + 2 seats already in the plan, add one more | Refused with an explanation, quantities unchanged | "Your plan already holds the maximum of 12 seats…", seats still 5 / 5 / 2 | **Pass** |
| 14 | Invalid calculation input (throw / try…catch) | Empty the quantity box of a plan row | Quotation refuses to guess, error message, no crash | Totals show "—" and "We cannot calculate the quotation: The quantity for "Web Design Basics" must be a whole number…" | **Pass** |
| 15 | Clear plan cancelled, then confirmed | Click Clear plan, cancel; click again, confirm | Cancel leaves the plan; confirm empties it and restores seats | Cancel: 2 rows unchanged. Confirm: 0 rows, all zeros, seats back to "14 / 14" | **Pass** |
| 16 | Search and category filter together | Category `Programming` + search `git`; then `design` | 1 row for the first; no-results message for the second | 1 row (Git and GitHub); "No course matches "design" in Programming…" | **Pass** |

## 2. Manual calculations compared with the program

**Quotation A** — Web Design Basics ×2, Python Programming ×1, Git and GitHub ×2

```
subtotal  = 12,000×2 + 15,000×1 + 6,000×2 = 24,000 + 15,000 + 12,000 = 51,000
discount  = 8 % of 51,000 (3 different courses)                       =  4,080
service   = one non-empty plan                                       =    160
total     = 51,000 − 4,080 + 160                                     = 47,080
```
Program output: subtotal `PKR 51,000.00`, discount `PKR 4,080.00`, service
`PKR 160.00`, total `PKR 47,080.00`. **Match.**

**Quotation B** — Web Design Basics ×5, Python Programming ×5, Git and GitHub ×2

```
subtotal  = 60,000 + 75,000 + 12,000 = 147,000
discount  = 8 % of 147,000           =  11,760
service   =                             160
total     = 147,000 − 11,760 + 160   = 135,400
```
Program output: subtotal `PKR 147,000.00`, discount `PKR 11,760.00`, total
`PKR 135,400.00`. **Match.**

**Quotation C (no discount)** — Web Design ×2 + Python ×1, two different courses

```
subtotal 39,000, discount 0, service 160, total 39,160
```
Program output: `PKR 39,160.00`. **Match.**

## 3. Browser test

| Browser | Result |
|---|---|
| Chromium (Chrome engine, via Playwright) | Every case above passed. No differences observed. |
| Firefox | **Not run yet.** Repeat cases 1, 7, 9 and 12 in Firefox before submission and replace this line with the result. |

## 4. Console

- `index.html`, `planner.html`, `registration.html`: **no JavaScript errors** on
  load or during the cases above (checked with a `window.onerror` listener).
- The only console error is the deliberate one from case 14, produced by the
  `catch` block that is supposed to report an invalid quantity.

## 5. Narrow screen

At 390 px wide the layout stacks into one column, navigation wraps, and
`document.documentElement.scrollWidth` equals the viewport width — no page-level
horizontal scrolling. The two tables scroll inside their own `.table-wrap`
container instead of pushing the page sideways. See `screenshots/06-mobile-planner.png`.

## 6. HTML validation

All three pages were checked with the W3C Nu Html Checker (`validator.w3.org/nu/`):

| Page | Result |
|---|---|
| `index.html` | Document checking completed. No errors or warnings to show. |
| `planner.html` | Document checking completed. No errors or warnings to show. |
| `registration.html` | Document checking completed. No errors or warnings to show. |

Evidence: `screenshots/07-validation-home.png`, `08-validation-planner.png`,
`09-validation-registration.png`.

## 7. Screenshots

| File | Shows |
|---|---|
| `01-planner-empty.png` | Planner before anything is selected |
| `02-planner-quotation.png` | Three courses, discount applied, budget "Within budget" |
| `03-planner-no-results.png` | No-results state after searching `zen` |
| `04-validation-errors.png` | Six inline validation errors on the form |
| `05-submission-success.png` | Confirmation summary after a valid submission |
| `06-mobile-planner.png` | Planner at 390 px wide |
| `07–09-validation-*.png` | W3C validation results for the three pages |
