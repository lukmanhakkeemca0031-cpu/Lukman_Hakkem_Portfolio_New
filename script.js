// Disable browser scroll restoration so page always starts at top on refresh
if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}
window.scrollTo(0, 0);

$(document).ready(function () {
  const $headerArea = $(".header-area");
  const $navbar = $(".navbar");
  const $menuIcon = $(".menu_icon");
  const $navLinks = $(".header ul li a");

  // -----------------------------------------------------
  // Mobile menu toggle
  // -----------------------------------------------------
  $menuIcon.on("click", function () {
    $navbar.toggleClass("active");
    $(this).find("i").toggleClass("fa-bars fa-times");
  });

  // Close mobile menu when a nav link is clicked
  $navLinks.on("click", function () {
    $navbar.removeClass("active");
    $menuIcon.find("i").removeClass("fa-times").addClass("fa-bars");
  });

  // -----------------------------------------------------
  // Sticky header + active section tracking on scroll
  // -----------------------------------------------------
  $(window).on("scroll", function () {
    $headerArea.toggleClass("sticky", $(this).scrollTop() > 1);
    updateActiveSection();
  });

  // -----------------------------------------------------
  // Smooth scroll navigation
  // -----------------------------------------------------
  $navLinks.on("click", function (e) {
    e.preventDefault();

    const $this = $(this);
    const target = $this.attr("href");

    if (target === "#home") {
      $("html, body").animate({ scrollTop: 0 }, 500, function () {
        $navLinks.removeClass("active");
        $this.addClass("active");
      });
      return;
    }

    const doScroll = function () {
      const stickyHeight = $headerArea.outerHeight();
      const offset = $(target).offset().top - stickyHeight - 50;

      $("html, body").animate(
        { scrollTop: Math.max(1, offset) },
        500,
        function () {
          // Set active only after scroll settles — avoids updateActiveSection()
          // firing mid-animation and overwriting the active class
          $navLinks.removeClass("active");
          $this.addClass("active");
        },
      );
    };

    if (!$headerArea.hasClass("sticky")) {
      // Force sticky + reflow first, then measure offset in the stable layout
      $(window).scrollTop(1);
      setTimeout(doScroll, 50);
    } else {
      doScroll();
    }
  });

  // -----------------------------------------------------
  // Scroll-reveal animations
  // -----------------------------------------------------
  ScrollReveal({
    distance: "100px",
    duration: 2000,
    delay: 200,
  });

  ScrollReveal().reveal(
    ".header a, .profile-photo, .about-content, .education",
    {
      origin: "left",
    },
  );
  ScrollReveal().reveal(
    ".header ul, .profile-text, .about-skills, .internship",
    {
      origin: "right",
    },
  );
  ScrollReveal().reveal(".project-title, .contact-title", {
    origin: "top",
  });
  ScrollReveal().reveal(".projects, .contact", {
    origin: "bottom",
  });

  // Set active nav item on page load
  updateActiveSection();

  // -----------------------------------------------------
  // Footer year
  // -----------------------------------------------------
  $("#year").text(new Date().getFullYear());

  // -----------------------------------------------------
  // Contact form submission
  // -----------------------------------------------------
  const scriptURL = "https://script.google.com/macros/s/abc/exec"; // Replace with your actual Google Apps Script URL
  const form = document.forms["submitToGoogleSheet"];
  const msg = document.getElementById("msg");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector(".submit");
    submitBtn.value = "Sending...";
    submitBtn.disabled = true;

    fetch(scriptURL, { method: "POST", body: new FormData(form) })
      .then(() => {
        msg.textContent = "Message sent successfully";
        msg.style.color = "#4CAF50";
        setTimeout(() => {
          msg.textContent = "";
        }, 5000);
        form.reset();
      })
      .catch((error) => {
        msg.textContent = "Failed to send message. Please try again.";
        msg.style.color = "#ff4444";
        console.error("Error!", error.message);
      })
      .finally(() => {
        submitBtn.value = "Send Message";
        submitBtn.disabled = false;
      });
  });
});

// =====================================================
// Highlight the active nav link based on scroll position
// =====================================================
function updateActiveSection() {
  const $window = $(window);
  const $navLinks = $(".header ul li a");
  const scrollPosition = $window.scrollTop();

  // At the very top of the page
  if (scrollPosition === 0) {
    $navLinks.removeClass("active");
    $navLinks.filter("[href='#home']").addClass("active");
    return;
  }

  // Scrolled to the bottom — highlight Contact
  if (scrollPosition + $window.height() >= $(document).height() - 5) {
    $navLinks.removeClass("active");
    $navLinks.filter("[href='#contact']").addClass("active");
    return;
  }

  // Use a focus point: sticky header bottom + small offset
  const headerHeight = $(".header-area").outerHeight();
  const focusPoint = scrollPosition + headerHeight + 30;

  $("#home, section[id]").each(function () {
    const $section = $(this);
    const target = $section.attr("id");
    const offset = $section.offset().top;
    const height = $section.outerHeight();

    if (focusPoint >= offset && focusPoint < offset + height) {
      $navLinks.removeClass("active");
      $navLinks.filter("[href='#" + target + "']").addClass("active");
    }
  });
}
