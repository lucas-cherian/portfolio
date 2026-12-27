/* HYBRID ORBITAL NAVIGATION */

const header = document.getElementById("header");
const navigation = header.querySelector(".navigation");

const waypoints = [
    ...navigation.querySelectorAll(".nav-waypoint")
];

const progressLine = document.getElementById("nav-progress");

const menuToggle = document.getElementById("nav-toggle");

const currentSectionLabel = document.getElementById(
    "nav-current-section"
);

const sections = waypoints.map(waypoint => {
    return document.querySelector(
        waypoint.getAttribute("href")
    );
});

const mobileNavigation = window.matchMedia(
    "(max-width: 768px)"
);

/* NAVIGATION STATE */

let activeSection = -1;
let navigationTicking = false;

/* MOBILE MENU */

function setMenuState(isOpen) {

    navigation.classList.toggle("menu-open", isOpen);

    menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation"
    );
}

menuToggle.addEventListener("click", () => {

    const isOpen = navigation.classList.contains(
        "menu-open"
    );

    setMenuState(!isOpen);
});

/* CLOSE MENU WHEN A LINK IS SELECTED */

navigation.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

        setMenuState(false);
    });
});

/* CLOSE MENU WHEN CLICKING OUTSIDE */

document.addEventListener("click", event => {

    if (!header.contains(event.target)) {
        setMenuState(false);
    }
});

/* ESCAPE KEY */

document.addEventListener("keydown", event => {

    if (
        event.key === "Escape" &&
        navigation.classList.contains("menu-open")
    ) {

        setMenuState(false);
        menuToggle.focus();
    }
});

/* RESET MENU ON SCREEN SIZE CHANGE */

mobileNavigation.addEventListener("change", () => {

    setMenuState(false);
});

/* ACTIVE WAYPOINT */

function updateActiveWaypoint(index) {

    if (index === activeSection) return;

    activeSection = index;

    waypoints.forEach((waypoint, i) => {

        waypoint.classList.toggle(
            "active",
            i === index
        );

        waypoint.classList.toggle(
            "passed",
            i < index
        );

        if (i === index) {

            waypoint.setAttribute(
                "aria-current",
                "location"
            );

        } else {

            waypoint.removeAttribute("aria-current");
        }
    });

    currentSectionLabel.textContent =
        waypoints[index]
            .querySelector(".waypoint-label")
            .textContent
            .toUpperCase();
}

/* CONTINUOUS SCROLL TRACKING */

function updateNavigation() {

    const scroll = window.scrollY;
    const viewportHeight = window.innerHeight;

    /* SHOW OR HIDE NAVIGATION */

    const shouldShow =
    document.body.classList.contains("project-page") ||
    scroll > 80;

    header.classList.toggle(
        "visible",
        shouldShow
    );

    if (!shouldShow) {
        setMenuState(false);
    }

    /* DETERMINE CURRENT SECTION */

    const referencePoint =
        scroll + viewportHeight * 0.35;

    const sectionPositions = sections.map(section => {

        return section.getBoundingClientRect().top + scroll;
    });

    let currentIndex = 0;

    for (let i = 0; i < sections.length; i++) {

        if (referencePoint >= sectionPositions[i]) {
            currentIndex = i;
        }
    }

    /* CALCULATE PROGRESS BETWEEN WAYPOINTS */

    let progress = currentIndex;

    if (currentIndex < sections.length - 1) {

        const currentPosition =
            sectionPositions[currentIndex];

        const nextPosition =
            sectionPositions[currentIndex + 1];

        const distance = Math.max(
            nextPosition - currentPosition,
            1
        );

        const sectionProgress = Math.min(
            Math.max(
                (referencePoint - currentPosition) / distance,
                0
            ),
            1
        );

        progress += sectionProgress;
    }

    /* ENSURE CONTACT ACTIVATES AT THE PAGE END */

    const atBottom =
        scroll + viewportHeight >=
        document.documentElement.scrollHeight - 5;

    if (atBottom) {

        currentIndex = sections.length - 1;
        progress = currentIndex;
    }

    if (scroll <= 1) {

        currentIndex = 0;
        progress = 0;
    }

    /* UPDATE PROGRESS LINE */

    const normalizedProgress =
        progress / Math.max(sections.length - 1, 1);

    progressLine.style.transform =
        `scaleX(${normalizedProgress})`;

    updateActiveWaypoint(currentIndex);
}

/* OPTIMIZED SCROLL LISTENER */

function requestNavigationUpdate() {

    if (navigationTicking) return;

    navigationTicking = true;

    requestAnimationFrame(() => {

        updateNavigation();

        navigationTicking = false;
    });
}

window.addEventListener(
    "scroll",
    requestNavigationUpdate,
    { passive: true }
);

window.addEventListener(
    "resize",
    requestNavigationUpdate
);

window.addEventListener(
    "load",
    requestNavigationUpdate
);

/* ACCOUNT FOR EXPANDING EXPERIENCE CARDS */

const navigationResizeObserver = new ResizeObserver(
    requestNavigationUpdate
);

sections.forEach(section => {

    navigationResizeObserver.observe(section);
});

/* INITIALIZE */

updateNavigation();