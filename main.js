const typewriter = document.querySelector(".typewriter-text");
if (typewriter && typeof Typed === "function" && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  typewriter.textContent = "";
  new Typed(typewriter, {
    strings: ["Web Developer", "Designer", "Programmer", "Network Engineer", "Webmaster"],
    typeSpeed: 100,
    backSpeed: 60,
    loop: true,
  });
}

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

const finder = document.querySelector("#finder");
const trigger = document.querySelector("#open-finder");
if (finder?.showModal && trigger) {
  const input = finder.querySelector("input");
  const links = [...finder.querySelectorAll("nav a")];
  const visible = () => links.filter(link => !link.hidden);
  function filter() {
    const terms = input.value.toLowerCase().trim().split(/\s+/);
    for (const link of links) {
      const label = link.textContent.toLowerCase();
      link.hidden = !terms.every(term => label.includes(term));
    }
    finder.querySelector("[role=status]").hidden = visible().length > 0;
  }
  function showFinder() {
    if (document.querySelector("dialog[open]")) return;
    navbar?.classList.remove("active");
    menuIcon?.setAttribute("aria-expanded", "false");
    input.value = "";
    filter();
    finder.showModal();
    input.focus();
  }
  trigger.hidden = false;
  trigger.addEventListener("click", showFinder);
  finder.querySelector("button").addEventListener("click", () => finder.close());
  input.addEventListener("input", filter);
  for (const link of links) link.addEventListener("click", () => finder.close());
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && navbar?.classList.contains("active")) {
      navbar.classList.remove("active");
      menuIcon?.setAttribute("aria-expanded", "false");
      menuIcon?.focus();
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" &&
        !document.querySelector("dialog[open]")) {
      event.preventDefault();
      showFinder();
    }
  });
  finder.addEventListener("keydown", event => {
    if (event.isComposing) return;
    const matches = visible();
    if (event.key === "Enter" && event.target === input) {
      event.preventDefault();
      matches[0]?.click();
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const index = matches.indexOf(document.activeElement);
    const next = index + (event.key === "ArrowDown" ? 1 : -1);
    (matches[next] || input).focus();
  });
}
