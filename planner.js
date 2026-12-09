/* ==========================================================================
   planner.js - interactive planner for Bright Future Training Academy
   Web Technologies, Assignment 3 (Muhammad Altaaf, Roll no 443)

   Reads COURSES from data.js. Builds the catalogue, keeps a plan in memory,
   calculates a quotation and checks it against a budget.
   All event handling is attached with addEventListener() - no inline handlers
   on this page.
   ========================================================================== */

"use strict";

/* ---------- 1. Individual business rules -----------------------------------
   Roll number 443, so R (last digit) = 3.
   Discount      5 + R  = 8 %          (applies to the subtotal)
   Service charge 100 + 20 x R = PKR 160 (once per non-empty plan)
   Max quantity  smaller of capacity and 2 + R = 5
   My own rule   at most 12 seats in one plan (see README)
-------------------------------------------------------------------------- */

const ROLL_NUMBER = 443;
const LAST_DIGIT = ROLL_NUMBER % 10; // 3
const DISCOUNT_RATE = (5 + LAST_DIGIT) / 100; // 0.08
const SERVICE_CHARGE = 100 + 20 * LAST_DIGIT; // 160
const MAX_QTY_PER_COURSE_EXTRA = 2 + LAST_DIGIT; // 5
const MIN_ITEMS_FOR_DISCOUNT = 3;
const MAX_SEATS_PER_PLAN = 12;

/* ---------- 2. State ------------------------------------------------------
   selectedItems is an array of objects: { id, name, price, quantity }.
   A string and two numbers below drive the filter.
-------------------------------------------------------------------------- */

const selectedItems = [];
let searchTerm = "";
let currentCategory = "all";

/* ---------- 3. Element references ---------------------------------------- */

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const showAllBtn = document.getElementById("showAllBtn");
const catalogueBody = document.getElementById("catalogueBody");
const noResults = document.getElementById("noResults");
const resultCount = document.getElementById("resultCount");
const addMessage = document.getElementById("addMessage");
const planBody = document.getElementById("planBody");
const planEmpty = document.getElementById("planEmpty");
const distinctCount = document.getElementById("distinctCount");
const subtotalValue = document.getElementById("subtotalValue");
const discountValue = document.getElementById("discountValue");
const serviceChargeValue = document.getElementById("serviceChargeValue");
const totalValue = document.getElementById("totalValue");
const quoteMessage = document.getElementById("quoteMessage");
const budgetInput = document.getElementById("budgetInput");
const budgetMessage = document.getElementById("budgetMessage");
const clearPlanBtn = document.getElementById("clearPlanBtn");

/* ---------- 4. Small helpers (parameters and return values) --------------- */

/**
 * Turns 12345.5 into "PKR 12,345.50".
 * @param {number} amount
 * @returns {string}
 */
