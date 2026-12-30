// ---------- Variables ----------
const canteenName = "RGUKT Canteen";   // const: fixed, global scope
const GST_RATE = 0.05;
let cart = [];                         // let: changes as you order
var customerName = "Guest";            // var: legacy style
const foods = [
  { id: 1, name: "Veg Fried Rice", price: 80, type: "meal" },
  { id: 2, name: "Chicken Biryani", price: 150, type: "meal" },
  { id: 3, name: "Masala Dosa", price: 60, type: "snack" },
  { id: 4, name: "Sandwich", price: 50, type: "snack" },
  { id: 5, name: "Fresh Juice", price: 40, type: "drink" }
];

const $ = (id) => document.getElementById(id);
const popup = window.popup || {          // alert, confirm, prompt boxes
  alert: (m) => alert(m), confirm: (m) => confirm(m), prompt: (m, d) => prompt(m, d)
};
let toastTimer;
function toast(text) {
  $("toast").textContent = text;
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").hidden = true, 3000);
}

// ---------- Functions ----------
function calculateTotal(price, quantity) { return price * quantity; }  // declaration
const calculateGST = function (amount) { return amount * GST_RATE; };  // expression
const calculateDiscount = (amount) => amount >= 300 ? amount * 0.10 : 0; // arrow
function welcome() { $("welcome").textContent = `Welcome to ${canteenName}`; } // no params, no return


// ---------- Menu and cart ----------
foods.forEach((food) => {
  const card = document.createElement("div");
  card.className = "card";
  card.dataset.type = food.type;
  card.innerHTML = `<b>${food.name}</b><br>₹${food.price}<br><button id="add${food.id}">Add to Cart</button>`;
  card.querySelector("button").addEventListener("click", () => addToCart(food.id, 1));
  card.addEventListener("dblclick", () => $("details").textContent = `${food.name}: ${food.type}, ₹${food.price}`);
  card.addEventListener("mouseover", () => card.classList.add("highlight"));
  card.addEventListener("mouseout", () => card.classList.remove("highlight"));
  $("foodList").appendChild(card);
});

if (window.VanillaTilt) {                  // Vanilla Tilt.js: 3D food cards
  VanillaTilt.init(document.querySelectorAll(".card"), {
    max: 15, speed: 400, scale: 1.05, glare: true, "max-glare": 0.35
  });
}

function addToCart(id, quantity) {        // function with parameters
  const line = cart.find((c) => c.id === id);
  if (line) line.quantity += quantity;
  else cart.push({ ...foods.find((f) => f.id === id), quantity });
  $("cart").dispatchEvent(new Event("itemAdded"));
  toast(`${foods.find((f) => f.id === id).name} added to cart`);  // dispatchEvent
}

function getBill() {
  const subtotal = cart.reduce((sum, c) => sum + calculateTotal(c.price, c.quantity), 0);
  const discount = calculateDiscount(subtotal);
  const gst = calculateGST(subtotal - discount);
  return { subtotal, discount, gst, total: subtotal - discount + gst };
}

let shownTotal = 0;                        // last amount on screen
function renderCart() {
  $("cart").innerHTML = cart.length ? cart.map((c) => `
    <div class="row">
      <span>${c.name} (₹${c.price})</span>
      <span>
        <button data-id="${c.id}" data-step="-1">−</button>
        <input type="number" min="1" value="${c.quantity}" data-id="${c.id}">
        <button data-id="${c.id}" data-step="1">+</button>
        = ₹${calculateTotal(c.price, c.quantity)}
        <button data-id="${c.id}" data-step="remove">Remove</button>
      </span>
    </div>`).join("") : "Your cart is empty. Add an item above.";
  const b = getBill();
  $("count").textContent = cart.reduce((n, c) => n + c.quantity, 0);
  if (b.subtotal > 0 && b.subtotal < 300) {
    const short = 300 - b.subtotal;                 // block scope
    var offer = `Add ₹${short} more to get 10% off.`; // var: function scope
  }
  $("bill").innerHTML = `<p>Subtotal: ₹${b.subtotal.toFixed(2)}<br>
    Discount (10% from ₹300): −₹${b.discount.toFixed(2)}<br>
    GST (5%): ₹${b.gst.toFixed(2)}<br><b>Final bill: ₹<span id="total">${b.total.toFixed(2)}</span></b></p>${offer ? `<p class="offer">${offer}</p>` : ""}`;
  if (window.countUp) {                     // CountUp.js: rolling bill amount
    new countUp.CountUp($("total"), b.total, { startVal: shownTotal, decimalPlaces: 2, duration: 1 }).start();
    shownTotal = b.total;
  }
}
$("cart").addEventListener("itemAdded", renderCart);  // custom-named event

