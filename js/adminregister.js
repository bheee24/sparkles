// ========= ADMIN REGISTER =========
// We use an immediately invoked function to keep our variables private
(function () {

  // 1. Grab the admin registration form and listen for "submit" event
  document.querySelector("#adminRegisterForm")?.addEventListener("submit", async function (event) {
    
    event.preventDefault(); // Stop the form from refreshing the page

    // 2. Grab values from the form inputs and remove extra spaces
    let firstname = document.querySelector("#adminFirstname").value.trim();
    let lastname = document.querySelector("#adminLastname").value.trim();
    let email = document.querySelector("#adminRegEmail").value.trim();
    let password = document.querySelector("#adminRegPassword").value.trim();

    // 3. Check for missing fields and collect their names
    let missing = [];
    if (!firstname) missing.push("First Name");
    if (!lastname) missing.push("Last Name");
    if (!email) missing.push("Email");
    if (!password) missing.push("Password");

    // 4. If any field is missing, show alert and stop the function
    if (missing.length > 0) {
      alert("Please fill: " + missing.join(", ")); // Join array to show missing fields
      return; // Stop running further code
    }

    try {
      // 5. Show a loading spinner inside the form to indicate processing
      let spinnerDiv = document.createElement("div");
      spinnerDiv.innerHTML = `<span>Please wait... <span class="spinner-border spinner-border-sm"></span></span>`;
      this.appendChild(spinnerDiv); // Add spinner to the form

      // 6. Send the registration data to the backend using axios
      let res = await axios.post("http://localhost:3456/admin/register", {
        firstname,
        lastname,
        email,
        password
      });

      // 7. Show success or error message based on backend response
      if (res.data.code === "success") {
        spinnerDiv.innerHTML = `<div class="alert alert-success">${res.data.message}</div>`;
      } else {
        spinnerDiv.innerHTML = `<div class="alert alert-danger">${res.data.message}</div>`;
      }

    } catch (err) {
      // 8. If something goes wrong (like server error), log it and alert user
      console.error("Admin register error", err);
      alert("Something went wrong during admin registration");
    }
  });

})();
