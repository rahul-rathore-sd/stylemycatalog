    document.addEventListener("DOMContentLoaded", function () {
    const menuBtn = document.querySelector(".menu-btn");
    const navLinks = document.getElementById("nav-links");
    const submenuToggles = document.querySelectorAll(".nav-submenu-toggle");

    // Existing mobile menu toggle (adapt if you already have this)
    if (menuBtn && navLinks) {
        menuBtn.addEventListener("click", function () {
            const isOpen = navLinks.classList.contains("is-open");
            navLinks.classList.toggle("is-open");
            menuBtn.setAttribute("aria-expanded", String(!isOpen));
        });
    }

    // Submenu toggle for mobile (and optional desktop click)
    submenuToggles.forEach(function (toggle) {
        toggle.addEventListener("click", function () {
            const expanded = toggle.getAttribute("aria-expanded") === "true";
            const submenuId = toggle.getAttribute("aria-controls");
            const submenu = document.getElementById(submenuId);
            if (!submenu) return;

            // Close other submenus (optional)
            document.querySelectorAll(".nav-submenu.is-open").forEach(function (other) {
                if (other.id !== submenuId) {
                    other.classList.remove("is-open");
                    const otherToggle = document.querySelector(
                        `.nav-submenu-toggle[aria-controls="${other.id}"]`
                    );
                    if (otherToggle) {
                        otherToggle.setAttribute("aria-expanded", "false");
                    }
                }
            });

            // Toggle current
            submenu.classList.toggle("is-open");
            toggle.setAttribute("aria-expanded", String(!expanded));
        });
    });

    // Close mobile menu when clicking a normal link
    if (navLinks) {
        navLinks.addEventListener("click", function (e) {
            const target = e.target;
            if (target.tagName === "A" && !target.closest(".nav-item-has-submenu")) {
                navLinks.classList.remove("is-open");
                if (menuBtn) {
                    menuBtn.setAttribute("aria-expanded", "false");
                }
            }
        });
    }
});