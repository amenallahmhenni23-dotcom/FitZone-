const planForm = document.querySelector("#plan-form");
const goalSelect = document.querySelector("#goal");
const daysInput = document.querySelector("#days");
const resultSection = document.querySelector("#result");
const planOutput = document.querySelector("#plan-output");
const membershipText = document.querySelector("#membership-text");

const errorBoxes = {
  goal: document.querySelector("#goal-error"),
  level: document.querySelector("#level-error"),
  days: document.querySelector("#days-error"),
  place: document.querySelector("#place-error")
};

const MIN_DAYS = 1;
const MAX_DAYS = 7;

const exercises = {
  home: {
    upper: ["Push-ups", "Chair tricep dips", "Pike push-ups", "Backpack rows"],
    lower: ["Bodyweight squats", "Glute bridges", "Walking lunges", "Calf raises"],
    core: ["Plank", "Dead bug", "Bicycle crunches", "Leg raises"],
    cardio: ["Jumping jacks", "High knees", "Burpees", "Skater hops"],
    mobility: ["Cat-cow stretch", "Hip flexor stretch", "Child's pose", "Shoulder circles"]
  },
  gym: {
    upper: ["Lat pulldown", "Seated chest press", "Shoulder press", "Cable row"],
    lower: ["Leg press", "Goblet squat", "Romanian deadlift", "Leg curl"],
    core: ["Machine ab crunch", "Cable woodchop", "Hanging knee raises", "Gym plank"],
    cardio: ["Treadmill intervals", "Stationary bike", "Rowing machine", "Elliptical"],
    mobility: ["Foam rolling", "Hamstring stretch", "Hip opener stretch", "Thoracic rotation"]
  }
};

const goalFocus = {
  "lose-weight": ["cardio", "lower", "upper", "core", "cardio", "lower", "mobility"],
  "build-muscle": ["upper", "lower", "core", "upper", "lower", "core", "mobility"],
  "endurance": ["cardio", "lower", "cardio", "core", "cardio", "upper", "mobility"],
  "flexibility": ["mobility", "core", "mobility", "lower", "mobility", "upper", "mobility"]
};

const focusLabels = {
  upper: "Upper body",
  lower: "Lower body",
  core: "Core",
  cardio: "Cardio",
  mobility: "Mobility and stretching"
};

const memberships = {
  Basic: 19,
  Plus: 39,
  Premium: 59
};

function getCheckedValue(name) {
  const checked = document.querySelector('input[name="' + name + '"]:checked');
  return checked ? checked.value : "";
}

function setError(key, message, input) {
  errorBoxes[key].textContent = message;
  if (input) {
    input.classList.add("invalid");
    input.setAttribute("aria-invalid", "true");
  }
}

function clearError(key, input) {
  errorBoxes[key].textContent = "";
  if (input) {
    input.classList.remove("invalid");
    input.removeAttribute("aria-invalid");
  }
}

function validateGoal() {
  if (goalSelect.value === "") {
    setError("goal", "Please choose your goal.", goalSelect);
    return false;
  }
  clearError("goal", goalSelect);
  return true;
}

function validateLevel() {
  if (getCheckedValue("level") === "") {
    setError("level", "Please choose your level.");
    return false;
  }
  clearError("level");
  return true;
}

function validateDays() {
  const value = daysInput.value.trim();
  const number = Number(value);

  if (value === "") {
    setError("days", "Please enter how many days you can train.", daysInput);
    return false;
  }
  if (!Number.isInteger(number) || number < MIN_DAYS || number > MAX_DAYS) {
    setError("days", "Enter a whole number from 1 to 7.", daysInput);
    return false;
  }
  clearError("days", daysInput);
  return true;
}

function validatePlace() {
  if (getCheckedValue("place") === "") {
    setError("place", "Please choose where you train.");
    return false;
  }
  clearError("place");
  return true;
}

function getExerciseCount(level) {
  if (level === "beginner") {
    return 2;
  } else if (level === "intermediate") {
    return 3;
  } else {
    return 4;
  }
}

function getSetsReps(level) {
  if (level === "beginner") {
    return "2 sets of 10 reps";
  } else if (level === "intermediate") {
    return "3 sets of 12 reps";
  } else {
    return "4 sets of 12 reps";
  }
}

function buildPlan(goal, level, days, place) {
  const plan = [];
  const focusList = goalFocus[goal];
  const count = getExerciseCount(level);

  for (let i = 0; i < days; i++) {
    const focus = focusList[i];
    const dayExercises = exercises[place][focus].slice(0, count);

    plan.push({
      title: "Day " + (i + 1) + ": " + focusLabels[focus],
      list: dayExercises
    });
  }

  return plan;
}

function recommendMembership(days, place) {
  if (days >= 5) {
    return "Premium";
  } else if (days >= 3 || place === "gym") {
    return "Plus";
  } else {
    return "Basic";
  }
}

function createDayCard(day, setsReps) {
  const card = document.createElement("article");

  const title = document.createElement("h3");
  title.textContent = day.title;
  card.appendChild(title);

  const info = document.createElement("p");
  info.textContent = setsReps + " each";
  card.appendChild(info);

  const list = document.createElement("ul");
  for (let i = 0; i < day.list.length; i++) {
    const item = document.createElement("li");
    item.textContent = day.list[i];
    list.appendChild(item);
  }
  card.appendChild(list);

  return card;
}

function renderPlan(plan, setsReps) {
  planOutput.textContent = "";

  for (let i = 0; i < plan.length; i++) {
    planOutput.appendChild(createDayCard(plan[i], setsReps));
  }
}

function renderMembership(days, place) {
  const name = recommendMembership(days, place);
  const placeLabel = place === "gym" ? "gym" : "home";

  membershipText.textContent =
    "For " + days + " days per week at the " + placeLabel + ", we recommend " +
    name + " ($" + memberships[name] + " per month).";
}

function handleSubmit(event) {
  event.preventDefault();

  const goalOk = validateGoal();
  const levelOk = validateLevel();
  const daysOk = validateDays();
  const placeOk = validatePlace();

  if (!(goalOk && levelOk && daysOk && placeOk)) {
    resultSection.hidden = true;
    return;
  }

  const goal = goalSelect.value;
  const level = getCheckedValue("level");
  const days = Number(daysInput.value);
  const place = getCheckedValue("place");

  const plan = buildPlan(goal, level, days, place);
  renderPlan(plan, getSetsReps(level));
  renderMembership(days, place);

  resultSection.hidden = false;
  resultSection.focus();
}

goalSelect.addEventListener("change", validateGoal);
daysInput.addEventListener("blur", validateDays);
planForm.addEventListener("submit", handleSubmit);