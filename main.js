var typed = new Typed(".typewriter-text ", {
  strings: [
    " ",
    "Web Developer",

    "Designer",

    "Network Developer",

    "Programmer",

    "Electronic builder",
  ],
  typeSpeed: 100,
  backSpeed: 60,
  loop: true,
});

let menuIcon = document.querySelector('#menu-icons');
let navbar = document.querySelector('.navbar');

let section = document.querySelectorAll('section[id]');
let navLinks = document.querySelectorAll('.header nav a');

window.onscroll = () => {
  section.forEach((sec) => {
    const top = window.scrollY;
    const offset = sec.offsetTop - 150;
    const height = sec.offsetHeight;
    const id = sec.getAttribute("id");

    if (top >= offset && top < offset + height) {
      navLinks.forEach((link) => link.classList.remove("active"));

      const activeLink = document.querySelector(
        `.header nav a[href="#${id}"]`
      );
      activeLink?.classList.add("active");
    }
  });
};


menuIcon.onclick = () => {
    menuIcon.classList.toggle('bx-x');
    navbar.classList.toggle('active');
}

// email js
const form = document.getElementById("contact-form");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const submitButton = form.querySelector('input[type="submit"]');
  submitButton.disabled = true;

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
      { publicKey: "Weuz9l4LszWKYNiWu"" }
    );

    alert("Message sent!");
    form.reset();
  } catch (error) {
    console.error("EmailJS send failed:", error);
    alert("Could not send the message. Please try again.");
  } finally {
    submitButton.disabled = false;
  }
});



