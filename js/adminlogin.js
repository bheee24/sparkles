// ========= ADMIN LOGIN =========
// We use an immediately invoked function to keep variables private
(function () {

  // 1. Get the admin login form and listen for the "submit" event
  // ?. is optional chaining, so it only runs if the form exists on the page
  document.querySelector("#adminSignInForm")?.addEventListener("submit", async function (event) {

    event.preventDefault(); // Stop the form from refreshing the page

    // 2. Grab the email and password values from the form
    let email = document.querySelector("#adminEmail").value.trim();       // remove extra spaces
    let password = document.querySelector("#adminPassword").value.trim(); // remove extra spaces

    // 3. Make sure both fields are filled
    if (email && password) {
      try {
        // 4. Send login data to backend using axios POST request
        let res = await axios.post("http://localhost:3456/admin/login", {
          email,
          password
        });

        // 5. If login is successful
        if (res.data.code === "success") {
          // Store JWT token in localforage (local storage alternative)
          // This keeps admin logged in and protects the dashboard
          await localforage.setItem("adminToken", res.data.token);
          alert("Welcome Admin!"); // simple greeting

          // Redirect the admin to the admin dashboard page
          window.location.href = "admin.html";
        } else {
          // 6. If login failed, show the message from server
          alert(res.data.message || "Login failed");
        }

      } catch (err) {
        // 7. If something goes wrong with the request, show error in console
        console.error("Admin login error", err);
        alert("Something went wrong during admin login");
      }
    } else {
      // 8. If fields are empty, show alert
      alert("Please fill in both fields!");
    }
  });

})();
