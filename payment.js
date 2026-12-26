const payForm = document.querySelector("#pay-form");
const durationSelect = document.querySelector("#pay-duration");
const nameInput = document.querySelector("#pay-name");
const emailInput = document.querySelector("#pay-email");
const cardInput = document.querySelector("#pay-card");
const expiryInput = document.querySelector("#pay-expiry");
const cvcInput = document.querySelector("#pay-cvc");
const statusBox = document.querySelector("#pay-status");

const subtotalOutput = document.querySelector("#pay-subtotal");
const discountOutput = document.querySelector("#pay-discount");
const vatOutput = document.querySelector("#pay-vat");
const totalOutput = document.querySelector("#pay-total");

const errorBoxes = {
  name: document.querySelector("#pay-name-error"),
  email: document.querySelector("#pay-email-error"),
  card: document.querySelector("#pay-card-error"),
  expiry: document.querySelector("#pay-expiry-error"),
  cvc: document.querySelector("#pay-cvc-error")
};

const PREMIUM_PRICE = 59;
const VAT_RATE = 0.19;
const DISCOUNT_RATE = 0.10;
const DISCOUNT_MIN_MONTHS = 6;
const CARD_LENGTH = 16;

/* ----- Order summary ----- */

function getDiscountRate(months) {
  if (months >= DISCOUNT_MIN_MONTHS) {
    return DISCOUNT_RATE;
  }
  return 0;
}

function calculateTotals(months) {
  const subtotal = PREMIUM_PRICE * months;
  const discount = subtotal * getDiscountRate(months);
  const afterDiscount = subtotal - discount;
  const vat = afterDiscount * VAT_RATE;
  const total = afterDiscount + vat;

  return { subtotal: subtotal, discount: discount, vat: vat, total: total };
}

function formatMoney(amount) {
  return "$" + amount.toFixed(2);
}

function updateSummary() {
  const months = Number(durationSelect.value);
  const totals = calculateTotals(months);

  subtotalOutput.textContent = formatMoney(totals.subtotal);
  discountOutput.textContent = "-" + formatMoney(totals.discount);
  vatOutput.textContent = formatMoney(totals.vat);
  totalOutput.textContent = formatMoney(totals.total);
}

/* ----- Field state helpers ----- */

function setInvalid(key, input, message) {
  errorBoxes[key].textContent = message;
  input.classList.add("invalid");
  input.classList.remove("valid");
  input.setAttribute("aria-invalid", "true");
}

function setValid(key, input) {
  errorBoxes[key].textContent = "";
  input.classList.remove("invalid");
  input.classList.add("valid");
  input.removeAttribute("aria-invalid");
}

function resetFieldStates() {
  const fields = [nameInput, emailInput, cardInput, expiryInput, cvcInput];

  for (let i = 0; i < fields.length; i++) {
    fields[i].classList.remove("valid", "invalid");
    fields[i].removeAttribute("aria-invalid");
  }
}

/* ----- Rule helpers ----- */

function isValidEmailShape(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function getDigitsOnly(text) {
  return text.replace(/\s+/g, "");
}

function passesLuhnCheck(digits) {
  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

function isExpired(month, year) {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;

  if (year < currentYear) {
    return true;
  }
  return year === currentYear && month < currentMonth;
}

/* ----- Validators ----- */

function validateName() {
  const value = nameInput.value.trim();

  if (value === "") {
    setInvalid("name", nameInput, "Please enter the name on the card.");
    return false;
  }
  if (value.length < 2) {
    setInvalid("name", nameInput, "The name must have at least 2 characters.");
    return false;
  }

  setValid("name", nameInput);
  return true;
}

function validateEmail() {
  const value = emailInput.value.trim();

  if (value === "") {
    setInvalid("email", emailInput, "Please enter your email address.");
    return false;
  }
  if (!isValidEmailShape(value)) {
    setInvalid("email", emailInput, "Enter a valid email, like name@example.com.");
    return false;
  }

  setValid("email", emailInput);
  return true;
}

function validateCard() {
  const digits = getDigitsOnly(cardInput.value);

  if (digits === "") {
    setInvalid("card", cardInput, "Please enter the card number.");
    return false;
  }
  if (!/^\d+$/.test(digits)) {
    setInvalid("card", cardInput, "Use digits only.");
    return false;
  }
  if (digits.length !== CARD_LENGTH) {
    setInvalid("card", cardInput, "The card number must have 16 digits.");
    return false;
  }
  if (!passesLuhnCheck(digits)) {
    setInvalid("card", cardInput, "This card number is not valid. Check for a typo.");
    return false;
  }

  setValid("card", cardInput);
  return true;
}

function validateExpiry() {
  const value = expiryInput.value.trim();

  if (value === "") {
    setInvalid("expiry", expiryInput, "Please enter the expiry date.");
    return false;
  }
  if (!/^\d{2}\/\d{2}$/.test(value)) {
    setInvalid("expiry", expiryInput, "Use the format MM/YY, for example 08/29.");
    return false;
  }

  const month = Number(value.slice(0, 2));
  const year = 2000 + Number(value.slice(3, 5));

  if (month < 1 || month > 12) {
    setInvalid("expiry", expiryInput, "The month must be between 01 and 12.");
    return false;
  }
  if (isExpired(month, year)) {
    setInvalid("expiry", expiryInput, "This card has expired.");
    return false;
  }

  setValid("expiry", expiryInput);
  return true;
}

function validateCvc() {
  const value = cvcInput.value.trim();

  if (value === "") {
    setInvalid("cvc", cvcInput, "Please enter the security code.");
    return false;
  }
  if (!/^\d{3}$/.test(value)) {
    setInvalid("cvc", cvcInput, "The security code has exactly 3 digits.");
    return false;
  }

  setValid("cvc", cvcInput);
  return true;
}

/* ----- Submit ----- */

function createReference() {
  return "FZ-" + Math.floor(100000 + Math.random() * 900000);
}

function handleSubmit(event) {
  event.preventDefault();
  statusBox.textContent = "";

  const nameOk = validateName();
  const emailOk = validateEmail();
  const cardOk = validateCard();
  const expiryOk = validateExpiry();
  const cvcOk = validateCvc();

  if (!(nameOk && emailOk && cardOk && expiryOk && cvcOk)) {
    const firstInvalid = payForm.querySelector(".invalid");
    if (firstInvalid) {
      firstInvalid.focus();
    }
    return;
  }

  const months = Number(durationSelect.value);
  const total = formatMoney(calculateTotals(months).total);

  statusBox.textContent =
    "Demo payment of " + total + " accepted. Reference " + createReference() +
    ". No real money was taken.";

  payForm.reset();
  resetFieldStates();
}

durationSelect.addEventListener("change", updateSummary);
nameInput.addEventListener("blur", validateName);
emailInput.addEventListener("blur", validateEmail);
cardInput.addEventListener("blur", validateCard);
expiryInput.addEventListener("blur", validateExpiry);
cvcInput.addEventListener("blur", validateCvc);
payForm.addEventListener("submit", handleSubmit);
updateSummary();