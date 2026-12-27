import {
    initializeProjectNavigation
} from "./project-navigation.js";

initializeProjectNavigation([

    { id: "overview", label: "Overview" },

    { id: "methodology", label: "Methodology" },

    { id: "state-machine", label: "State Machine" },

    { id: "circuit-design", label: "Circuit Design" },

    { id: "implementation", label: "Implementation" },

    { id: "results", label: "Results" },

    { id: "takeaways", label: "Takeaways" }

]);
/* ==============================
   DESIGN METHODOLOGY
   ============================== */

const methodology = [
    {
        title: "Finite State Machine Design",
        description:
            "Defined the required sequence, assigned states and established the transitions between each state. An additional state bit was used to distinguish repeated output digits.",
        tags: ["State Assignment", "Sequential Logic"]
    },
    {
        title: "Excitation Tables",
        description:
            "Developed excitation tables to determine the flip-flop inputs required to transition between the present and subsequent states.",
        tags: ["Flip-Flops", "Truth Tables", "State Transitions"]
    },
    {
        title: "Karnaugh Maps",
        description:
            "Applied Karnaugh maps to simplify Boolean expressions and determine the logic functions required to implement the sequential circuit.",
        tags: ["Boolean Algebra", "K-Maps", "Logic Simplification"]
    },
    {
        title: "Circuit Optimization",
        description:
            "Compared alternative logic implementations, including sum-of-products, product-of-sums and NAND-based configurations, to reduce component requirements.",
        tags: ["Logic Gates", "NAND Logic", "Component Reduction"]
    },
    {
        title: "Multisim Simulation",
        description:
            "Implemented the digital logic circuit in Multisim and verified that the simulated circuit produced the intended sequential output.",
        tags: ["Multisim", "Circuit Simulation", "Verification"]
    },
    {
        title: "Physical Prototyping",
        description:
            "Constructed the circuit using physical integrated circuits and breadboard connections. Testing and troubleshooting investigated differences between simulated and physical behavior.",
        tags: ["Breadboarding", "Electronics", "Troubleshooting"]
    }
];

const methodButtons = document.querySelectorAll(".method-step");
const methodContent = document.querySelector(".method-content");

methodButtons.forEach(button => {

    button.addEventListener("click", () => {

        const step = methodology[Number(button.dataset.step)];

        methodButtons.forEach(item => {
            item.classList.remove("active");
            item.setAttribute("aria-pressed", "false");
        });

        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");

        document.getElementById("method-title").textContent =
            step.title;

        document.getElementById("method-description").textContent =
            step.description;

        document.getElementById("method-tags").replaceChildren(
            ...step.tags.map(tag => {
                const span = document.createElement("span");
                span.textContent = tag;
                return span;
            })
        );

        methodContent.classList.remove("refresh");
        void methodContent.offsetWidth;
        methodContent.classList.add("refresh");

    });

});


/* ==============================
   STATE MACHINE
   ============================== */

// Anonymized demonstration sequence

const sequence = [4, 0, 0, 6, 8, 2, 1, 7, 3];

const segmentMap = {
    0: ["a", "b", "c", "d", "e", "f"],
    1: ["b", "c"],
    2: ["a", "b", "d", "e", "g"],
    3: ["a", "b", "c", "d", "g"],
    4: ["b", "c", "f", "g"],
    5: ["a", "c", "d", "f", "g"],
    6: ["a", "c", "d", "e", "f", "g"],
    7: ["a", "b", "c"],
    8: ["a", "b", "c", "d", "e", "f", "g"],
    9: ["a", "b", "c", "d", "f", "g"]
};

let currentState = 0;
let running = false;
let interval = null;

const sequenceContainer =
    document.getElementById("state-sequence");

const runButton =
    document.getElementById("run-state");

const binaryBits =
    document.querySelectorAll(".bit");


/* Generate clickable states */

sequence.forEach((digit, index) => {

    const node = document.createElement("button");

    node.className = "state-node";
    node.innerHTML = `
        <span>S${index}</span>
        <strong>${digit}</strong>
    `;

    node.setAttribute(
        "aria-label",
        `State ${index}, digit ${digit}`
    );

    node.addEventListener("click", () => {
        pauseSimulation();
        currentState = index;
        updateDisplay();
    });

    sequenceContainer.appendChild(node);

});


