import {
    initializeProjectNavigation
} from "./project-navigation.js";

initializeProjectNavigation([

    { id: "overview", label: "Overview" },

    { id: "modelling", label: "Modelling" },

    { id: "setup", label: "Setup" },

    { id: "simulation", label: "Simulation" },

    { id: "results", label: "Results" },

    { id: "improvements", label: "Improvements" },

    { id: "takeaways", label: "Takeaways" }

]);
/* ==============================
   MULTISCALE MODELLING
   ============================== */


const modellingStages = {

    fine: {

        title: "Fine-Grain Modelling",

        description:
            "The fine-grain model investigates local airflow around individual drilled features. Fluid velocity distributions and surface-averaged quantities provide information about how the geometry influences local flow behaviour.",

        tags: [
            "Laminar Flow",
            "Local Geometry",
            "Parametric Analysis"
        ],

        figures: [
            {
                image: "fine-geometry",
                title: "Fine-Grain Geometry",
                description:
                    "Local computational domain representing the drilled geometry."
            },
            {
                image: "fine-velocity",
                title: "Airflow Velocity Distribution",
                description:
                    "Predicted local fluid velocity around the geometric features."
            },
            {
                image: "velocity-graph",
                title: "Velocity Magnitude",
                description:
                    "Quantitative analysis of local fluid velocity."
            }
        ]

    },

    homogenization: {

        title: "Effective Property Calculation",

        description:
            "Homogenization connects the fine-grain and coarse-grain models. Effective density represents the reduction in material volume, while effective slip length characterizes the influence of the drilled geometry on the modelled flow boundary.",

        tags: [
            "Effective Density",
            "Slip Length",
            "Surface Averaging"
        ],

        figures: [
            {
                image: "averaging-region",
                title: "Surface Averaging Region",
                description:
                    "Selected region used to characterize local flow behaviour."
            },
            {
                image: "effective-properties",
                title: "Effective Properties",
                description:
                    "Relationship between effective density and slip length."
            }
        ]

    },

    coarse: {

        title: "Full Rotor Modelling",

        description:
            "The coarse-grain model applies effective properties to the complete brake rotor without explicitly resolving every drilled feature. Coupled heat transfer and fluid dynamics are used to investigate the predicted thermal performance under sustained braking.",

        tags: [
            "Heat Transfer",
            "Fluid Dynamics",
            "Multiphysics"
        ],

        figures: [
            {
                image: "rotor-geometry",
                title: "Brake Rotor Geometry",
                description:
                    "Full-scale computational representation of the brake rotor."
            },
            {
                image: "boundary-conditions",
                title: "Boundary Conditions",
                description:
                    "Applied conditions governing the thermal and fluid models."
            }
        ]

    }

};


/* ==============================
   IMAGE DETECTION
   ============================== */

const images = import.meta.glob(
    "../assets/images/disc-brake/*.{png,jpg,jpeg,webp}",
    {
        eager: true,
        query: "?url",
        import: "default"
    }
);

const imageURLs = new Map();

Object.entries(images).forEach(([path, url]) => {

    const filename = path.split("/").pop();
    const name = filename.replace(/\.[^.]+$/, "");

    imageURLs.set(name, url);

});


/* ==============================
   IMAGE LIGHTBOX
   ============================== */

const lightbox =
    document.getElementById("brake-lightbox");

const lightboxImage =
    document.getElementById("brake-lightbox-image");

const lightboxCaption =
    document.getElementById("brake-lightbox-caption");

const closeLightbox =
    document.getElementById("brake-lightbox-close");

let previousFocus = null;


function openImage(url, caption, trigger) {

    previousFocus = trigger;

    lightboxImage.src = url;
    lightboxImage.alt = caption;
    lightboxCaption.textContent = caption;

    lightbox.showModal();

    closeLightbox.focus();

}


closeLightbox.addEventListener("click", () => {

    lightbox.close();

});


