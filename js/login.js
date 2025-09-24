// Wait until the whole page has loaded before running this code
document.addEventListener("DOMContentLoaded", () => {

  // ===== BACKEND SERVER URL =====
  const API_URL = "http://localhost:3456"; // change this if your backend is hosted elsewhere

  // ===== GRAB IMPORTANT HTML ELEMENTS =====
  // Login form (email + password)
  const loginForm = document.querySelector("#signInForm"); 
  // OTP form (appears after login)
  const otpForm = document.querySelector("#otpForm"); 
  // Countdown timer for OTP expiration
  const countdownEl = document.querySelector("#countdown-id"); 
  // Input where user types OTP
  const otpInput = document.querySelector("#otpInput"); 
  // OTP submit button
  const otpSubmitBtn = document.querySelector("#otpSubmitBtn"); 
  // Button to resend OTP
  const resendOtpBtn = document.querySelector("#resendOtpBtn"); 

  // Forgot password section
  const forgotBtn = document.getElementById("forgotPasswordBtn"); 
  const forgotFeedback = document.getElementById("forgotFeedback"); 
  const forgotSection = document.getElementById("forgotPasswordSection"); 

  // Reset password section
  const resetForm = document.getElementById("resetPasswordForm"); 
  const resetEmailInput = document.getElementById("resetEmail"); 
  const resetTokenInput = document.getElementById("resetToken"); 
  const resetFeedback = document.getElementById("resetFeedback"); 
  const resetModalEl = document.getElementById("resetPasswordModal"); 

  // Loading spinner
  const spinnerEl = document.getElementById("spinner-id"); 

  // Temporary storage for OTP process
  let tempEmail = ""; 
  let timerInterval; // variable to store OTP countdown timer

  // ===== SHOW & HIDE SPINNER FUNCTIONS =====
  const startSpinner = () => {
    if (!spinnerEl) return; // do nothing if spinner doesn't exist
    spinnerEl.style.display = "inline-flex"; // show spinner
    spinnerEl.innerHTML = `<span>Please wait... <span class="spinner-border spinner-border-sm"></span></span>`; // loading message
  };
  const stopSpinner = (msg = "") => {
    if (!spinnerEl) return; // do nothing if spinner doesn't exist
    spinnerEl.innerHTML = msg; // show message if provided
    if (!msg) spinnerEl.style.display = "none"; // hide spinner if no message
  };

  // ===== OTP COUNTDOWN TIMER =====
  const startOtpTimer = (seconds = 60) => {
    clearInterval(timerInterval); // stop any previous timer
    let timeLeft = seconds;
    countdownEl.classList.remove("text-danger"); // reset styling
    otpSubmitBtn.removeAttribute("disabled"); // enable OTP submit button
    resendOtpBtn.style.display = "none"; // hide resend button initially
    resendOtpBtn.disabled = true; // disable resend button
    countdownEl.textContent = `OTP expires in ${timeLeft} seconds`;

    timerInterval = setInterval(() => {
      timeLeft--;
      if (timeLeft <= 0) {
        clearInterval(timerInterval); // stop timer
        countdownEl.classList.add("text-danger"); // turn text red
        countdownEl.textContent = "OTP expired. Request a new one.";
        otpSubmitBtn.disabled = true; // disable submit
        resendOtpBtn.style.display = "inline"; // show resend button
        resendOtpBtn.disabled = false; // enable resend
      } else {
        countdownEl.textContent = `OTP expires in ${timeLeft} seconds`;
      }
    }, 1000); // update every second
  };

  // ===== LOGIN FORM SUBMISSION =====
  loginForm?.addEventListener("submit", async (e) => {
    e.preventDefault(); // prevent page reload
    const email = loginForm.email.value.trim();
    const password = loginForm.password.value.trim();
    if (!email || !password) return; // do nothing if fields empty

    startSpinner(); // show spinner

    try {
      const res = await axios.post(`${API_URL}/login-user`, { email, password });

      if (res.data.code === "otp-sent") {
        // OTP sent, show OTP form
        stopSpinner(`<div class='alert alert-success p-2'>OTP sent to your phone</div>`);
        loginForm.style.display = "none";
        otpForm.style.display = "block";
        tempEmail = res.data.data.email; // store email temporarily
        otpInput.value = "";
        otpSubmitBtn.disabled = false;
        startOtpTimer(60); // start 60-second timer
      } else if (res.data.code === "success") {
        // Login successful without OTP
        stopSpinner();
        await localforage.setItem("_Sparkles_user", res.data.data); // save user info
        location.href = "/user.html"; // redirect to user page
      } else {
        stopSpinner(`<div class='alert alert-danger p-2'>${res.data.message || "Unexpected error"}</div>`);
      }
    } catch (err) {
      console.log("Login error:", err.response?.data);
      let msg = err.response?.data?.message || "Invalid email or password";
      const oldAlert = loginForm.querySelector(".alert-danger");
      if (oldAlert) oldAlert.remove();
      loginForm.insertAdjacentHTML(
        "beforeend",
        `<div class='alert alert-danger p-2 mt-2 w-100'>${msg}</div>`
      );
      stopSpinner();
    }
  });

  // ===== VERIFY OTP =====
  otpForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const otp = otpInput.value.trim();
    if (!otp) return stopSpinner(`<div class='alert alert-danger p-2'>OTP is required</div>`);

    startSpinner();
    try {
      const res = await axios.post(`${API_URL}/verify-otp`, { email: tempEmail, otp });
      if (res.data.code === "otp-verified") {
        stopSpinner();
        await localforage.setItem("_Sparkles_user", res.data.data); // save user info
        window.location.href = "user.html"; // redirect to user page
      } else {
        stopSpinner(`<div class='alert alert-danger p-2'>${res.data.message}</div>`);
      }
    } catch (err) {
      stopSpinner(`<div class='alert alert-danger p-2'>${err.response?.data?.message || err.message}</div>`);
    }
  });

  // ===== RESEND OTP =====
  resendOtpBtn?.addEventListener("click", async () => {
    if (!tempEmail) return stopSpinner(`<div class='alert alert-danger p-2'>Email missing. Login again.</div>`);
    startSpinner();
    resendOtpBtn.disabled = true;

    try {
      const res = await axios.post(`${API_URL}/resend-otp`, { email: tempEmail });
      if (res.data.code === "otp-sent") {
        clearInterval(timerInterval); // stop old timer
        otpInput.value = "";
        otpSubmitBtn.disabled = false;
        resendOtpBtn.style.display = "none"; // hide resend button
        stopSpinner(`<div class='alert alert-success p-2'>New OTP sent</div>`);
        startOtpTimer(60); // start new timer
      } else {
        stopSpinner(`<div class='alert alert-danger p-2'>${res.data.message}</div>`);
        resendOtpBtn.disabled = false;
      }
    } catch (err) {
      stopSpinner(`<div class='alert alert-danger p-2'>${err.response?.data?.message || err.message}</div>`);
      resendOtpBtn.disabled = false;
    }
  });

  // ===== FORGOT PASSWORD =====
  forgotBtn?.addEventListener("click", async () => {
    const email = document.getElementById("forgotEmail").value.trim();
    if (!email) return (forgotFeedback.textContent = "⚠️ Enter your email");

    startSpinner();
    try {
      const res = await axios.post(`${API_URL}/forgot-password`, { email });
      stopSpinner(`<div class='alert alert-success p-2'>${res.data.message}</div>`);
      if (res.data.code === "success") {
        forgotFeedback.textContent = "✅ Check your email for the reset link!";
      }
    } catch (err) {
      stopSpinner(`<div class='alert alert-danger p-2'>${err.response?.data?.message || "Error connecting to server"}</div>`);
    }
  });

  // ===== RESET PASSWORD =====
  // resetForm?.addEventListener("submit", async (e) => {
  //   e.preventDefault();

  //   const newPassword = document.getElementById("newPassword").value.trim();
  //   const confirmPassword = document.getElementById("confirmPassword").value.trim();
  //   const emailValue = resetEmailInput.value;
  //   const tokenValue = resetTokenInput.value;

  //   if (newPassword !== confirmPassword) {
  //     resetFeedback.textContent = "⚠️ Passwords do not match!";
  //     return;
  //   }

  //   startSpinner();

  //   try {
  //     const res = await axios.post(`${API_URL}/reset-password`, {
  //       email: emailValue,
  //       token: tokenValue,
  //       newPassword
  //     });

  //     if (res.data.code === "success") {
  //       stopSpinner(`<div class="alert alert-success p-2">${res.data.message}</div>`);
  //       resetForm.reset();
  //       setTimeout(() => { window.location.href = "/login.html"; }, 3000); // redirect after 3 sec
  //     } else {
  //       stopSpinner(`<div class="alert alert-danger p-2">${res.data.message}</div>`);
  //     }

  //   } catch (err) {
  //     stopSpinner(`<div class="alert alert-danger p-2">${err.response?.data?.message || "Server error"}</div>`);
  //   }
  // });

  // ===== NAVIGATION: SWITCH BETWEEN LOGIN & FORGOT PASSWORD =====
  document.getElementById("showForgotPassword")?.addEventListener("click", (e) => {
    e.preventDefault();
    loginForm.style.display = "none";
    forgotSection.style.display = "block";
  });

  document.getElementById("backToLogin")?.addEventListener("click", (e) => {
    e.preventDefault();
    forgotSection.style.display = "none";
    loginForm.style.display = "block";
  });

});
