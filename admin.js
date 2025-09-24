// ==============================
// ✅ API URL
// ==============================
const API_URL = "http://localhost:3456/admin/products";

// ==============================
// ✅ DOM Elements
// ==============================
const addForm = document.getElementById("addProductForm");
const productsTableBody = document.querySelector("#productsTable tbody");
const addButton = addForm.querySelector("button[type='submit']");

let editingProductId = null; // store currently editing product

// ==============================
// ✅ Load Products
// ==============================
async function loadProducts() {
  try {
    const res = await axios.get(API_URL);
    const products = res.data;

    productsTableBody.innerHTML = "";

    products.forEach(product => {
      const row = document.createElement("tr");

      row.innerHTML = `
        <td>${product._id}</td>
        <td>${product.name}</td>
        <td>$${product.price}</td>
        <td>${Array.isArray(product.size) ? product.size.join(", ") : product.size || "N/A"}</td>
        <td><img src="${product.image}" alt="${product.name}" width="50"></td>
        <td>
          <button class="btn btn-sm btn-warning edit-btn">Edit</button>
          <button class="btn btn-sm btn-danger delete-btn">Delete</button>
        </td>
      `;

      // Edit button
      row.querySelector(".edit-btn").addEventListener("click", () => populateEditForm(product));

      // Delete button
      row.querySelector(".delete-btn").addEventListener("click", () => deleteProduct(product._id));

      productsTableBody.appendChild(row);
    });

  } catch (err) {
    console.error("Error loading products:", err);
    productsTableBody.innerHTML = `<tr><td colspan="6" class="text-center text-danger">Failed to load products</td></tr>`;
  }
}

// ==============================
// ✅ Populate Form for Editing
// ==============================
function populateEditForm(product) {
  document.getElementById("name").value = product.name;
  document.getElementById("price").value = product.price;
  document.getElementById("size").value = Array.isArray(product.size) ? product.size.join(", ") : product.size || "";
  
  addButton.textContent = "Save Changes";
  editingProductId = product._id;
}

// ==============================
// ✅ Add or Update Product
// ==============================
addForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData();
  formData.append("name", document.getElementById("name").value);
  formData.append("price", document.getElementById("price").value);
  formData.append("size", document.getElementById("size").value);
  const imageFile = document.getElementById("image").files[0];
  if (imageFile) formData.append("image", imageFile);

  try {
    if (editingProductId) {
      // Update existing product
      await axios.put(`${API_URL}/${editingProductId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      editingProductId = null;
      addButton.textContent = "Add";
    } else {
      // Add new product
      await axios.post(API_URL, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
    }

    addForm.reset();
    loadProducts();

  } catch (err) {
    console.error("Error saving product:", err);
    alert("Failed to save product.");
  }
});

// ==============================
// ✅ Delete Product
// ==============================
async function deleteProduct(id) {
  if (!confirm("Are you sure you want to delete this product?")) return;
  try {
    await axios.delete(`${API_URL}/${id}`);
    loadProducts();
  } catch (err) {
    console.error("Error deleting product:", err);
    alert("Failed to delete product.");
  }
}

// ==============================
// ✅ Initialize
// ==============================
loadProducts();
