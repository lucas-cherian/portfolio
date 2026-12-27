/* INTERACTIVE 3D PROJECT CAROUSEL */

const viewport = document.querySelector(".carousel-viewport");
const cards = [...document.querySelectorAll(".carousel-track .project-card")];

const previousButton = document.getElementById("carousel-prev");
const nextButton = document.getElementById("carousel-next");

const indicators = document.querySelector(".carousel-indicators");

const currentCounter = document.getElementById("current-project");
const totalCounter = document.getElementById("total-projects");

const carouselReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

/* CAROUSEL SETTINGS */

const carouselSettings = {
    dragSensitivity: 0.004,
    momentum: 160,
    smoothing: 0.12,
    minimumDrag: 6,
    maximumMomentum: 1.5
};

const projectCount = cards.length;
const angleStep = 360 / Math.max(projectCount, 1);

/* CAROUSEL STATE */

let rotation = 0;
let targetRotation = 0;

let dragging = false;
let moved = false;
let suppressClick = false;

let startX = 0;
let startY = 0;
let startRotation = 0;

let lastX = 0;
let lastTime = 0;
let velocity = 0;

let activePointer = null;
let activeProject = -1;
let animationFrame = null;

/* HELPER FUNCTIONS */

function wrap(value, length) {
    return ((value % length) + length) % length;
}

