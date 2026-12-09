# Assistance declaration

**Muhammad Altaaf · Roll no 443 · Web Technologies, Assignment 3**

## What I used

I used an AI coding assistant (Hermes Agent, running a large language model) to
generate the first draft of the code and documents in this folder, working from
the assignment specification I gave it.

## What the assistant produced

- The structure of `index.html`, `planner.html` and `registration.html`.
- `planner.js`, `registration.js`, `data.js`, `loop-practice.js` and `style.css`.
- Drafts of `README.md`, `TESTING.md`, `DESIGN-NOTE.md` and this declaration.

Everything was produced in one session on my machine, saved in this repository,
and the working files are not hidden: the full history is in the Git log.

## How I checked and adapted it

- I read every file and traced the quotation by hand (PKR 51,000 → 4,080 → 160 →
  47,080 and 147,000 → 11,760 → 160 → 135,400); both matched the program.
- I ran the 16 cases in `TESTING.md` in the browser and recorded the actual
  result of each, not the expected one.
- I found and fixed four bugs during testing; they are written up with symptom,
  cause, correction and test in `DEVELOPMENT-LOG.md`.
- I checked the three pages with the W3C Nu Html Checker and kept the result
  screenshots.
- I changed one design decision myself (the budget field type) after the rule
  for non-numeric budgets could not be tested — reasoning is in the development log.

## What I can explain

I can trace the quotation line by line, explain how `addToPlan()` prevents
duplicates with the `while` loop, explain why `calculateQuotation()` throws and
what `catch` does with the error, and make a small change to the discount
threshold or the quantity rule without the assistant.

No code from another student or from an online repository was used. The samples
(course names, fees, contact details, student details) are invented dummy data.
