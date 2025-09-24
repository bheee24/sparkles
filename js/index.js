// Get the menu button (the hamburger icon)
const menuBtn = document.querySelector("#menu-btn");

// Get the navigation links (the menu that opens and closes)
const navLinks = document.querySelector("#nav-links");

// Get the <i> icon inside the menu button (so we can switch between ☰ and ✖)
const menuBtnIcon = menuBtn.querySelector("i");

// When we click the menu button
menuBtn.addEventListener("click", (e) => {
  // Toggle (add/remove) the "open" class on the menu links
  navLinks.classList.toggle("open");

  // Check if the menu is open right now
  const isOpen = navLinks.classList.contains("open");

  // If menu is open, show the "X" icon, otherwise show the "menu" icon
  menuBtnIcon.setAttribute("class", isOpen ? "ri-close-line" : "ri-menu-line");
});

// When we click anywhere on the nav links (like selecting a link)
navLinks.addEventListener("click", (e) => {
  // Close the menu (remove open class)
  navLinks.classList.remove("open");
  // Reset icon back to the "menu" icon
  menuBtnIcon.setAttribute("class", "ri-menu-line");
});

// Options for scroll reveal animation (how things will slide in)
const ScrollRevealOption = {
  origin: "bottom",  // come from bottom
  distance: "50px",  // move 50px while appearing
  duration: 1000,    // take 1 second to appear
};

// Reveal the header image with animation
ScrollReveal().reveal(".header_image img", {
  ...scrollRevealOption,
  origin: "right", // this one comes from the right side
});

// Reveal the header title text
ScrollReveal().reveal(".header_image h1", {
  ...scrollRevealOption,
  delay: 500, // wait 0.5 seconds before showing
});

// Reveal the header paragraph text
scrollReveal().reveal(".header_content p", {
  ...scrollRevealOption,
  delay: 1000, // wait 1 second before showing
});

// Reveal header buttons
ScrollReveal().reveal(".header_btns", {
  ...scrollRevealOption,
  delay: 1500, // wait 1.5 seconds before showing
});

// Get the banner container (for infinite scrolling effect)
const banner = document.querySelector(".banner_container");

// Turn banner children into an array
const bannerContent = Array.from(banner.children);

// Duplicate each child and add it back so banner looks like it's endless
bannerContent.forEach(item => {
  const duplicateNode = item.cloneNode(true); // make a copy
  duplicateNode.setAttribute("aria-hidden", true); // tell screen readers to ignore it
  banner.appendChild(duplicateNode); // add duplicate to banner
});

// Reveal the arrival cards one by one
ScrollReveal().reveal(".arrival_card", {
  ...scrollRevealOption,
  interval: 500, // show each card with 0.5s gap
});

// Reveal the sale section image from the left
ScrollReveal().reveal(".sale_image img", {
  ...scrollRevealOption,
  origin: "left",
});

// Reveal sale section title
ScrollReveal().reveal(".sale_content h2", {
  ...scrollRevealOption,
  delay: 500,
});

// Reveal sale section paragraph
ScrollReveal().reveal(".sale_content p", {
  ...scrollRevealOption,
  delay: 1000,
});

// Reveal sale section subtitle (h4)
ScrollReveal().reveal(".sale_content h4", {
  ...scrollRevealOption,
  delay: 1000,
});

// Reveal sale section button
ScrollReveal().reveal(".sale_btn", {
  ...scrollRevealOption,
  delay: 1500,
});

// Reveal favourite cards one by one
ScrollReveal().reveal(".favourite_card", {
  ...scrollRevealOption,
  interval: 500,
});

// Add product to cart when button is clicked
button.addEventListener('click', async () => {
  // Get the saved cart from storage OR empty array if none
  let cart = await localforage.getItem("cart") || [];

  // Check if this product already exists in the cart
  const exists = cart.some(item => item.id === product.id);

  if (!exists) {
    // If not in cart, add product
    cart.push(product);
    await localforage.setItem("cart", cart); // save updated cart
    alert(`${product.name} added to cart!`); // show success message
  } else {
    // If already in cart, show warning
    alert(`${product.name} is already in the cart.`);
  }
});
