import circuitImage from "../assets/images/ultrasonic/full-circuit.jpg";

import {
    initializeProjectNavigation
} from "./project-navigation.js";

initializeProjectNavigation([

    { id: "overview", label: "Overview" },

    { id: "architecture", label: "Architecture" },

    { id: "implementation", label: "Implementation" },

    { id: "results", label: "Results" },

    { id: "takeaways", label: "Takeaways" }

]);

/* SUBSYSTEM INFORMATION */

const subsystems = {

    transmission: {

        title: "Ultrasonic Transmission",

        description:
            "A 10 Hz burst gate controls the transmission of " +
            "periodic ultrasonic bursts. The 40 kHz clock provides " +
            "the carrier frequency used to drive the ultrasonic " +
            "transmitter. Each transmission initiates a new " +
            "measurement cycle.",

        components: [
            "10 Hz burst gate",
            "40 kHz clock",
            "Ultrasonic transmitter"
        ]

    },

    detection: {

        title: "Echo Detection & Signal Conditioning",

        description:
            "The ultrasonic receiver converts reflected acoustic " +
            "waves into an electrical signal. Two inverting " +
            "amplifier stages condition the received waveform. " +
            "A Schmitt trigger converts the conditioned signal " +
            "into a digital transition that can terminate the " +
            "measurement interval.",

        components: [
            "Ultrasonic receiver",
            "First inverting amplifier",
            "Second inverting amplifier",
            "Schmitt trigger"
        ]

    },

    timing: {

        title: "Digital Timing & Control",

        description:
            "The start-stop latch establishes the measurement " +
            "interval between transmission and echo detection. " +
            "During this interval, an AND gate enables pulses " +
            "from the 17.5 kHz timing clock to reach the digital " +
            "counting circuitry.",

        components: [
            "17.5 kHz timing clock",
            "Start-stop latch",
            "AND gate"
        ]

    },

    display: {

        title: "Distance Conversion & Display",

        description:
            "BCD counters accumulate the timing pulses during " +
            "the measurement interval. The ones counter and " +
            "tens counter provide a two-digit numerical output. " +
            "BCD decoders translate the counter states into " +
            "signals suitable for the seven-segment displays.",

        components: [
            "Ones BCD counter",
            "Tens BCD counter",
            "BCD decoders",
            "Seven-segment displays"
        ]

    }

};


/* INTERACTIVE ARCHITECTURE */

const tabs = document.querySelectorAll(".subsystem-tab");

const nodes = document.querySelectorAll(".diagram-node");

const wires = document.querySelectorAll(".diagram-wires path");

const subsystemTitle = document.getElementById("subsystem-title");

const subsystemDescription =
    document.getElementById("subsystem-description");

const componentList = document.getElementById("component-list");


function selectSubsystem(name) {

    const subsystem = subsystems[name];

    if (!subsystem) return;

    tabs.forEach(tab => {

        const active = tab.dataset.target === name;

        tab.classList.toggle("active", active);

        tab.setAttribute("aria-pressed", String(active));

    });

    nodes.forEach(node => {

        const active = node.dataset.subsystem === name;

        node.classList.toggle("active", active);

        node.classList.toggle("dimmed", !active);

    });

    wires.forEach(wire => {

        const active = wire.dataset.subsystem === name;

        wire.classList.toggle("active", active);

        wire.classList.toggle("dimmed", !active);

    });

    subsystemTitle.textContent = subsystem.title;

    subsystemDescription.textContent = subsystem.description;

    componentList.replaceChildren();

    subsystem.components.forEach(component => {

        const item = document.createElement("div");

        item.className = "component-item";

        item.textContent = component;

        componentList.appendChild(item);

    });

}


tabs.forEach(tab => {

    tab.addEventListener("click", () => {

        selectSubsystem(tab.dataset.target);

    });

});


nodes.forEach(node => {

    node.addEventListener("click", () => {

        selectSubsystem(node.dataset.subsystem);

    });

});


selectSubsystem("transmission");


/* PHYSICAL IMPLEMENTATION GALLERY */

const galleryItems = document.querySelectorAll(".gallery-item");

const lightbox = document.getElementById("ultrasonic-lightbox");

const lightboxImage = document.getElementById("lightbox-image");

const lightboxCaption = document.getElementById("lightbox-caption");

const lightboxClose = document.getElementById("lightbox-close");

let previousFocus = null;


galleryItems.forEach(item => {

    const source = circuitImage;

    const caption = item.dataset.caption;

    const image = new Image();

    image.alt = caption;

    image.decoding = "async";

    image.onload = () => {

        item.prepend(image);

        item.classList.add("has-image");

        item.disabled = false;

    };

    image.onerror = () => {

        item.disabled = true;

    };

    image.src = source;


    item.addEventListener("click", () => {

        if (!item.classList.contains("has-image")) return;

        previousFocus = item;

        lightboxImage.src = image.src;

        lightboxImage.alt = caption;

        lightboxCaption.textContent = caption;

        lightbox.showModal();

    });

});


lightboxClose.addEventListener("click", () => {

    lightbox.close();

});


lightbox.addEventListener("click", event => {

    if (event.target !== lightbox) return;

    const bounds = lightbox.getBoundingClientRect();

    const outside =
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom;

    if (outside) lightbox.close();

});


lightbox.addEventListener("close", () => {

    lightboxImage.removeAttribute("src");

    previousFocus?.focus();

});