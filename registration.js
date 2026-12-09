/* ==========================================================================
   registration.js - validated registration request form
   Web Technologies, Assignment 3 (Muhammad Altaaf, Roll no 443)

   Every check runs in the browser, errors appear beside their control, and
   the page never reloads. All listeners use addEventListener().
   ========================================================================== */

"use strict";

/* ---------- 1. Elements -------------------------------------------------- */

const form = document.getElementById("registrationForm");
const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const ageInput = document.getElementById("age");
const dateInput = document.getElementById("preferredDate");
const courseSelect = document.getElementById("courseSelect");
const commentsInput = document.getElementById("comments");
const commentCount = document.getElementById("commentCount");
const confirmation = document.getElementById("confirmation");
const confirmMessage = document.getElementById("confirmMessage");
const confirmDetails = document.getElementById("confirmDetails");

const MIN_AGE = 16;
const MAX_AGE = 65;
const COMMENT_LIMIT = 200;

/* ---------- 2. Small helpers -------------------------------------------- */

function chainingDateToInputValue(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
}

function setError(fieldId, message) {
    const errorBox = document.getElementById(fieldId + "Error");
    errorBox.textContent = message;

    const control = document.getElementById(fieldId);
    if (control) {
        control.setAttribute("aria-invalid", message === "" ? "false" : "true");
    }

    return message === "";
}

function clearErrors() {
    const errorBoxes = document.querySelectorAll(".field-error");
    for (let index = 0; index < errorBoxes.length; index++) {
        errorBoxes[index].textContent = "";
    }

    const controls = form.querySelectorAll("[aria-invalid]");
    for (let index = 0; index < controls.length; index++) {
        controls[index].setAttribute("aria-invalid", "false");
    }
}

/* ---------- 3. Individual checks (parameters in, message out) ----------- */

function validateName(value) {
    const trimmed = value.trim();

    if (trimmed === "") {
        return "Please enter your full name.";
    }

    if (trimmed.length < 3) {
        return "The name looks too short.";
    }

    return "";
}

function validateEmail(value) {
    const trimmed = value.trim();

    if (trimmed === "") {
        return "Please enter your email address.";
    }

    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!pattern.test(trimmed)) {
        return "Use a complete email address, like ali@example.com.";
    }

    return "";
}

function validateAge(value) {
    const trimmed = value.trim();

    if (trimmed === "") {
        return "Please enter your age (" + MIN_AGE + " to " + MAX_AGE + ").";
    }

    const age = Number(trimmed); // convert the text to a number first

    if (Number.isNaN(age)) {
        return "Age must be a number.";
    }

    if (age < MIN_AGE || age > MAX_AGE) {
        return (
            "Age must be between " + MIN_AGE + " and " + MAX_AGE + " years."
        );
    }

    return "";
}

