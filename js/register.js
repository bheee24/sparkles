// 👉 This function shows a "please wait" message + loading spinner while registration is happening
function start_reg_spinner() {
    document.querySelector("#reg-spinner-id").innerHTML = `
        <span> Please wait ... 
            <span class="spinner-border spinner-border-sm" role="status">
                <span class="sr-only"></span>
            </span>
        </span>`;
}

// 👉 This function hides the spinner when done
//    If we pass a message, it will show it instead (success or error)
function end_reg_spinner(with_message = null) {
    document.querySelector("#reg-spinner-id").innerHTML = with_message || '';
}

// 👉 This is an "IIFE" (Immediately Invoked Function Expression)
//    It runs right away as soon as the page loads
(function () {

    // 👇 We grab the form with the ID "registerForm"
    document.querySelector("#registerForm").addEventListener('submit', async function (event) {
        
        // ❌ Stop the form from reloading the page
        event.preventDefault();

        // ✍️ Grab the values from all input fields
        let firstname = this.firstname.value.trim();
        let lastname = this.lastname.value.trim();
        let email = this.email.value.trim();
        let password = this.password.value.trim();
        let phonenumber = this.phonenumber.value.trim();

        // ✅ Check if user filled in all fields
        if (
            firstname.length > 0 &&
            lastname.length > 0 &&
            email.length > 0 &&
            password.length > 0 &&
            phonenumber.length > 0
        ) {
            try {
                // 🌀 Show loading spinner while we send data
                start_reg_spinner();

                // 📤 Send user data to our backend (server)
                let feedback = await axios.post("http://localhost:3456/register", {
                    firstname,
                    lastname,
                    phonenumber,
                    email,
                    password
                });

                console.log("Registering user --> ", feedback); // 👀 For debugging

                // 🖥️ Check what the server said back
                if (feedback.data.code === "success") {
                    // 🎉 Success! Show success message
                    end_reg_spinner(`<div class='alert alert-success'>${feedback.data.message}</div>`);
                } else {
                    // ❌ Something went wrong on server side
                    let errorList = '';

                    // 📋 If server sent multiple errors, put them in a list
                    if (Array.isArray(feedback.data.error)) {
                        errorList = `<ul>${feedback.data.error.map(err => `<li>${err}</li>`).join('')}</ul>`;
                    }

                    // 🚨 Show error message + details
                    end_reg_spinner(`
                        <div class='alert alert-danger'>
                            ${feedback.data.message}
                            ${errorList}
                        </div>
                    `);
                }

            } catch (error) {
                // 🔴 Something went wrong (maybe internet down)
                console.error("Registration error:", error);
                end_reg_spinner(`<div class='alert alert-danger'>An unexpected error occurred. Please try again.</div>`);
            }
        } else {
            // ⚠️ If user did not fill all fields, warn them
            end_reg_spinner(`<div class='alert alert-warning'>All fields are required.</div>`);
        }
    });
})();
