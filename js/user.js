// ===============================
// 🔹 FRONTEND MAIN JS
// ===============================

window.addEventListener("DOMContentLoaded", async () => {
  // ===== Grab elements =====
  const userInfoEl = document.querySelector("#user-info");
  const menuBtn = document.querySelector("#menu-btn");
  const navLinks = document.querySelector("#nav-links");
  const menuBtnIcon = menuBtn.querySelector("i");
  const productContainer = document.querySelector("#product-list");
  const orderList = document.getElementById("order-summary");
  const totalDisplay = document.getElementById("total-price");
  const amountInput = document.getElementById("amount");
  const paymentForm = document.getElementById("paymentForm");
  const cartCountEl = document.getElementById("cart-count"); // optional cart icon

  // ===== User check =====
  const user = await localforage.getItem("_Sparkles_user");
  if (!user) return (location.href = "index.html");
  userInfoEl.textContent = user.firstname;

  // ===== Mobile menu toggle =====
  menuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("open");
    const isOpen = navLinks.classList.contains("open");
    menuBtnIcon.setAttribute("class", isOpen ? "ri-close-line" : "ri-menu-line");
  });
  navLinks.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuBtnIcon.setAttribute("class", "ri-menu-line");
  });

  // ===== Log out =====
  window.logOutUser = async (e) => {
    e.preventDefault();
    await localforage.removeItem("_Sparkles_user");
    location.href = "index.html";
  };

  // ===== Load Products =====
  async function loadProducts() {
    try {
      const res = await fetch("http://localhost:3456/products");
      const products = await res.json();
      productContainer.innerHTML = "";

      products.forEach((product) => {
        const col = document.createElement("div");
        col.className = "col-md-4 col-sm-6 d-flex justify-content-center";

        const card = document.createElement("div");
        card.className = "card m-2";
        card.style.width = "18rem";
        card.innerHTML = `
          <img src="${product.image}" class="card-img-top" alt="${product.name}">
          <div class="card-body d-flex flex-column">
            <h5 class="card-title">${product.name}</h5>
            <p class="card-text text-primary fw-bold">$${Number(product.price).toLocaleString()}</p>
            <a href="#" class="btn btn-dark mt-auto add-to-cart" data-id="${product._id}">Add to Cart</a>
          </div>
        `;
        col.appendChild(card);
        productContainer.appendChild(col);
      });
    } catch (err) {
      console.error("Error loading products:", err);
      productContainer.innerHTML = `<div class="alert alert-danger">Unable to load products. Please try again later.</div>`;
    }
  }

  // ===== Render Checkout =====
  async function renderCheckout() {
    const cart = (await localforage.getItem("cart")) || [];
    orderList.innerHTML = "";
    if (cart.length === 0) {
      orderList.innerHTML = '<li class="list-group-item text-center text-danger">Your cart is empty</li>';
      document.getElementById("place-order").disabled = true;
      totalDisplay.textContent = "Total: $0";
      amountInput.value = 0;
      if (cartCountEl) cartCountEl.textContent = 0;
      return;
    }

    let total = 0;
    cart.forEach((item) => {
      const qty = item.quantity || 1;
      const subtotal = item.price * qty;
      total += subtotal;

      const li = document.createElement("li");
      li.className = "list-group-item d-flex justify-content-between align-items-center";
      li.innerHTML = `
        <div>
          <strong>${item.name}</strong><br>
          <small>Qty: ${qty}</small>
        </div>
        <span>$${subtotal.toLocaleString()}</span>
      `;
      orderList.appendChild(li);
    });

    totalDisplay.textContent = `Total: $${total.toLocaleString()}`;
    amountInput.value = total;
    if (cartCountEl) cartCountEl.textContent = cart.reduce((acc, i) => acc + (i.quantity || 1), 0);
    document.getElementById("place-order").disabled = false;
  }

  // ===== Add-to-Cart Handler =====
  productContainer.addEventListener("click", async (e) => {
    if (!e.target.classList.contains("add-to-cart")) return;

    e.preventDefault();
    const productId = e.target.getAttribute("data-id");
    const res = await fetch("http://localhost:3456/products");
    const products = await res.json();
    const selected = products.find((p) => p._id === productId);
    if (!selected) return alert("Product not found!");

    let cart = (await localforage.getItem("cart")) || [];
    const existing = cart.find((i) => i._id === selected._id);
    if (existing) existing.quantity = (existing.quantity || 1) + 1;
    else {
      selected.quantity = 1;
      cart.push(selected);
    }

    await localforage.setItem("cart", cart);
    alert(`${selected.name} added to cart!`);
    renderCheckout();
  });

  // ===== Payment Form =====
  if (paymentForm) {
    paymentForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("fullName").value.trim();
      const email = document.getElementById("email").value.trim();
      const address = document.getElementById("address").value.trim();
      const phone = document.getElementById("phone").value.trim();
      const amount = Number(document.getElementById("amount").value);

      if (!name || !email || !address || !phone || amount <= 0) {
        return alert("Please fill in all fields and ensure cart is not empty.");
      }

      try {
        const res = await fetch("http://localhost:3456/create-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, amount: amount * 100 }),
        });
        const data = await res.json();
        if (data?.data?.authorization_url) window.location.href = data.data.authorization_url;
        else alert("Unable to initiate payment. Try again.");
      } catch (err) {
        console.error("Payment Error:", err);
        alert("An error occurred while initiating payment.");
      }
    });
  }

  // ===== Cart changes from other tabs =====
  window.addEventListener("storage", renderCheckout);

  // ===== Initial Load =====
  await loadProducts();
  await renderCheckout();
});