function clampCarousel(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

function formatProjectNumber(number) {
    return String(number).padStart(2, "0");
}

/* CREATE PROJECT INDICATORS */

const dots = cards.map((card, index) => {
    const dot = document.createElement("button");

    dot.type = "button";
    dot.className = "carousel-dot";

    dot.setAttribute(
        "aria-label",
        `Show project ${index + 1}`
    );

    dot.addEventListener("click", () => {
        goToProject(index);
    });

    indicators.appendChild(dot);

    return dot;
});

totalCounter.textContent = formatProjectNumber(projectCount);

/* UPDATE ACTIVE PROJECT */

function updateActiveProject(index) {

    if (index === activeProject) return;

    activeProject = index;

    cards.forEach((card, cardIndex) => {
        const isActive = cardIndex === index;

        card.classList.toggle("active", isActive);
        card.inert = !isActive;

        card.setAttribute(
            "aria-hidden",
            String(!isActive)
        );
    });

    dots.forEach((dot, dotIndex) => {
        const isActive = dotIndex === index;

        dot.classList.toggle("active", isActive);

        dot.setAttribute(
            "aria-current",
            String(isActive)
        );
    });

    currentCounter.textContent =
        formatProjectNumber(index + 1);
}

/* RENDER CAROUSEL */

function renderCarousel() {

    const mobile = viewport.clientWidth < 700;

    const radiusX = mobile
        ? viewport.clientWidth * 0.38
        : Math.min(viewport.clientWidth * 0.32, 340);

    const radiusZ = mobile ? 170 : 280;

    const nearestProject = wrap(
        Math.round(rotation),
        projectCount
    );

    cards.forEach((card, index) => {

        const angle = (index - rotation) * angleStep;
        const radians = angle * Math.PI / 180;

        const depth = Math.cos(radians);
        const depthProgress = (depth + 1) / 2;

        const x = Math.sin(radians) * radiusX;
        const z = (depth - 1) * radiusZ;

        const y = (1 - depthProgress) * 30;

        const scale = 0.82 + depthProgress * 0.18;
        const opacity = 0.18 + depthProgress * 0.82;

        const tilt = -Math.sin(radians) * 28;

        card.style.transform = `
            translate(-50%, -50%)
            translate3d(${x}px, ${y}px, ${z}px)
            rotateY(${tilt}deg)
            scale(${scale})
        `;

        card.style.opacity = opacity;

        card.style.zIndex =
            Math.round(depthProgress * 100);
    });

    updateActiveProject(nearestProject);
}

/* SMOOTH ROTATION */

function animateCarousel() {

    animationFrame = null;

    const difference = targetRotation - rotation;

    if (Math.abs(difference) < 0.001) {

        rotation = targetRotation;

        renderCarousel();
        return;
    }

    rotation += difference * carouselSettings.smoothing;

    renderCarousel();

    animationFrame = requestAnimationFrame(
        animateCarousel
    );
}

function startAnimation() {

    if (carouselReducedMotion.matches) {

        rotation = targetRotation;
        renderCarousel();

        return;
    }

    if (animationFrame === null) {

        animationFrame = requestAnimationFrame(
            animateCarousel
        );
    }
}

function stopAnimation() {

    if (animationFrame !== null) {

        cancelAnimationFrame(animationFrame);
        animationFrame = null;
    }
}

/* PROJECT NAVIGATION */

function goToProject(index) {

    const nearest = Math.round(targetRotation);

    let difference = wrap(
        index - nearest,
        projectCount
    );

    if (difference > projectCount / 2) {
        difference -= projectCount;
    }

    targetRotation = nearest + difference;

    startAnimation();
}

function nextProject() {

    targetRotation = Math.round(targetRotation) + 1;

    startAnimation();
}

function previousProject() {

    targetRotation = Math.round(targetRotation) - 1;

    startAnimation();
}

nextButton.addEventListener("click", nextProject);
previousButton.addEventListener("click", previousProject);

/* START DRAGGING */

viewport.addEventListener("pointerdown", event => {

    if (event.button !== 0 || activePointer !== null) {
        return;
    }

    if (projectCount < 2) return;

    stopAnimation();

    activePointer = event.pointerId;

    dragging = true;
    moved = false;
    suppressClick = false;

    startX = event.clientX;
    startY = event.clientY;
    startRotation = rotation;

    lastX = event.clientX;
    lastTime = performance.now();

    velocity = 0;

    targetRotation = rotation;
});

/* DRAG MOVEMENT */

window.addEventListener("pointermove", event => {

    if (!dragging || event.pointerId !== activePointer) {
        return;
    }

    const deltaX = event.clientX - startX;
    const deltaY = event.clientY - startY;

    if (!moved) {

        if (
            Math.abs(deltaY) > Math.abs(deltaX) &&
            Math.abs(deltaY) > carouselSettings.minimumDrag
        ) {
            finishDrag(event, true);
            return;
        }

        if (Math.abs(deltaX) < carouselSettings.minimumDrag) {
            return;
        }

        moved = true;

        viewport.classList.add("dragging");
        viewport.setPointerCapture(event.pointerId);
    }

    const now = performance.now();
    const elapsed = Math.max(now - lastTime, 1);

    const instantVelocity =
        -(event.clientX - lastX) / elapsed;

    velocity = velocity * 0.6 + instantVelocity * 0.4;

    rotation =
        startRotation -
        deltaX * carouselSettings.dragSensitivity;

    targetRotation = rotation;

    lastX = event.clientX;
    lastTime = now;

    renderCarousel();
});

/* RELEASE AND MOMENTUM */

function finishDrag(event, cancelled = false) {

    if (!dragging || event.pointerId !== activePointer) {
        return;
    }

    dragging = false;

    viewport.classList.remove("dragging");

    if (viewport.hasPointerCapture(event.pointerId)) {
        viewport.releasePointerCapture(event.pointerId);
    }

    activePointer = null;

    if (moved) {

        suppressClick = true;

        const recentMovement =
            performance.now() - lastTime < 100;

        const momentum =
            cancelled ||
            !recentMovement ||
            carouselReducedMotion.matches
                ? 0
                : clampCarousel(
                    velocity *
                    carouselSettings.momentum *
                    carouselSettings.dragSensitivity,
                    -carouselSettings.maximumMomentum,
                    carouselSettings.maximumMomentum
                );

        targetRotation = Math.round(rotation + momentum);

    } else {

        targetRotation = Math.round(rotation);
    }

    startAnimation();
}

window.addEventListener("pointerup", event => {
    finishDrag(event);
});

window.addEventListener("pointercancel", event => {
    finishDrag(event, true);
});

/* PREVENT ACCIDENTAL PROJECT OPENING AFTER DRAG */

viewport.addEventListener("click", event => {

    if (suppressClick && event.detail !== 0) {

        event.preventDefault();
        event.stopPropagation();

        suppressClick = false;
    }

}, true);

viewport.addEventListener("dragstart", event => {
    event.preventDefault();
});

/* KEYBOARD NAVIGATION */

document.querySelector(".project-carousel")
    .addEventListener("keydown", event => {

        if (event.key === "ArrowLeft") {

            event.preventDefault();
            previousProject();
        }

        if (event.key === "ArrowRight") {

            event.preventDefault();
            nextProject();
        }
    });

/* RESPONSIVE UPDATES */

window.addEventListener("resize", renderCarousel);

/* INITIALIZE */

if (projectCount > 0) {

    previousButton.disabled = projectCount < 2;
    nextButton.disabled = projectCount < 2;

    renderCarousel();
}