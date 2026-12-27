/* MODULE IMPORTS */

import "./background.js";
import "./skills.js";
import "./beyond.js";
import "./projects.js";
import "./experience.js";
import "./navigation.js";

/* RESET SCROLL POSITION ON REFRESH */

if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
}

window.addEventListener("load", () => {

    if (!window.location.hash) {

        window.scrollTo({
            top: 0,
            behavior: "instant"
        });
    }
});

/* HOMEPAGE SCROLL INDICATOR */

const scrollIndicator = document.querySelector(
    ".scroll-indicator"
);

function updateScrollIndicator() {

    const hidden = window.scrollY > 50;

    scrollIndicator.classList.toggle(
        "hidden",
        hidden
    );

    scrollIndicator.tabIndex = hidden ? -1 : 0;
}

window.addEventListener(
    "scroll",
    updateScrollIndicator,
    { passive: true }
);

updateScrollIndicator();