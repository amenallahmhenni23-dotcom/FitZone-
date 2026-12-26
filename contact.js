const contactForm = document.querySelector("#contact-form");
const nameInput = document.querySelector("#name");
const emailInput = document.querySelector("#email");
const messageInput = document.querySelector("#message");
const nameError = document.querySelector("#name-error");
const emailError = document.querySelector("#email-error");
const messageError = document.querySelector("#message-error");
const statusBox = document.querySelector("#form-status");

const MIN_NAME_LENGTH = 2;
const MIN_MESSAGE_LENGTH = 20;
const MAX_MESSAGE_LENGTH = 500;

function setInvalid(input, errorBox, message) {
  errorBox.textContent = message;
  input.classList.add("invalid");
  input.classList.remove("valid");
  input.setAttribute("aria-invalid", "true");
}

function setValid(input, errorBox) {
  errorBox.textContent = "";
  input.classList.remove("invalid");
  input.classList.add("valid");
  input.removeAttribute("aria-invalid");
}

function resetFieldStates() {
  const fields = [nameInput, emailInput, messageInput];
  for (let i = 0; i < fields.length; i++) {
    fields[i].classList.remove("valid", "invalid");
    fields[i].removeAttribute("aria-invalid");
  }
}

function hasOnlyNameCharacters(name) {
  return /^[A-Za-zÀ-ÿ' -]+$/.test(name);
}

function isValidEmailShape(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function validateName() {
  const value = nameInput.value.trim();

  if (value === "") {
    setInvalid(nameInput, nameError, "Please enter your name.");
    return false;
  }
  if (value.length < MIN_NAME_LENGTH) {
    setInvalid(nameInput, nameError, "Your name must have at least 2 characters.");
    return false;
  }
  if (!hasOnlyNameCharacters(value)) {
    setInvalid(nameInput, nameError, "Use letters only, with no numbers or symbols.");
    return false;
  }

  setValid(nameInput, nameError);
  return true;
}

function validateEmail() {
  const value = emailInput.value.trim();

  if (value === "") {
    setInvalid(emailInput, emailError, "Please enter your email address.");
    return false;
  }
  if (!isValidEmailShape(value)) {
    setInvalid(emailInput, emailError, "Enter a valid email, like name@example.com.");
    return false;
  }

  setValid(emailInput, emailError);
  return true;
}

function validateMessage() {
  const value = messageInput.value.trim();

  if (value === "") {
    setInvalid(messageInput, messageError, "Please write your message.");
    return false;
  }
  if (value.length < MIN_MESSAGE_LENGTH) {
    setInvalid(messageInput, messageError, "Your message needs at least 20 characters.");
    return false;
  }
  if (value.length > MAX_MESSAGE_LENGTH) {
    setInvalid(messageInput, messageError, "Your message is too long (500 characters maximum).");
    return false;
  }

  setValid(messageInput, messageError);
  return true;
}

function handleSubmit(event) {
  event.preventDefault();
  statusBox.textContent = "";

  const nameOk = validateName();
  const emailOk = validateEmail();
  const messageOk = validateMessage();

  if (nameOk && emailOk && messageOk) {
    statusBox.textContent = "Thank you! Your inquiry has been sent. We will reply by email.";
    contactForm.reset();
    resetFieldStates();
    return;
  }

  const firstInvalid = contactForm.querySelector(".invalid");
  if (firstInvalid) {
    firstInvalid.focus();
  }
}

nameInput.addEventListener("blur", validateName);
emailInput.addEventListener("blur", validateEmail);
messageInput.addEventListener("blur", validateMessage);
contactForm.addEventListener("submit", handleSubmit);