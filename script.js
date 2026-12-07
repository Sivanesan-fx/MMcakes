const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
const orderForm = document.querySelector("#order-form");
const orderDetails = document.querySelector("#order-details");
const deliveryDateInput = document.querySelector("#delivery-datetime");
const scrollProgressBar = document.querySelector("#scroll-progress-bar");
const parallaxItems = document.querySelectorAll("[data-parallax]");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
// Add the bakery's country code and phone number, digits only, to open its chat directly.
const WHATSAPP_NUMBER = "919080837164";

document.querySelector("#year").textContent = new Date().getFullYear();

const setMinimumDeliveryDate = () => {
  const minimumTimestamp = Date.now() + 24 * 60 * 60 * 1000;
  const minimumDate = new Date(Math.ceil(minimumTimestamp / 60000) * 60000);
  const localMinimum = new Date(minimumDate.getTime() - minimumDate.getTimezoneOffset() * 60000);
  deliveryDateInput.min = localMinimum.toISOString().slice(0, 16);
  deliveryDateInput.setCustomValidity("");
};

setMinimumDeliveryDate();
deliveryDateInput.addEventListener("focus", setMinimumDeliveryDate);

let scrollUpdatePending = false;
const updateScrollEffects = () => {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrollProgress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
  scrollProgressBar.style.transform = `scaleX(${scrollProgress})`;

  if (!prefersReducedMotion.matches) {
    parallaxItems.forEach((element) => {
      const bounds = element.getBoundingClientRect();
      const speed = Number(element.dataset.parallax);
      const distanceFromCenter = bounds.top + bounds.height / 2 - window.innerHeight / 2;
      const offset = Math.max(-28, Math.min(28, distanceFromCenter * speed));
      element.style.setProperty("--parallax-y", `${offset.toFixed(1)}px`);
    });
  }
  scrollUpdatePending = false;
};

const requestScrollUpdate = () => {
  if (!scrollUpdatePending) {
    window.requestAnimationFrame(updateScrollEffects);
    scrollUpdatePending = true;
  }
};

window.addEventListener("scroll", requestScrollUpdate, { passive: true });
window.addEventListener("resize", requestScrollUpdate);
prefersReducedMotion.addEventListener("change", requestScrollUpdate);
requestScrollUpdate();

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  mainNav.classList.toggle("is-open", !isOpen);
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  });
});

document.querySelectorAll(".order-link, [data-order-item]").forEach((link) => {
  link.addEventListener("click", () => {
    const item = link.dataset.item || link.dataset.orderItem;
    orderDetails.value = `${item} பற்றி விவரம் தெரிந்துகொள்ள விரும்புகிறேன்.`;
  });
});

const deliveryAreaSelect = document.querySelector("#delivery-area");
document.querySelectorAll("[data-delivery-area]").forEach((link) => {
  link.addEventListener("click", () => {
    deliveryAreaSelect.value = link.dataset.deliveryArea;
  });
});

orderForm.addEventListener("submit", (event) => {
  event.preventDefault();
  setMinimumDeliveryDate();
  const formData = new FormData(orderForm);
  const deliveryDate = new Date(formData.get("deliveryDate"));
  if (Number.isNaN(deliveryDate.getTime()) || deliveryDate.getTime() < Date.now() + 24 * 60 * 60 * 1000) {
    deliveryDateInput.setCustomValidity("Please choose a delivery time at least 24 hours from now.");
    deliveryDateInput.reportValidity();
    return;
  }

  const name = formData.get("name").trim();
  const area = formData.get("area");
  const details = formData.get("details").trim();
  const requestedDelivery = deliveryDate.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  const message = `வணக்கம் MM Cakes & Homemade! என் பெயர் ${name}. டெலிவரி ஊர்: ${area}. டெலிவரி நேரம்: ${requestedDelivery}. ${details}`;
  const recipient = WHATSAPP_NUMBER ? `${WHATSAPP_NUMBER}?` : "?";
  window.open(`https://wa.me/${recipient}text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
});
