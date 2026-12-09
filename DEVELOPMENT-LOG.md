# Development log — Bright Future Training Academy, Assignment 3

Muhammad Altaaf · Roll no 443

Short, dated entries kept while building. Every bug listed here was seen in the
browser, not imagined.

## Stage 1 — Data and the Home page

*What I did.* Wrote `data.js` with nine records in three categories, then the
Home page: nav, introduction, the calculated summary (count, lowest fee, highest
fee, total seats) and the inline `onclick` welcome button.

*What I tested.* Loaded `index.html`; the four summary values came from the array
(`9`, `PKR 6,000`, `PKR 16,000`, `120 seats`) and no value was typed into the
HTML. The alert fired with the same count.

*Commit style used.* `Add course data and calculated home summary`

## Stage 2 — Catalogue, plan and quotation

*What I did.* Built the catalogue table from the array, then search, category
filter, add/update/remove, the quotation and the budget check. Added my own
12-seat batch rule.

---

### Bug 1 — the planner said "quantity was set to 2" but nothing changed

**Symptom.** With 5 + 5 + 2 seats already in the plan, clicking Add on a course
again showed "One plan holds at most 12 seats in total, so the quantity was set
to 2." The quantity stayed 2 and no seat was added.

**Cause.** `addToPlan()` clamps the wanted quantity, then stores a `note` about
the clamping. When the clamp left the quantity *below* what was already there,
the function refused the click but still printed the clamp note, so the message
described a change that never happened.

**Correction.** Added an explicit branch before the refusal: if the plan is
already at the cap, say "Your plan already holds the maximum of 12 seats. Remove
a seat or a course to add another." and say nothing about quantities.

**Test.** Loaded a plan of 5 + 5 + 2 seats, clicked Add on Web Design Basics:
message is the new one, seats stay `5 / 5 / 2`.

---

### Bug 2 — "No course matches "" in Programming" when only the filter emptied the list

**Symptom.** Choosing a category with an empty search box and then a search word
that matched nothing produced a message with empty quotes around the search term.

**Cause.** The message always quoted `searchTerm`, without checking whether the
search box was empty. The sentence only made sense when the user had typed
something.

**Correction.** Two branches: if the search box is blank, the message talks about
the category ("There are no courses in … right now. Press Show all…"); otherwise
it quotes the typed word.

**Test.** Search `zzz` in *Systems & Business* → 'No course matches "zzz" in
Systems & Business…'. Clear the box → the category-only wording appears.

*Commit style used.* `Build catalogue, plan and quotation with budget check`

## Stage 3 — Registration form

*What I did.* Built the form and its validation: name, email, age, date, course,
mode, extras, comment counter, confirmation summary and reset handling.

---

### Bug 3 — three of the six errors never appeared

**Symptom.** Submitting the empty form showed errors for name, email and age
only. Nothing appeared under the date, the course select or the extras group,
and the console showed `TypeError: Cannot set properties of null (setting
'textContent')`.

**Cause.** `setError(fieldId, message)` looks for the message box by building the
id `fieldId + "Error"`. With `fieldId = "preferredDate"` that is
`preferredDateError`, but the span in the HTML was `id="dateError"`; the course
span was `courseError` instead of `courseSelectError`. The look-up returned
`null`, the assignment threw, and the loop stopped before it reached the extras
check.

**Correction.** Renamed both spans to `preferredDateError` and
`courseSelectError`, so the id convention `control id + "Error"` holds everywhere.

**Test.** Empty submit now shows all six messages; filled form shows none.

---

### Bug 4 — the character counter showed the old count after Reset

**Symptom.** Typing ten characters and pressing Clear form left "10 / 200" for a
moment instead of "0 / 200".

**Cause.** A `reset` event fires *before* the browser clears the fields, so
reading `comments.value.length` inside the handler still sees the old text. I
measured it: the handler saw length `10`, and the field was `0` only after the
event finished.

**Correction.** The counter is refreshed inside `window.setTimeout(…, 0)` so it
runs after the browser has emptied the textarea; everything else is cleared in
the handler itself.

**Test.** Ten characters → Clear form → counter reads `0 / 200`.

*Commit style used.* `Add validated registration form with live comment counter`

## Stage 4 — Testing and polish

*What I did.* Ran the 16 cases in `TESTING.md`, checked two quotations by hand
(PKR 47,080 and PKR 135,400 — both matched), checked the pages at 390 px wide,
read the console, and validated the three pages with the W3C Nu checker.

*Decision changed:* see below.

*Commit style used.* `Add testing notes, design note and screenshots`

## One design decision I changed, and why

The budget box started as `<input type="number">`. While testing the "non-numeric
budget must be invalid" rule I found the rule could never fire: a number input
silently discards letters, so typing `abc` left `value` as `""` — identical to a
blank box, and the user got the "enter a budget" warning instead of an error
about the text.

I changed it to `<input type="text" inputmode="decimal">`. Now the real text
reaches the script, `Number("abc")` is `NaN`, and the specific message "The budget
must be a number, for example 25000" appears. The cost is that the browser no
longer offers the up/down spinner, which I accepted: a clear error is worth more
than a spinner, and the field is only used for comparison, never for typing
quantities seat by seat.