function formatMoney(amount) {
    return "PKR " + amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * Trims and lower-cases text so "  Python " matches "python".
 * @param {string} text
 * @returns {string}
 */
function normalise(text) {
    return text.trim().toLowerCase();
}

/**
 * The most seats this course allows in one plan.
 * @param {object} course
 * @returns {number}
 */
function seatLimitFor(course) {
    return Math.min(course.capacity, MAX_QTY_PER_COURSE_EXTRA);
}

/**
 * Finds an index in selectedItems by ID using a while loop.
 * Returns -1 when the course is not in the plan yet.
 * @param {string} id
 * @returns {number}
 */
function findSelectedIndex(id) {
    let index = 0;

    while (index < selectedItems.length && selectedItems[index].id !== id) {
        index = index + 1;
    }

    if (index === selectedItems.length) {
        return -1;
    }

    return index;
}

/**
 * Total seats already chosen across every course in the plan.
 * @returns {number}
 */
function totalSeatsSelected() {
    let seats = 0;

    for (let index = 0; index < selectedItems.length; index++) {
        seats = seats + selectedItems[index].quantity;
    }

    return seats;
}

function quantityInPlan(id) {
    const index = findSelectedIndex(id);
    return index === -1 ? 0 : selectedItems[index].quantity;
}

function showMessage(element, text, type) {
    element.textContent = text;
    element.className = type ? "message message--" + type : "message";
}

/* ---------- 5. Catalogue: filtering --------------------------------------- */

function matchesFilters(course) {
    const matchesCategory =
        currentCategory === "all" || course.category === currentCategory;

    const matchesSearch = normalise(course.name).includes(normalise(searchTerm));

    return matchesCategory && matchesSearch;
}

function renderCategoryOptions() {
    categoryFilter.textContent = "";

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "All categories";
    categoryFilter.appendChild(allOption);

    const seen = [];

    for (let index = 0; index < COURSES.length; index++) {
        const category = COURSES[index].category;

        if (seen.indexOf(category) === -1) {
            seen.push(category);

            const option = document.createElement("option");
            option.value = category;
            option.textContent = category;
            categoryFilter.appendChild(option);
        }
    }
}

/* ---------- 6. Catalogue: rendering --------------------------------------- */

function createCatalogueRow(course) {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    const nameText = document.createElement("span");
    nameText.className = "course-name";
    nameText.textContent = course.name;
    const descText = document.createElement("span");
    descText.className = "course-desc";
    descText.textContent = course.description;
    nameCell.appendChild(nameText);
    nameCell.appendChild(descText);

    const categoryCell = document.createElement("td");
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = course.category;
    categoryCell.appendChild(tag);

    const priceCell = document.createElement("td");
    priceCell.className = "num";
    priceCell.textContent = formatMoney(course.price);

    const seatsLeft = course.capacity - quantityInPlan(course.id);
    const seatsCell = document.createElement("td");
    seatsCell.className = "num";
    seatsCell.textContent = seatsLeft + " / " + course.capacity;
    const limitText = document.createElement("span");
    limitText.className = "seat-limit";
    limitText.textContent = "limit " + seatLimitFor(course);
    seatsCell.appendChild(limitText);

    const qtyCell = document.createElement("td");
    qtyCell.className = "num qty-cell";
    const qtyInput = document.createElement("input");
    qtyInput.type = "number";
    qtyInput.className = "qty-input";
    qtyInput.id = "qty-" + course.id;
    qtyInput.min = "1";
    qtyInput.max = String(seatLimitFor(course));
    qtyInput.value = "1";
    qtyInput.setAttribute("aria-label", "Seats of " + course.name);
    qtyCell.appendChild(qtyInput);

    const actionCell = document.createElement("td");
    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn btn--small";
    addBtn.textContent = seatsLeft > 0 ? "Add" : "Full";
    addBtn.disabled = seatsLeft <= 0;
    addBtn.addEventListener("click", function () {
        addToPlan(course.id, qtyInput.value);
    });
    actionCell.appendChild(addBtn);

    if (seatsLeft <= 0) {
        qtyInput.disabled = true;
    }

    row.appendChild(nameCell);
    row.appendChild(categoryCell);
    row.appendChild(priceCell);
    row.appendChild(seatsCell);
    row.appendChild(qtyCell);
    row.appendChild(actionCell);

    return row;
}

function renderCatalogue() {
    catalogueBody.textContent = "";

    let shown = 0;

    for (let index = 0; index < COURSES.length; index++) {
        if (matchesFilters(COURSES[index])) {
            catalogueBody.appendChild(createCatalogueRow(COURSES[index]));
            shown = shown + 1;
        }
    }

    noResults.hidden = shown !== 0;

    if (shown === 0) {
        const typedName = searchTerm.trim();
        const where =
            currentCategory === "all" ? "any category" : currentCategory;

        if (typedName === "") {
            noResults.textContent =
                "There are no courses in " +
                where +
                " right now. Press Show all to see every course.";
        } else {
            noResults.textContent =
                'No course matches "' +
                typedName +
                '" in ' +
                where +
                ". Try a shorter word, or press Show all.";
        }
    }

    resultCount.textContent =
        "Showing " + shown + " of " + COURSES.length + " courses.";
}

/* ---------- 7. Plan: add, update, remove ---------------------------------- */

function addToPlan(id, rawQuantity) {
    const course = COURSES.find(function (item) {
        return item.id === id;
    });

    if (!course) {
        showMessage(addMessage, "That course is not in the catalogue.", "error");
        return;
    }

    const requested = Number(rawQuantity); // convert the input string to a number

    if (
        String(rawQuantity).trim() === "" ||
        Number.isNaN(requested) ||
        requested < 1
    ) {
        showMessage(
            addMessage,
            "Type a whole number of seats (1 or more) before adding.",
            "warn",
        );
        return;
    }

    if (!Number.isInteger(requested)) {
        showMessage(
            addMessage,
            "Seats must be a whole number, so 1.5 is not allowed.",
            "warn",
        );
        return;
    }

    const existingIndex = findSelectedIndex(id);
    const alreadySelected = existingIndex === -1 ? 0 : selectedItems[existingIndex].quantity;
    const limit = seatLimitFor(course);

    let wanted = alreadySelected + requested;
    let note = "";

    if (wanted > limit) {
        wanted = limit;
        note =
            course.name +
            " allows at most " +
            limit +
            " seats per plan, so the quantity was set to " +
            limit +
            ".";
    }

    // My extra rule: one batch cannot hold more than MAX_SEATS_PER_PLAN seats
    const seatsElsewhere = totalSeatsSelected() - alreadySelected;

    if (seatsElsewhere + wanted > MAX_SEATS_PER_PLAN) {
        wanted = MAX_SEATS_PER_PLAN - seatsElsewhere;
        note =
            "One plan holds at most " +
            MAX_SEATS_PER_PLAN +
            " seats in total, so the quantity was set to " +
            wanted +
            ".";
    }

    if (wanted <= alreadySelected) {
        if (seatsElsewhere + alreadySelected >= MAX_SEATS_PER_PLAN) {
            showMessage(
                addMessage,
                "Your plan already holds the maximum of " +
                    MAX_SEATS_PER_PLAN +
                    " seats. Remove a seat or a course to add another.",
                "warn",
            );
            return;
        }

        showMessage(
            addMessage,
            note ||
                course.name +
                    " is already at the maximum for this plan " +
                    "(no room left).",
            "warn",
        );
        return;
    }

    if (existingIndex === -1) {
        selectedItems.push({
            id: course.id,
            name: course.name,
            price: course.price,
            quantity: wanted,
        });
    } else {
        selectedItems[existingIndex].quantity = wanted;
    }

    renderPlan();
    renderCatalogue();
    checkBudget();
    showMessage(
        addMessage,
        note || course.name + " added. Seats for this course: " + wanted + ".",
        note ? "warn" : "ok",
    );
}

function updateQuantity(id, rawValue) {
    const course = COURSES.find(function (item) {
        return item.id === id;
    });
    const index = findSelectedIndex(id);

    if (!course || index === -1) {
        return;
    }

    const item = selectedItems[index];
    const text = String(rawValue).trim();
    const parsed = Number(text);

    // Blank or unreadable input is stored as NaN on purpose: the quotation
    // then refuses to calculate and explains the problem (throw / try..catch).
    if (text === "" || Number.isNaN(parsed)) {
        item.quantity = NaN;
        renderPlan();
        renderQuotation();
        checkBudget();
        return;
    }

    const limit = seatLimitFor(course);
    const seatsElsewhere = totalSeatsSelected() - (Number.isFinite(item.quantity) ? item.quantity : 0);
    let newQuantity = Math.trunc(parsed);
    let note = "";

    if (newQuantity < 1) {
        newQuantity = 1;
        note = "The smallest quantity is 1 seat.";
    }

    if (newQuantity > limit) {
        newQuantity = limit;
        note = course.name + " allows at most " + limit + " seats.";
    }

    if (seatsElsewhere + newQuantity > MAX_SEATS_PER_PLAN) {
        newQuantity = MAX_SEATS_PER_PLAN - seatsElsewhere;
        note =
            "One plan holds at most " +
            MAX_SEATS_PER_PLAN +
            " seats in total, so the quantity was set to " +
            newQuantity +
            ".";
    }

    item.quantity = newQuantity;

    renderPlan();
    renderCatalogue();
    checkBudget();

    if (note) {
        showMessage(addMessage, note, "warn");
    } else {
        showMessage(addMessage, "", "");
    }
}

function removeFromPlan(id) {
    const index = findSelectedIndex(id);

    if (index === -1) {
        return;
    }

    const removed = selectedItems.splice(index, 1)[0];

    renderPlan();
    renderCatalogue();
    checkBudget();
    showMessage(addMessage, removed.name + " removed from your plan.", "ok");
}

/* ---------- 8. Plan: rendering -------------------------------------------- */

function createPlanRow(item) {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = item.name;
    const unitText = document.createElement("span");
    unitText.className = "course-desc";
    unitText.textContent = formatMoney(item.price) + " per seat";
    nameCell.appendChild(unitText);

    const qtyCell = document.createElement("td");
    qtyCell.className = "num qty-cell";
    const qtyInput = document.createElement("input");
    qtyInput.type = "number";
    qtyInput.className = "qty-input";
    qtyInput.min = "1";
    qtyInput.max = String(MAX_QTY_PER_COURSE_EXTRA);
    qtyInput.value = Number.isFinite(item.quantity)
        ? String(item.quantity)
        : "";
    qtyInput.setAttribute("aria-label", "Seats of " + item.name);
    qtyInput.addEventListener("change", function () {
        updateQuantity(item.id, qtyInput.value);
    });
    qtyCell.appendChild(qtyInput);

    const costCell = document.createElement("td");
    costCell.className = "num";
    costCell.textContent = Number.isFinite(item.quantity)
        ? formatMoney(item.price * item.quantity)
        : "\u2014";

    const removeCell = document.createElement("td");
    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove-btn";
    removeBtn.textContent = "Remove";
    removeBtn.setAttribute("aria-label", "Remove " + item.name);
    removeBtn.addEventListener("click", function () {
        removeFromPlan(item.id);
    });
    removeCell.appendChild(removeBtn);

    row.appendChild(nameCell);
    row.appendChild(qtyCell);
    row.appendChild(costCell);
    row.appendChild(removeCell);

    return row;
}

function renderPlan() {
    planBody.textContent = "";

    for (let index = 0; index < selectedItems.length; index++) {
        planBody.appendChild(createPlanRow(selectedItems[index]));
    }

    planEmpty.hidden = selectedItems.length !== 0;
    renderQuotation();
}

/* ---------- 9. Quotation -------------------------------------------------- */

/**
 * Works out the quotation for a plan. Throws when a stored value is not a
 * usable number, so the caller can decide what to show.
 * @param {Array<object>} plan
 * @returns {{subtotal: number, discount: number, serviceCharge: number, total: number, distinctItems: number}}
 */
function calculateQuotation(plan) {
    let subtotal = 0;

    for (let index = 0; index < plan.length; index++) {
        const item = plan[index];

        if (typeof item.price !== "number" || !Number.isFinite(item.price) || item.price < 0) {
            throw new Error(
                'The fee for "' + item.name + '" is not a valid amount.',
            );
        }

        if (!Number.isFinite(item.quantity) || item.quantity < 1) {
            throw new Error(
                'The quantity for "' +
                    item.name +
                    '" must be a whole number of 1 or more.',
            );
        }

        subtotal = subtotal + item.price * item.quantity;
    }

    const distinctItems = plan.length;
    const discount =
        distinctItems >= MIN_ITEMS_FOR_DISCOUNT ? subtotal * DISCOUNT_RATE : 0;
    const serviceCharge = distinctItems > 0 ? SERVICE_CHARGE : 0;
    const total = Math.round((subtotal - discount + serviceCharge) * 100) / 100;

    return {
        subtotal: subtotal,
        discount: discount,
        serviceCharge: serviceCharge,
        total: total,
        distinctItems: distinctItems,
    };
}

function renderQuotation() {
    let quote;

    try {
        quote = calculateQuotation(selectedItems);
    } catch (error) {
        console.error("Quotation failed:", error.message);

        distinctCount.textContent = String(selectedItems.length);
        subtotalValue.textContent = "\u2014";
        discountValue.textContent = "\u2014";
        serviceChargeValue.textContent = "\u2014";
        totalValue.textContent = "\u2014";

        showMessage(
            quoteMessage,
            "We cannot calculate the quotation: " + error.message,
            "error",
        );
        return;
    }

    distinctCount.textContent = String(quote.distinctItems);
    subtotalValue.textContent = formatMoney(quote.subtotal);
    discountValue.textContent = formatMoney(quote.discount);
    serviceChargeValue.textContent = formatMoney(quote.serviceCharge);
    totalValue.textContent = formatMoney(quote.total);

    // Direct style change: the discount turns green only when it applies
    discountValue.style.color = quote.discount > 0 ? "#2f6b3f" : "";

    if (quote.distinctItems === 0) {
        showMessage(quoteMessage, "");
    } else if (quote.distinctItems < MIN_ITEMS_FOR_DISCOUNT) {
        showMessage(
            quoteMessage,
            "Add " +
                (MIN_ITEMS_FOR_DISCOUNT - quote.distinctItems) +
                " more different course" +
                (MIN_ITEMS_FOR_DISCOUNT - quote.distinctItems === 1 ? "" : "s") +
                " to receive the " +
                DISCOUNT_RATE * 100 +
                "% discount.",
            "warn",
        );
    } else {
        showMessage(
            quoteMessage,
            "The " +
                DISCOUNT_RATE * 100 +
                "% discount applies because " +
                quote.distinctItems +
                " different courses are selected.",
            "ok",
        );
    }

    console.log("Quotation:", quote);
}

/* ---------- 10. Budget check --------------------------------------------- */

function checkBudget() {
    const rawBudget = budgetInput.value.trim();
    const budget = Number(rawBudget);

    if (rawBudget === "") {
        // A blank box is not the same as a budget of zero.
        showMessage(
            budgetMessage,
            "Enter your budget to compare it with the total (0 is allowed).",
            "warn",
        );
        return;
    }

    if (Number.isNaN(budget)) {
        showMessage(
            budgetMessage,
            "The budget must be a number, for example 25000.",
            "error",
        );
        return;
    }

    if (budget < 0) {
        showMessage(budgetMessage, "The budget cannot be negative.", "error");
        return;
    }

    let quote;

    try {
        quote = calculateQuotation(selectedItems);
    } catch (error) {
        showMessage(
            budgetMessage,
            "Fix the plan first: " + error.message,
            "error",
        );
        return;
    }

    const difference = Math.round((budget - quote.total) * 100) / 100;

    if (Math.abs(difference) < 0.005) {
        showMessage(
            budgetMessage,
            "Exactly on budget: your plan costs " +
                formatMoney(quote.total) +
                " and that is your whole budget.",
            "ok",
        );
    } else if (difference > 0) {
        showMessage(
            budgetMessage,
            "Within budget. " +
                formatMoney(Math.abs(difference)) +
                " is still available.",
            "ok",
        );
    } else {
        showMessage(
            budgetMessage,
            "Over budget by " +
                formatMoney(Math.abs(difference)) +
                ". Remove a seat or a course, or raise the budget.",
            "error",
        );
    }
}

/* ---------- 11. Clear the plan ------------------------------------------- */

function clearPlan() {
    if (selectedItems.length === 0) {
        showMessage(addMessage, "Your plan is already empty.", "warn");
        return;
    }

    if (!confirm("Remove all courses from your plan?")) {
        showMessage(addMessage, "Nothing was removed.", "warn");
        return;
    }

    selectedItems.splice(0, selectedItems.length);

    budgetInput.value = "";
    showMessage(budgetMessage, "");
    renderPlan();
    renderCatalogue();
    showMessage(addMessage, "Your plan is empty again.", "ok");
}

/* ---------- 12. Events (all addEventListener) ---------------------------- */

searchInput.addEventListener("input", function () {
    searchTerm = searchInput.value;
    renderCatalogue();
});

categoryFilter.addEventListener("change", function () {
    currentCategory = categoryFilter.value;
    renderCatalogue();
});

showAllBtn.addEventListener("click", function () {
    searchInput.value = "";
    categoryFilter.value = "all";
    searchTerm = "";
    currentCategory = "all";
    renderCatalogue();
    showMessage(addMessage, "");
});

budgetInput.addEventListener("input", checkBudget);
clearPlanBtn.addEventListener("click", clearPlan);

/* ---------- 13. Start up -------------------------------------------------- */

function startPlanner() {
    document.getElementById("ruleDiscount").textContent =
        DISCOUNT_RATE * 100 + "% off with " + MIN_ITEMS_FOR_DISCOUNT + "+ courses";
    document.getElementById("ruleCharge").textContent =
        "PKR " + SERVICE_CHARGE + " service charge per plan";
    document.getElementById("ruleLimit").textContent =
        "up to " + MAX_QTY_PER_COURSE_EXTRA + " seats per course";
    document.getElementById("ruleSeats").textContent =
        "up to " + MAX_SEATS_PER_PLAN + " seats per plan";
    document.getElementById("discountRate").textContent = String(
        DISCOUNT_RATE * 100,
    );

    renderCategoryOptions();
    renderCatalogue();
    renderPlan();

    console.log("Planner ready with " + COURSES.length + " courses.");
}

startPlanner();
