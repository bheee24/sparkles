// 🛒 Function to show everything inside the shopping cart
const renderCart = async () => {

  // 1. Grab the HTML elements we need
  const cartItemsContainer = document.getElementById('cart-items'); // where cart items will appear
  const emptyMsg = document.getElementById('empty-message');       // message when cart is empty
  const totalDisplay = document.getElementById('cart-total');       // where total price shows
  const clearBtn = document.getElementById('clear-cart');           // button to clear cart
  const toastEl = document.getElementById('toast-clear');           // toast notification for clearing cart
  const checkoutBtn = document.getElementById('checkout-btn');     // checkout button

  // 2. Get cart data from localforage (or empty array if nothing is saved)
  let cart = await localforage.getItem("cart") || [];
  cartItemsContainer.innerHTML = ''; // clear previous content
  let total = 0; // keep track of total price

  // 3. If cart is empty, show empty message and hide buttons
  if (cart.length === 0) {
    emptyMsg.style.display = 'block';
    totalDisplay.textContent = '';
    if (clearBtn) clearBtn.style.display = 'none';
    if (checkoutBtn) checkoutBtn.style.display = 'none';
    return; // stop here
  }

  // 4. If cart has items, hide empty message and show buttons
  emptyMsg.style.display = 'none';
  if (clearBtn) clearBtn.style.display = 'inline-block';
  if (checkoutBtn) checkoutBtn.style.display = 'inline-block';

  // 5. Loop through each cart item and create HTML elements
  for (const [index, item] of cart.entries()) {
    if (!item.quantity) item.quantity = 1; // default quantity
    if (!item.size) item.size = "M";       // default size
    total += item.price * item.quantity;   // add to total price

    // create a Bootstrap card for each item
    const col = document.createElement('div');
    col.className = 'col-md-4';
    col.innerHTML = `
      <div class="card h-100">
        <img src="${item.image}" class="card-img-top" alt="${item.name}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${item.name} <small class="text-muted">(Size: ${item.size})</small></h5>
          <p class="card-text text-primary fw-bold">$${Number(item.price).toLocaleString()}</p>
          
          <!-- Size selection dropdown -->
          <div class="my-2">
            <label for="size-${index}" class="form-label small">Change size:</label>
            <select class="form-select form-select-sm size-select" data-index="${index}" id="size-${index}">
              <option value="M" ${item.size === "M" ? "selected" : ""}>M</option>
              <option value="L" ${item.size === "L" ? "selected" : ""}>L</option>
              <option value="XL" ${item.size === "XL" ? "selected" : ""}>XL</option>
              <option value="XXL" ${item.size === "XXL" ? "selected" : ""}>XXL</option>
            </select>
          </div>

          <!-- Quantity buttons -->
          <div class="d-flex align-items-center gap-2 my-2">
            <button class="btn btn-sm btn-outline-secondary quantity-btn" data-index="${index}" data-action="decrease">−</button>
            <span id="quantity-${index}">${item.quantity}</span>
            <button class="btn btn-sm btn-outline-secondary quantity-btn" data-index="${index}" data-action="increase">+</button>
          </div>

          <!-- Remove item button -->
          <button class="btn btn-sm btn-outline-danger remove-btn mt-auto" data-index="${index}">Remove</button>
        </div>
      </div>
    `;
    cartItemsContainer.appendChild(col); // add card to cart container
  }

  // 6. Show total price
  totalDisplay.textContent = `Total: $${total.toLocaleString()}`;
};

// Run when page is ready
document.addEventListener('DOMContentLoaded', async () => {

  // 7. Initial render of cart
  await renderCart();

  const cartItemsContainer = document.getElementById('cart-items');
  const clearBtn = document.getElementById('clear-cart');
  const toastEl = document.getElementById('toast-clear');

  // 8. Handle quantity increase/decrease and remove buttons
  cartItemsContainer.addEventListener('click', async (e) => {
    const index = e.target.getAttribute('data-index'); // get cart index
    let cart = await localforage.getItem("cart") || [];

    // 8a. If quantity button clicked
    if (e.target.classList.contains('quantity-btn')) {
      const action = e.target.getAttribute('data-action'); // increase or decrease
      if (cart[index]) {
        if (action === 'increase') {
          cart[index].quantity = (cart[index].quantity || 1) + 1;
        }
        if (action === 'decrease' && cart[index].quantity > 1) {
          cart[index].quantity--;
        }
        await localforage.setItem("cart", cart); // save changes
        await renderCart(); // re-render cart
      }
    }

    // 8b. If remove button clicked
    if (e.target.classList.contains('remove-btn')) {
      cart.splice(index, 1); // remove item by index
      await localforage.setItem("cart", cart); // save changes
      await renderCart(); // re-render cart
    }
  });

  // 9. Handle size selection changes
  cartItemsContainer.addEventListener('change', async (e) => {
    if (e.target.classList.contains('size-select')) {
      const index = e.target.getAttribute('data-index');
      const newSize = e.target.value;
      let cart = await localforage.getItem("cart") || [];
      if (cart[index]) {
        cart[index].size = newSize; // update size
        await localforage.setItem("cart", cart); // save changes
        await renderCart(); // re-render cart
      }
    }
  });

  // 10. Clear entire cart
  if (clearBtn) {
    clearBtn.addEventListener('click', async () => {
      await localforage.removeItem("cart"); // remove cart from storage
      new bootstrap.Toast(toastEl).show();  // show a toast notification
      await renderCart();                   // re-render empty cart
    });
  }

  // 11. Refresh cart when modal opens
  const cartModal = document.getElementById("cartModal");
  if (cartModal) {
    cartModal.addEventListener("show.bs.modal", async () => {
      await renderCart();
    });
  }

});