function validateDate(value) {
    if (value === "") {
        return "Please choose your preferred start date.";
    }

    const chosenDate = new Date(value + "T00:00:00");

    if (Number.isNaN(chosenDate.getTime())) {
        return "That date could not be read.";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (chosenDate.getTime() < today.getTime()) {
        return (
            "Please choose today (" + chainingDateToInputValue(today) + ") or a later date."
        );
    }

    return "";
}

function validateCourse(value) {
    if (value === "") {
        return "Please choose the course you want.";
    }

    return "";
}

function validateMode() {
    const checked = form.querySelector('input[name="mode"]:checked');

    if (!checked) {
        return "Choose on-campus or online classes.";
    }

    return "";
}

function validateExtras() {
    const boxes = form.querySelectorAll('input[name="extras"]:checked');

    if (boxes.length === 0) {
        return "Please tick at least one extra.";
    }

    return "";
}

/* ---------- 4. Course list from data.js --------------------------------- */

function populateCourses() {
    for (let index = 0; index < COURSES.length; index++) {
        const course = COURSES[index];
        const option = document.createElement("option");
        option.value = course.id;
        option.textContent =
            course.name + " - " + formatFee(course.price);
        courseSelect.appendChild(option);
    }

    const coursesError = document.getElementById("courseSelectError");
    if (coursesError) {
        coursesError.textContent = "";
    }
}

function formatFee(amount) {
    return "PKR " + amount.toLocaleString("en-PK");
}

function findCourseById(id) {
    const matches = COURSES.filter(function (course) {
        return course.id === id;
    });

    if (matches.length === 0) {
        return null;
    }

    return matches[0];
}

/* ---------- 5. Comment counter ------------------------------------------ */

function updateCounter() {
    const used = commentsInput.value.length;
    commentCount.textContent = used + " / " + COMMENT_LIMIT;

    if (used >= COMMENT_LIMIT - 20) {
        commentCount.classList.add("counter--limit");
    } else {
        commentCount.classList.remove("counter--limit");
    }
}

/* ---------- 6. Confirmation summary ------------------------------------- */

function collectExtras() {
    const checked = form.querySelectorAll('input[name="extras"]:checked');
    const names = [];

    for (let index = 0; index < checked.length; index++) {
        names.push(checked[index].value);
    }

    return names;
}

function addDetail(label, value) {
    const term = document.createElement("dt");
    term.textContent = label;

    const detail = document.createElement("dd");
    detail.textContent = value;

    confirmDetails.appendChild(term);
    confirmDetails.appendChild(detail);
}

function buildConfirmation() {
    const selectedCourse = findCourseById(courseSelect.value);
    const modeInput = form.querySelector('input[name="mode"]:checked');
    const extras = collectExtras();
    const commentText = commentsInput.value.trim();

    confirmDetails.textContent = "";

    addDetail("Name", fullNameInput.value.trim());
    addDetail("Email", emailInput.value.trim());
    addDetail("Age", ageInput.value.trim());
    addDetail("Preferred date", dateInput.value);
    addDetail(
        "Course",
        selectedCourse
            ? selectedCourse.name + " (" + selectedCourse.category + ")"
            : "Not chosen",
    );
    addDetail("Class mode", modeInput ? modeInput.value : "Not chosen");
    addDetail("Extras", extras.join(", "));
    addDetail(
        "Comments",
        commentText === "" ? "No comments added" : commentText,
    );
    addDetail("Request time", new Date().toLocaleString());

    confirmMessage.textContent =
        "Thank you, " +
        fullNameInput.value.trim() +
        ". Your registration request has been checked and accepted here in the browser.";
}

/* ---------- 7. Submit ---------------------------------------------------- */

function handleSubmit(event) {
    event.preventDefault(); // stop the page from reloading

    const results = {
        fullName: validateName(fullNameInput.value),
        email: validateEmail(emailInput.value),
        age: validateAge(ageInput.value),
        preferredDate: validateDate(dateInput.value),
        courseSelect: validateCourse(courseSelect.value),
        extras: validateExtras(),
    };

    const modeMessage = validateMode();
    document.getElementById("modeError").textContent = modeMessage;

    let isValid = modeMessage === "";
    let firstInvalidField = null;

    for (const fieldId in results) {
        const ok = setError(fieldId, results[fieldId]);

        if (!ok && firstInvalidField === null) {
            firstInvalidField = fieldId;
        }

        if (!ok) {
            isValid = false;
        }
    }

    confirmation.hidden = true;

    if (!isValid) {
        console.warn("Registration blocked by validation.");
        const control = document.getElementById(firstInvalidField);
        if (control) {
            control.focus();
        }
        return;
    }

    buildConfirmation();
    confirmation.hidden = false;
    confirmation.scrollIntoView({ behavior: "smooth", block: "start" });
    console.log("Registration request accepted:", fullNameInput.value.trim());
}

/* ---------- 8. Reset ----------------------------------------------------- */

function handleReset() {
    clearErrors();
    confirmation.hidden = true;
    confirmDetails.textContent = "";
    confirmMessage.textContent = "";

    // The browser clears the fields after this event, so sync on the next tick
    window.setTimeout(function () {
        updateCounter();
        dateInput.setAttribute("aria-invalid", "false");
    }, 0);
}

/* ---------- 9. Start ----------------------------------------------------- */

function startForm() {
    populateCourses();

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dateInput.min = chainingDateToInputValue(today);

    updateCounter();

    form.addEventListener("submit", handleSubmit);
    form.addEventListener("reset", handleReset);

    commentsInput.addEventListener("input", updateCounter);
    commentsInput.addEventListener("keyup", updateCounter);

    fullNameInput.addEventListener("blur", function () {
        setError("fullName", validateName(fullNameInput.value));
    });

    emailInput.addEventListener("blur", function () {
        setError("email", validateEmail(emailInput.value));
    });

    ageInput.addEventListener("change", function () {
        setError("age", validateAge(ageInput.value));
    });

    dateInput.addEventListener("change", function () {
        setError("preferredDate", validateDate(dateInput.value));
    });

    courseSelect.addEventListener("change", function () {
        setError("courseSelect", validateCourse(courseSelect.value));
    });

    console.log("Registration form ready with " + COURSES.length + " courses.");
}

startForm();
