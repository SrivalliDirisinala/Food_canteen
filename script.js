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
function show(id, text) {              // prints on page and in console
  $(id).textContent += text + "\n";
  console.log(text);
}

// ---------- Scope ----------
$("scopeBtn").addEventListener("click", function () {
  $("scopeOut").textContent = "";
  const item = "Masala Dosa", price = 60;  // function scope
  let quantity = 2;
  quantity = 3;                             // let can be reassigned
  var note = "first";
  var note = "redeclared";                  // var can be redeclared
  show("scopeOut", `Global: ${canteenName}`);
  show("scopeOut", `Function: ${item} x ${quantity} = ₹${price * quantity}; var: ${note}`);
  if (true) {
    const discount = 10;                    // block scope
    show("scopeOut", `Block: discount ₹${discount}`);
  }
  show("scopeOut", `Outside block, discount is ${typeof discount}`);
  function inner() {                        // lexical scope
    show("scopeOut", `Lexical: inner() reads ${item}`);
  }
  inner();
});

// ---------- Functions ----------
function calculateTotal(price, quantity) { return price * quantity; }  // declaration
const calculateGST = function (amount) { return amount * GST_RATE; };  // expression
const calculateDiscount = (amount) => amount >= 300 ? amount * 0.10 : 0; // arrow
function welcome() { $("welcome").textContent = `Welcome to ${canteenName}`; } // no params, no return

$("declBtn").onclick = () => show("funcOut", `Total of 2 x ₹100 = ₹${calculateTotal(100, 2)}`);
$("exprBtn").onclick = () => show("funcOut", `GST on ₹500 = ₹${calculateGST(500)}`);
$("arrowBtn").onclick = () => show("funcOut", `Discount on ₹500 = ₹${calculateDiscount(500)}`);
$("anonBtn").addEventListener("click", function () { show("funcOut", "Anonymous function ran"); });
$("iifeBtn").onclick = () => (function () { show("funcOut", "IIFE ran immediately"); })();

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

function addToCart(id, quantity) {        // function with parameters
  const line = cart.find((c) => c.id === id);
  if (line) line.quantity += quantity;
  else cart.push({ ...foods.find((f) => f.id === id), quantity });
  $("cart").dispatchEvent(new Event("itemAdded"));  // dispatchEvent
}

function getBill() {
  const subtotal = cart.reduce((sum, c) => sum + calculateTotal(c.price, c.quantity), 0);
  const discount = calculateDiscount(subtotal);
  const gst = calculateGST(subtotal - discount);
  return { subtotal, discount, gst, total: subtotal - discount + gst };
}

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
  $("bill").innerHTML = `<p>Subtotal: ₹${b.subtotal.toFixed(2)}<br>
    Discount (10% from ₹300): −₹${b.discount.toFixed(2)}<br>
    GST (5%): ₹${b.gst.toFixed(2)}<br><b>Final bill: ₹${b.total.toFixed(2)}</b></p>`;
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

// ---------- Events ----------
const pad = $("pad");
["click", "dblclick", "mouseover", "mouseout", "mousedown", "mouseup"].forEach((type) =>
  pad.addEventListener(type, () => show("eventOut", `Mouse: ${type}`)));
pad.addEventListener("mousemove", (e) => pad.textContent = `Pointer: ${e.clientX}, ${e.clientY}`);
document.addEventListener("mousedown", (e) => e.target.closest("button")?.classList.add("pressed"));
document.addEventListener("mouseup", () =>
  document.querySelectorAll(".pressed").forEach((b) => b.classList.remove("pressed")));

document.addEventListener("keydown", (e) => show("eventOut", `keydown: ${e.key}`));
document.addEventListener("keyup", (e) => console.log(`keyup: ${e.key}`));

const nameInput = $("custInput");
nameInput.addEventListener("focus", () => nameInput.classList.add("focused"));
nameInput.addEventListener("blur", () => {
  nameInput.classList.remove("focused");
  nameInput.classList.toggle("invalid", !nameInput.value.trim());
});
$("orderForm").addEventListener("submit", (e) => {
  e.preventDefault();                                  // stop page reload
  if (nameInput.value.trim()) customerName = nameInput.value.trim();
  placeOrder();
});

$("mouseBtn").onclick = () => pad.click();
$("keyBtn").onclick = () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
$("formBtn").onclick = () => nameInput.focus();

window.addEventListener("load", () => console.log("Page fully loaded"));
window.addEventListener("resize", () => console.log(`Width: ${window.innerWidth}`));
window.addEventListener("scroll", () => $("topBtn").hidden = window.scrollY < 300);
$("topBtn").onclick = () => window.scrollTo({ top: 0 });

// ---------- Event handling and triggers ----------
function showMessage() { show("triggerOut", "Inline handler ran"); }
$("propBtn").onclick = function () { show("triggerOut", "DOM property handler ran"); };
function listenerMessage() { show("triggerOut", "addEventListener handler ran"); }
$("listenBtn").addEventListener("click", listenerMessage);
$("removeBtn").onclick = () => {
  $("listenBtn").removeEventListener("click", listenerMessage);
  show("triggerOut", "Listener removed");
};
$("triggerBtn").onclick = () => $("propBtn").click();
$("autoBtn").onclick = () => {
  $("add1").click();                                   // click()
  show("triggerOut", "Veg Fried Rice added automatically");
};
document.addEventListener("orderPlaced", (e) =>
  show("triggerOut", `Custom event: order ${e.detail.orderId}, ${e.detail.status}`));
function announceOrder() {
  document.dispatchEvent(new CustomEvent("orderPlaced", {
    detail: { orderId: Math.floor(Math.random() * 900) + 100, status: "Success" }
  }));
}
$("customBtn").onclick = announceOrder;

// ---------- Popups and ordering ----------
function askName() {
  const name = prompt("Enter your name:", customerName);
  if (!name || !name.trim()) return false;             // cancelled or empty
  customerName = name.trim();
  show("popupOut", `Customer: ${customerName}`);
  return true;
}
function placeOrder() {
  if (!cart.length) return alert("Your cart is empty. Add an item first.");
  if (!askName()) return;
  const total = getBill().total.toFixed(2);
  if (!confirm(`${customerName}, place this order for ₹${total}?`)) return;
  alert(`Order placed successfully! Thank you, ${customerName}.`);
  announceOrder();
  cart = [];
  renderCart();
}
$("orderBtn").onclick = placeOrder;
$("alertBtn").onclick = () => alert("Order placed successfully!");
$("confirmBtn").onclick = () =>
  show("popupOut", confirm("Do you want to place the order?") ? "Order Confirmed" : "Order Cancelled");
$("nameBtn").onclick = askName;

// ---------- IIFE: start the app ----------
document.addEventListener("DOMContentLoaded", () => console.log("Page is ready"));
(function () {
  welcome();
  renderCart();
  console.log("Canteen Application Initialized");
})();
