const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbwxqSA7b_UW11xbDmD4eSC0v4_2fzlIg_xsg2jpvpcV2zC9RvHl8ki1y3Z1mMFDgkib2g/exec";

const yearElement = document.getElementById("year");
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const submitBtn = document.getElementById("submitBtn");
const bgGlowLayer = document.getElementById("bgGlowLayer");
const navLogoLink = document.getElementById("navLogoLink");
const heroTypingSection = document.getElementById("heroTypingSection");
const heroTypedLine1 = document.getElementById("heroTypedLine1");
const heroTypedLine2Prefix = document.getElementById("heroTypedLine2Prefix");
const heroTypedHighlight = document.getElementById("heroTypedHighlight");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

function initScrollAnimations() {
  const revealTargets = [
    ...document.querySelectorAll("main section > div"),
    ...document.querySelectorAll("section h2"),
    ...document.querySelectorAll("section p"),
    ...document.querySelectorAll("section article"),
    ...document.querySelectorAll("#contact form"),
  ];

  revealTargets.forEach((element, index) => {
    if (!(element instanceof HTMLElement)) return;
    element.setAttribute("data-reveal", "");
    element.style.setProperty("--reveal-delay", `${(index % 6) * 70}ms`);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        } else {
          entry.target.classList.remove("is-visible");
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -20px 0px" }
  );

  revealTargets.forEach((element) => observer.observe(element));
}

function initBackgroundParallax() {
  if (!bgGlowLayer) return;

  const glows = bgGlowLayer.querySelectorAll(".bg-glow");
  if (!glows.length) return;

  let ticking = false;

  const updateParallax = () => {
    const scrollY = window.scrollY;
    glows.forEach((glow, index) => {
      const speed = 0.04 + index * 0.02;
      glow.style.transform = `translate3d(0, ${scrollY * speed}px, 0)`;
    });
    ticking = false;
  };

  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateParallax);
  });
}

function initHeroTyping() {
  if (!heroTypingSection || !heroTypedLine1 || !heroTypedLine2Prefix || !heroTypedHighlight) return;

  const line1 = "Hi, I'm Shiva Chak.";
  const line2Prefix = "Building clean and ";
  const line2Highlight = "modern web experiences";
  const fullLength = line1.length + line2Prefix.length + line2Highlight.length;

  let timerId = null;
  let step = 0;
  let hasPlayedInCurrentView = false;

  const clearTypedText = () => {
    heroTypedLine1.textContent = "";
    heroTypedLine2Prefix.textContent = "";
    heroTypedHighlight.textContent = "";
  };

  const scheduleNext = (ms) => {
    timerId = window.setTimeout(runTypingFrame, ms);
  };

  const runTypingFrame = () => {
    if (step <= line1.length) {
      heroTypedLine1.textContent = line1.slice(0, step);
      heroTypedLine2Prefix.textContent = "";
      heroTypedHighlight.textContent = "";
    } else if (step <= line1.length + line2Prefix.length) {
      heroTypedLine1.textContent = line1;
      const prefixChars = step - line1.length;
      heroTypedLine2Prefix.textContent = line2Prefix.slice(0, prefixChars);
      heroTypedHighlight.textContent = "";
    } else {
      heroTypedLine1.textContent = line1;
      heroTypedLine2Prefix.textContent = line2Prefix;
      const highlightChars = step - line1.length - line2Prefix.length;
      heroTypedHighlight.textContent = line2Highlight.slice(0, highlightChars);
    }

    if (step < fullLength) {
      step += 1;
      scheduleNext(62);
      return;
    }

    // Animation completed once for this visible session.
    hasPlayedInCurrentView = true;
    timerId = null;
  };

  const stopTyping = () => {
    if (timerId) {
      window.clearTimeout(timerId);
      timerId = null;
    }
    clearTypedText();
    step = 0;
    hasPlayedInCurrentView = false;
  };

  const startTyping = () => {
    if (hasPlayedInCurrentView) return;
    stopTyping();
    runTypingFrame();
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          startTyping();
        } else {
          stopTyping();
        }
      });
    },
    { threshold: 0.35 }
  );

  observer.observe(heroTypingSection);
}

initScrollAnimations();
initBackgroundParallax();
initHeroTyping();

navLogoLink?.addEventListener("click", (event) => {
  event.preventDefault();
  window.location.reload();
});

contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (APPS_SCRIPT_URL.includes("PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE")) {
    formStatus.textContent = "Please add your Google Apps Script URL in script.js first.";
    formStatus.className = "text-sm text-amber-400";
    return;
  }

  const formData = new FormData(contactForm);
  const payload = {
    name: formData.get("name")?.toString().trim(),
    email: formData.get("email")?.toString().trim(),
    message: formData.get("message")?.toString().trim(),
  };

  if (!payload.name || !payload.email || !payload.message) {
    formStatus.textContent = "Please fill all fields.";
    formStatus.className = "text-sm text-amber-400";
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Sending...";
  formStatus.textContent = "";

  try {
    const requestBody = new URLSearchParams();
    requestBody.append("name", payload.name);
    requestBody.append("email", payload.email);
    requestBody.append("message", payload.message);

    const response = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      body: requestBody,
    });

    // In no-cors mode response is opaque. If fetch resolves, request was sent.
    if (response.type !== "opaque" && !response.ok) {
      throw new Error("Failed to submit form");
    }

    formStatus.textContent = "Thanks! Your message has been sent.";
    formStatus.className = "text-sm text-emerald-400";
    contactForm.reset();
  } catch (error) {
    formStatus.textContent = "Could not send right now. Please try again.";
    formStatus.className = "text-sm text-rose-400";
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Send Message";
  }
});

// Scroll to Top Button Logic
const scrollToTopBtn = document.getElementById("scrollToTopBtn");

window.addEventListener("scroll", () => {
  if (window.scrollY > 300) {
    scrollToTopBtn.classList.remove("opacity-0", "pointer-events-none", "translate-y-4");
    scrollToTopBtn.classList.add("opacity-100", "pointer-events-auto", "translate-y-0");
  } else {
    scrollToTopBtn.classList.add("opacity-0", "pointer-events-none", "translate-y-4");
    scrollToTopBtn.classList.remove("opacity-100", "pointer-events-auto", "translate-y-0");
  }
});

scrollToTopBtn.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});