$("cart").addEventListener("click", (e) => {
  const { id, step } = e.target.dataset;
  if (!step) return;
  const line = cart.find((c) => c.id === Number(id));
  if (step !== "remove") line.quantity += Number(step);
  if (step === "remove" || line.quantity < 1) cart = cart.filter((c) => c !== line);
  renderCart();
});
$("cart").addEventListener("change", (e) => {          // change event
  const line = cart.find((c) => c.id === Number(e.target.dataset.id));
  line.quantity = Math.max(1, Math.floor(Number(e.target.value)) || 1);
  renderCart();
});

function filterFood() {
  const text = $("search").value.toLowerCase();
  const type = $("category").value;
  document.querySelectorAll(".card").forEach((card) => {
    const nameOk = card.querySelector("b").textContent.toLowerCase().includes(text);
    card.hidden = !(nameOk && (type === "all" || card.dataset.type === type));
  });
}
$("search").addEventListener("input", filterFood);
$("search").addEventListener("keyup", filterFood);
$("category").addEventListener("change", filterFood);

// ---------- Mouse, keyboard, form and window events ----------
$("home").addEventListener("mousemove", (e) => {
  const box = $("home").getBoundingClientRect();
  $("home").style.setProperty("--x", `${e.clientX - box.left}px`);
  $("home").style.setProperty("--y", `${e.clientY - box.top}px`);
});
document.addEventListener("mousedown", (e) => e.target.closest("button")?.classList.add("pressed"));
document.addEventListener("mouseup", () =>
  document.querySelectorAll(".pressed").forEach((b) => b.classList.remove("pressed")));
document.addEventListener("keydown", (e) => {
  const typing = e.target.matches("input, select");
  if (e.key === "/" && !typing) { e.preventDefault(); $("search").focus(); }
  if (e.key === "Escape") { $("search").value = ""; filterFood(); }
});
document.addEventListener("keyup", (e) => console.log(`keyup: ${e.key}`));

const nameInput = $("custInput");
nameInput.addEventListener("focus", () => nameInput.classList.add("focused"));
nameInput.addEventListener("blur", () => nameInput.classList.remove("focused"));
$("orderForm").addEventListener("submit", (e) => {
  e.preventDefault();                                  // stop page reload
  placeOrder();
});

window.addEventListener("load", () => console.log("Page fully loaded"));
window.addEventListener("resize", () => console.log(`Width: ${window.innerWidth}`));
window.addEventListener("scroll", () => $("topBtn").hidden = window.scrollY < 300);
$("topBtn").onclick = () => window.scrollTo({ top: 0 });                 // DOM property

// ---------- Event handling and triggers ----------
function showMessage() {                               // inline handler
  popup.alert("Add dishes to your cart, enter your name, then place the order.");
}
function firstItemTip() {                              // runs once, then removed
  setTimeout(() => toast("Orders of ₹300 or more get 10% off"), 3100);
  $("cart").removeEventListener("itemAdded", firstItemTip);
}
$("cart").addEventListener("itemAdded", firstItemTip);
$("specialBtn").onclick = () => $("add1").click();     // trigger a click from code

document.addEventListener("orderPlaced", (e) =>        // custom event
  toast(`Order #${e.detail.orderId} placed`));
function announceOrder() {
  const orderId = Math.floor(Math.random() * 900) + 100;
  document.dispatchEvent(new CustomEvent("orderPlaced", { detail: { orderId } }));
  return orderId;
}

// ---------- Popups and ordering ----------
async function askName() {
  let name = nameInput.value.trim();
  if (!name) name = (await popup.prompt("Enter your name:", ""))?.trim();
  nameInput.classList.toggle("invalid", !name);
  if (!name) return false;                             // cancelled or empty
  customerName = nameInput.value = name;
  return true;
}
let ordering = false;
async function placeOrder() {
  if (ordering) return;
  ordering = true;
  if (!cart.length) await popup.alert("Your cart is empty. Add an item first.");
  else if (await askName() &&
      await popup.confirm(`${customerName}, place this order for ₹${getBill().total.toFixed(2)}?`)) {
    const id = announceOrder();
    cart = [];
    renderCart();
    await popup.alert(`Order #${id} placed successfully! Thank you, ${customerName}.`);
  }
  ordering = false;
}

// ---------- IIFE: start the app ----------
document.addEventListener("DOMContentLoaded", () => console.log("Page is ready"));
(function () {
  welcome();
  if (window.Typed) {                       // Typed.js: animated banner messages
    new Typed("#welcome", {
      strings: [`Welcome to ${canteenName}!`, "Order your favourite food!", "Fresh food, happy campus!"],
      typeSpeed: 55, backSpeed: 30, backDelay: 1500, loop: true
    });
    $("welcome").textContent = "";
  }
  renderCart();
  console.log("Canteen Application Initialized");
})();
