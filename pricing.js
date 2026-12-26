const calcForm = document.querySelector("#calc-form");
const planSelect = document.querySelector("#calc-plan");
const durationSelect = document.querySelector("#calc-duration");
const subtotalOutput = document.querySelector("#out-subtotal");
const discountOutput = document.querySelector("#out-discount");
const vatOutput = document.querySelector("#out-vat");
const totalOutput = document.querySelector("#out-total");

const VAT_RATE = 0.19;
const DISCOUNT_RATE = 0.10;
const DISCOUNT_MIN_MONTHS = 6;

function getDiscountRate(months) {
  if (months >= DISCOUNT_MIN_MONTHS) {
    return DISCOUNT_RATE;
  }
  return 0;
}

function getAddonsTotal() {
  const checked = document.querySelectorAll('input[name="addons"]:checked');
  let total = 0;

  for (let i = 0; i < checked.length; i++) {
    total += Number(checked[i].value);
  }

  return total;
}

function calculateTotals(monthlyPrice, months) {
  const subtotal = monthlyPrice * months;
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
  const planPrice = Number(planSelect.value);
  const months = Number(durationSelect.value);
  const monthlyPrice = planPrice + getAddonsTotal();

  const totals = calculateTotals(monthlyPrice, months);

  subtotalOutput.textContent = formatMoney(totals.subtotal);
  discountOutput.textContent = "-" + formatMoney(totals.discount);
  vatOutput.textContent = formatMoney(totals.vat);
  totalOutput.textContent = formatMoney(totals.total);
}

calcForm.addEventListener("change", updateSummary);
calcForm.addEventListener("submit", function (event) {
  event.preventDefault();
});
updateSummary();