/* Update the seven-segment display */

function updateDisplay() {

    const digit = sequence[currentState];

    const nextState =
        (currentState + 1) % sequence.length;

    // Highlight current state

    document.querySelectorAll(".state-node")
        .forEach((node, index) => {

            node.classList.toggle(
                "active",
                index === currentState
            );

            node.setAttribute(
                "aria-pressed",
                String(index === currentState)
            );

        });

    // Update state information

    document.getElementById("current-state").textContent =
        `S${currentState}`;

    document.getElementById("next-state").textContent =
        `S${nextState}`;

    // Update LED segments

    document.querySelectorAll(".segment").forEach(segment => {
        segment.classList.remove("lit");
    });

    segmentMap[digit].forEach(segment => {
        document.getElementById(`seg-${segment}`)
            .classList.add("lit");
    });

    document.getElementById("digit-display")
        .setAttribute("aria-label", `Displaying ${digit}`);

    // Convert digit to four-bit BCD

    const binary = digit.toString(2).padStart(4, "0");

    binaryBits.forEach((bit, index) => {
        bit.textContent = binary[index];
        bit.classList.toggle("on", binary[index] === "1");
    });

}


/* Advance to next state */

function advanceState() {

    currentState =
        (currentState + 1) % sequence.length;

    updateDisplay();

}


/* Run and pause */

function startSimulation() {

    if (running) return;

    running = true;

    runButton.textContent = "Pause";
    runButton.classList.add("running");

    interval = setInterval(advanceState, 1000);

}

function pauseSimulation() {

    running = false;

    clearInterval(interval);
    interval = null;

    runButton.textContent = "Run";
    runButton.classList.remove("running");

}


/* Control buttons */

document.getElementById("reset-state")
    .addEventListener("click", () => {

        pauseSimulation();
        currentState = 0;
        updateDisplay();

    });

document.getElementById("advance-state")
    .addEventListener("click", () => {

        pauseSimulation();
        advanceState();

    });

runButton.addEventListener("click", () => {

    if (running) {
        pauseSimulation();
    } else {
        startSimulation();
    }

});

document.addEventListener("visibilitychange", () => {
    if (document.hidden) pauseSimulation();
});

updateDisplay();


/* ==============================
   PROJECT IMAGES
   ============================== */

// Automatically detect images when they are added.

const images = import.meta.glob(
    "../assets/images/integrated-circuit/*.{jpg,jpeg,png,webp}",
    {
        eager: true,
        query: "?url",
        import: "default"
    }
);

const lightbox =
    document.getElementById("circuit-lightbox");

const lightboxImage =
    document.getElementById("lightbox-image");

const lightboxCaption =
    document.getElementById("lightbox-caption");


document.querySelectorAll(".image-slot")
    .forEach(slot => {

        const imageName = slot.dataset.image;

        const match = Object.entries(images).find(([path]) => {

            const filename = path.split("/").pop();

            return filename.replace(/\.[^.]+$/, "") === imageName;

        });

        // Keep placeholder if image has not been added.

        if (!match) return;

        const imageURL = match[1];
        const caption = slot.dataset.caption;

        const image = document.createElement("img");

        image.alt = caption;

        image.addEventListener("load", () => {

            slot.replaceChildren(image);
            slot.disabled = false;

            slot.addEventListener("click", () => {

                lightboxImage.src = imageURL;
                lightboxImage.alt = caption;
                lightboxCaption.textContent = caption;

                lightbox.showModal();

            });

        }, { once: true });

        image.src = imageURL;

    });


/* Close image viewer */

document.getElementById("close-lightbox")
    .addEventListener("click", () => {
        lightbox.close();
    });

lightbox.addEventListener("click", event => {

    if (event.target === lightbox) {

        const bounds = lightbox.getBoundingClientRect();

        if (
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom
        ) {
            lightbox.close();
        }

    }

});