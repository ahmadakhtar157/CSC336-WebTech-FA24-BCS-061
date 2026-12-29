// Drill 3: Real-time Email Validator using a regular expression
document.addEventListener("DOMContentLoaded", () => {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  const emailInput = document.getElementById("email-input");
  const msgEl = document.getElementById("validation-msg");

  emailInput.addEventListener("input", () => {
    const value = emailInput.value.trim();

    emailInput.classList.remove("valid", "invalid");
    msgEl.classList.remove("show", "valid", "invalid");

    if (value.length === 0) {
      msgEl.textContent = "";
      return;
    }

    if (emailRegex.test(value)) {
      emailInput.classList.add("valid");
      msgEl.classList.add("show", "valid");
      msgEl.textContent = "\u2713 Valid email address";
    } else {
      emailInput.classList.add("invalid");
      msgEl.classList.add("show", "invalid");
      msgEl.textContent = "\u2717 Please enter a valid email address (e.g. name@domain.com)";
    }
  });
});
