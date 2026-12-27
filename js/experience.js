/* SMOOTH EXPERIENCE ACCORDION */

const experienceCards = [
    ...document.querySelectorAll(".experience-card")
];

const experienceReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

const experienceAnimations = new Map();

const animationDuration = 350;
const animationEasing = "cubic-bezier(0.25, 0.8, 0.25, 1)";

/* ANIMATE CARD */

function animateExperience(card, shouldOpen) {

    const header = card.querySelector(".experience-header");
    const body = card.querySelector(".experience-body");

    const startHeight = card.getBoundingClientRect().height;

    const previous = experienceAnimations.get(card);

    if (previous) {
        previous.height.cancel();
        previous.content.cancel();
        experienceAnimations.delete(card);
    }

    card.style.height = "";

    if (experienceReducedMotion.matches) {
        card.open = shouldOpen;
        return;
    }

    /* Measure the expanded and collapsed heights */

    card.open = true;

    const expandedHeight =
        card.getBoundingClientRect().height;

    const borderHeight =
        card.offsetHeight - card.clientHeight;

    const collapsedHeight =
        header.offsetHeight + borderHeight;

    const endHeight = shouldOpen
        ? expandedHeight
        : collapsedHeight;

    card.style.height = `${startHeight}px`;
    body.style.overflow = "hidden";
    /* Animate the card height */

    const heightAnimation = card.animate(
        [
            { height: `${startHeight}px` },
            { height: `${endHeight}px` }
        ],
        {
            duration: animationDuration,
            easing: animationEasing,
            fill: "both"
        }
    );

    /* Animate the content */

    const contentAnimation = body.animate(
        [
            {
                opacity: shouldOpen ? 0 : 1,
                transform: shouldOpen
                    ? "translateY(-6px)"
                    : "translateY(0)"
            },
            {
                opacity: shouldOpen ? 1 : 0,
                transform: shouldOpen
                    ? "translateY(0)"
                    : "translateY(-6px)"
            }
        ],
        {
            duration: animationDuration,
            easing: animationEasing,
            fill: "both"
        }
    );

    experienceAnimations.set(card, {
        height: heightAnimation,
        content: contentAnimation,
        opening: shouldOpen
    });

    /* Clean up after animation */

    heightAnimation.onfinish = () => {

        card.open = shouldOpen;

        card.style.height = "";
        body.style.overflow = "";

        heightAnimation.cancel();
        contentAnimation.cancel();

        experienceAnimations.delete(card);
    };
}

/* INITIALIZE EXPERIENCE CARDS */

experienceCards.forEach(card => {

    const header = card.querySelector(".experience-header");

    // Replace native exclusive grouping with animated grouping.
    card.removeAttribute("name");

    header.addEventListener("click", event => {

        event.preventDefault();

        const currentAnimation =
            experienceAnimations.get(card);

        const isOpen = currentAnimation
            ? currentAnimation.opening
            : card.open;

        if (!isOpen) {

            // Smoothly close other experience cards.

            experienceCards.forEach(otherCard => {

                if (otherCard === card) return;

                const otherAnimation =
                    experienceAnimations.get(otherCard);

                const otherIsOpen = otherAnimation
                    ? otherAnimation.opening
                    : otherCard.open;

                if (otherIsOpen) {
                    animateExperience(otherCard, false);
                }
            });
        }

        animateExperience(card, !isOpen);
    });
});