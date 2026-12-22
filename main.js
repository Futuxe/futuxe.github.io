if (typeof Typed === "function") new Typed(".typewriter-text", {
  strings: ["Web Developer", "Designer", "Programmer", "Network Engineer", "Webmaster"],
  typeSpeed: 100,
  backSpeed: 60,
  loop: true,
});


const menuIcon = document.querySelector("#menu-icons");
const navbar = document.querySelector(".navbar");
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".header nav a");

window.onscroll = () => {
  sections.forEach((section) => {
    const top = window.scrollY;
    const offset = section.offsetTop - 150;
    const height = section.offsetHeight;
    const id = section.getAttribute("id");

    if (top >= offset && top < offset + height) {
      navLinks.forEach((link) => link.classList.remove("active"));

      const activeLink = document.querySelector(
        `.header nav a[href="#${id}"]`
      );
      activeLink?.classList.add("active");
    }
  });
};

menuIcon?.addEventListener("click", () => {
  const open = navbar?.classList.toggle("active");
  menuIcon.setAttribute("aria-expanded", String(Boolean(open)));
});

// Close the mobile menu after choosing a section.
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navbar?.classList.remove("active");
    menuIcon?.setAttribute("aria-expanded", "false");
  });
});

// EmailJS
const form = document.getElementById("contact-form");

form?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const submitButton = form.querySelector('input[type="submit"]');
  if (submitButton) submitButton.disabled = true;

  const templateParams = {
    full_name: document.getElementById("full-name").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    subject: document.getElementById("subject").value.trim(),
    message: document.getElementById("message").value.trim(),
  };

  try {
    await emailjs.send(
      "service_z8xufdb",
      "template_c3w18af",
      templateParams,
      { publicKey: "Weuz9l4LszWKYNiWu" }
    );

    alert("Message sent!");
    form.reset();
  } catch (error) {
    console.error("EmailJS send failed:", error);
    alert("Could not send the message. Please try again.");
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});
