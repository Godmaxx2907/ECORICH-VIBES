// ECORICH VIBES LLP — Interactive UI Enhancements

document.documentElement.classList.add("js-enabled");

document.addEventListener("DOMContentLoaded", function () {
    const navbar = document.querySelector(".navbar");
    const navToggle = document.querySelector(".nav-toggle");
    const navLinks = document.querySelector(".nav-links");
    const navBackdrop = document.getElementById("nav-backdrop");

    // 1. Sticky Navbar scroll elevation
    function updateNavbarScroll() {
        if (!navbar) return;
        if (window.scrollY > 12) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }
    }

    updateNavbarScroll();
    window.addEventListener("scroll", updateNavbarScroll, { passive: true });

    // 2. Accessible Mobile Navigation Drawer
    function setMenuOpen(isOpen) {
        if (!navToggle || !navLinks) return;
        navToggle.classList.toggle("is-open", isOpen);
        navToggle.setAttribute("aria-expanded", String(isOpen));
        navLinks.classList.toggle("is-open", isOpen);
        if (navBackdrop) {
            navBackdrop.classList.toggle("is-open", isOpen);
        }
        document.body.style.overflow = isOpen ? "hidden" : "";
    }

    if (navToggle && navLinks) {
        navToggle.addEventListener("click", function () {
            const expanded = navToggle.getAttribute("aria-expanded") === "true";
            setMenuOpen(!expanded);
        });

        if (navBackdrop) {
            navBackdrop.addEventListener("click", function () {
                setMenuOpen(false);
            });
        }

        navLinks.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                setMenuOpen(false);
            });
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && navLinks.classList.contains("is-open")) {
                setMenuOpen(false);
                navToggle.focus();
            }
        });

        window.addEventListener("resize", function () {
            if (window.innerWidth > 860 && navLinks.classList.contains("is-open")) {
                setMenuOpen(false);
            }
        });
    }

    // 3. Home page section scrollspy for active nav links
    if (window.location.pathname === "/") {
        const trackedSections = ["categories", "about", "contact"]
            .map(function (id) {
                return document.getElementById(id);
            })
            .filter(Boolean);

        const navSectionLinks = document.querySelectorAll("[data-nav-section]");

        function updateActiveSection() {
            const scrollPos = window.scrollY + 140;
            let activeId = "home";

            trackedSections.forEach(function (section) {
                if (section.offsetTop <= scrollPos) {
                    activeId = section.id;
                }
            });

            navSectionLinks.forEach(function (link) {
                const target = link.getAttribute("data-nav-section");
                link.classList.toggle("active", target === activeId);
            });
        }

        if (trackedSections.length > 0) {
            updateActiveSection();
            window.addEventListener("scroll", updateActiveSection, { passive: true });
        }
    }

    // 4. Subtle Scroll-Reveal Animations (respecting prefers-reduced-motion)
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const revealTargets = document.querySelectorAll(
        ".section-header, .category-card, .product-card, .feature-card, .info-card, .order-card, .cart-card, .checkout-form, .order-summary, .product-detail, .cta"
    );

    if (!prefersReducedMotion && "IntersectionObserver" in window && revealTargets.length > 0) {
        revealTargets.forEach(function (el) {
            el.classList.add("reveal-item");
        });

        // Apply gentle stagger delay to sibling cards inside grids
        document.querySelectorAll(".grid, .category-grid, .features-grid, .info-split-grid").forEach(function (grid) {
            const items = grid.querySelectorAll(".reveal-item");
            items.forEach(function (item, idx) {
                const delay = Math.min(idx % 4, 3) * 65;
                item.style.setProperty("--reveal-delay", delay + "ms");
            });
        });

        const observer = new IntersectionObserver(
            function (entries, obs) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        obs.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.08,
                rootMargin: "0px 0px -32px 0px"
            }
        );

        revealTargets.forEach(function (el) {
            observer.observe(el);
        });
    }

    // 5. Graceful fallback for missing product images
    const fallbackSvg =
        "data:image/svg+xml;charset=UTF-8," +
        encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">' +
                '<rect width="480" height="360" fill="#ebf1e8"/>' +
                '<circle cx="240" cy="146" r="46" fill="#d3e3cf"/>' +
                '<path d="M240 120c-16 12-22 30-10 46 16-6 26-22 10-46zm0 0c18 10 26 28 12 46-12-6-20-20-12-46z" fill="#166534"/>' +
                '<text x="240" y="232" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="600" fill="#14532d">ECORICH VIBES LLP</text>' +
                '<text x="240" y="256" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#4b5e50">Product Image Preview</text>' +
            '</svg>'
        );

    function applyImageFallback(img) {
        if (!img || img.dataset.fallbackApplied === "true") return;
        img.dataset.fallbackApplied = "true";
        img.src = fallbackSvg;
        img.classList.add("img-placeholder");
        const zoomTrigger = img.closest(".product-zoom-trigger");
        if (zoomTrigger) {
            zoomTrigger.setAttribute("data-lightbox-src", fallbackSvg);
        }
    }

    document.querySelectorAll(".product-card img, .product-image img, .cart-card img").forEach(function (img) {
        img.addEventListener("error", function () {
            applyImageFallback(img);
        });
        if (img.complete && img.naturalWidth === 0) {
            applyImageFallback(img);
        }
    });

    // 6. Product image lightbox modal
    const lightbox = document.getElementById("image-lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxCaption = document.getElementById("lightbox-caption");

    function closeLightbox() {
        if (!lightbox) return;
        lightbox.setAttribute("hidden", "");
        document.body.style.overflow = "";
    }

    if (lightbox && lightboxImg) {
        document.querySelectorAll("[data-lightbox-src]").forEach(function (trigger) {
            trigger.addEventListener("click", function () {
                lightboxImg.src = trigger.getAttribute("data-lightbox-src") || "";
                lightboxImg.alt = trigger.getAttribute("data-lightbox-alt") || "";
                if (lightboxCaption) {
                    lightboxCaption.textContent = trigger.getAttribute("data-lightbox-alt") || "";
                }
                lightbox.removeAttribute("hidden");
                document.body.style.overflow = "hidden";
            });
        });

        lightbox.querySelectorAll("[data-lightbox-close]").forEach(function (btn) {
            btn.addEventListener("click", closeLightbox);
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && !lightbox.hasAttribute("hidden")) {
                closeLightbox();
            }
        });
    }

    // 7. Friendly inline form validation feedback
    document.querySelectorAll("form.validated-form").forEach(function (form) {
        const inputs = form.querySelectorAll("input, textarea");

        function validateField(field) {
            const wrapper = field.closest(".form-field");
            const errorEl = wrapper ? wrapper.querySelector(".field-error") : null;
            let message = "";

            if (field.hasAttribute("required") && !field.value.trim()) {
                message = "This field is required.";
            } else if (!field.checkValidity()) {
                if (field.type === "tel") {
                    message = "Please enter a valid 10-digit phone or WhatsApp number.";
                } else if (field.hasAttribute("minlength")) {
                    message = "Please enter at least " + field.getAttribute("minlength") + " characters.";
                } else {
                    message = field.validationMessage;
                }
            }

            field.classList.toggle("is-invalid", Boolean(message));
            if (errorEl) {
                errorEl.textContent = message;
            }
            return !message;
        }

        inputs.forEach(function (field) {
            field.addEventListener("blur", function () {
                validateField(field);
            });
            field.addEventListener("input", function () {
                if (field.classList.contains("is-invalid")) {
                    validateField(field);
                }
            });
        });

        form.addEventListener("submit", function (event) {
            let allValid = true;
            let firstInvalid = null;

            inputs.forEach(function (field) {
                const valid = validateField(field);
                if (!valid) {
                    allValid = false;
                    if (!firstInvalid) firstInvalid = field;
                }
            });

            if (!allValid) {
                event.preventDefault();
                if (firstInvalid) firstInvalid.focus();
            }
        });
    });
});