lightbox.addEventListener("click", event => {

    if (event.target !== lightbox) return;

    const bounds = lightbox.getBoundingClientRect();

    if (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
    ) {

        lightbox.close();

    }

});


lightbox.addEventListener("close", () => {

    lightboxImage.removeAttribute("src");

    if (previousFocus && previousFocus.isConnected) {

        previousFocus.focus();

    }

    previousFocus = null;

});


/* ==============================
   LOAD PRESENTATION FIGURES
   ============================== */

function initializeImage(slot) {

    const name = slot.dataset.image;
    const caption = slot.dataset.caption;

    const url = imageURLs.get(name);

    if (!url) return;

    const image = document.createElement("img");

    image.alt = caption;
    image.decoding = "async";

    image.addEventListener("load", () => {

        const expandIcon = document.createElement("span");

        expandIcon.className = "expand-icon";
        expandIcon.textContent = "↗";
        expandIcon.setAttribute("aria-hidden", "true");

        slot.replaceChildren(image, expandIcon);

        slot.classList.add("has-image");
        slot.disabled = false;

        slot.setAttribute(
            "aria-label",
            `Expand ${caption}`
        );

        slot.addEventListener("click", () => {

            openImage(url, caption, slot);

        });

    }, { once: true });


    image.addEventListener("error", () => {

        slot.disabled = true;

    }, { once: true });


    image.src = url;

}


/* Initialize static figures */

document.querySelectorAll(".brake-image")
    .forEach(initializeImage);


/* ==============================
   DYNAMIC MODELLING FIGURES
   ============================== */

const modelTabs =
    document.querySelectorAll(".model-tab");

const modelContent =
    document.querySelector(".model-content");

const modelFigures =
    document.getElementById("model-figures");

const modelTitle =
    document.getElementById("model-title");

const modelDescription =
    document.getElementById("model-description");

const modelTags =
    document.getElementById("model-tags");


function createFigure(data) {

    const figure = document.createElement("figure");

    figure.className = "brake-figure";


    const imageButton = document.createElement("button");

    imageButton.className = "brake-image";
    imageButton.type = "button";
    imageButton.dataset.image = data.image;
    imageButton.dataset.caption = data.title;
    imageButton.disabled = true;


    const placeholderTitle = document.createElement("span");

    placeholderTitle.textContent = data.title;


    const placeholderNote = document.createElement("small");

    placeholderNote.textContent = "Presentation figure pending";


    imageButton.append(
        placeholderTitle,
        placeholderNote
    );


    const caption = document.createElement("figcaption");

    const heading = document.createElement("h3");

    heading.textContent = data.title;


    const description = document.createElement("p");

    description.textContent = data.description;


    caption.append(heading, description);

    figure.append(imageButton, caption);

    initializeImage(imageButton);

    return figure;

}


/* ==============================
   SELECT MODELLING STAGE
   ============================== */

function selectStage(stageName) {

    const stage = modellingStages[stageName];

    if (!stage) return;


    // Highlight the selected tab

    modelTabs.forEach(tab => {

        const active =
            tab.dataset.stage === stageName;

        tab.classList.toggle("active", active);

        tab.setAttribute(
            "aria-pressed",
            String(active)
        );

    });


    // Update stage description

    modelTitle.textContent = stage.title;

    modelDescription.textContent =
        stage.description;


    // Update technical tags

    modelTags.replaceChildren(

        ...stage.tags.map(tag => {

            const span = document.createElement("span");

            span.textContent = tag;

            return span;

        })

    );


    // Update presentation figures

    modelFigures.replaceChildren(

        ...stage.figures.map(createFigure)

    );


    // Refresh transition

    modelContent.classList.remove("refresh");

    void modelContent.offsetWidth;

    modelContent.classList.add("refresh");

}


/* Modelling tab controls */

modelTabs.forEach(tab => {

    tab.addEventListener("click", () => {

        selectStage(tab.dataset.stage);

    });

});


/* Default modelling stage */

selectStage("fine");
