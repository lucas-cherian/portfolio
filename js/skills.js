/* TECHNICAL SKILLS DATA */

const skillCategories = {
    programming: {
        title: "Programming",
        description: "Programming languages used for computational problem-solving, numerical methods and engineering applications.",
        skills: [
            ["PY", "Python", "Numerical computing and scientific programming."],
            ["MAT", "MATLAB", "Mathematical modelling and signal processing."],
            ["MP", "Maple", "Symbolic computation and mathematical analysis."],
            ["C++", "C++", "General-purpose programming."]
        ]
    },

    modelling: {
        title: "Modelling & Simulation",
        description: "Computational tools for investigating physical systems and engineering problems.",
        skills: [
            ["CM", "COMSOL Multiphysics", "Multiphysics simulation and heat transfer modelling."],
            ["FP", "FlexPDE", "Numerical solutions to partial differential equations."],
            ["AG", "Ansys Granta", "Engineering material selection and analysis."]
        ]
    },

    cad: {
        title: "CAD & Design",
        description: "Computer-aided design tools for engineering modelling and technical documentation.",
        skills: [
            ["INV", "Autodesk Inventor", "3D modelling, assemblies and engineering drawings."],
            ["CAD", "AutoCAD", "Computer-aided drafting and technical design."]
        ]
    },

    electronics: {
        title: "Electronics",
        description: "Practical experience designing, constructing and testing electronic circuits.",
        skills: [
            ["PCB", "Circuit Prototyping", "Breadboard construction and circuit troubleshooting."],
            ["OSC", "Oscilloscopes", "Signal measurement and waveform analysis."],
            ["FG", "Function Generators", "Generation of electrical test signals."],
            ["DMM", "Multimeters", "Voltage, current and resistance measurements."]
        ]
    },

    manufacturing: {
        title: "Manufacturing",
        description: "Practical fabrication techniques for transforming engineering designs into physical prototypes.",
        skills: [
            ["3D", "3D Printing", "Additive manufacturing using Prusa printers."],
            ["LC", "Laser Cutting", "Precision cutting and fabrication."],
            ["VC", "Vinyl Cutting", "Digital cutting and design fabrication."]
        ]
    },

    data: {
        title: "Data Analysis",
        description: "Tools and methods for interpreting, organizing and communicating technical information.",
        skills: [
            ["XL", "Microsoft Excel", "Data organization, calculations and visualization."],
            ["MS", "Microsoft Office", "Technical documentation and presentations."],
            ["DA", "Data Analysis", "Quantitative and qualitative analysis."]
        ]
    }
};

/* INTERACTIVE CONSTELLATION */

const skillNodes = document.querySelectorAll(".skill-node");

const panelTitle = document.getElementById("skills-panel-title");
const panelDescription = document.getElementById("skills-panel-description");
const panelContent = document.getElementById("skills-panel-content");

function selectCategory(category) {
    const data = skillCategories[category];

    if (!data) return;

    // Update active node
    skillNodes.forEach(node => {
        const isActive = node.dataset.category === category;

        node.classList.toggle("active", isActive);
        node.setAttribute("aria-pressed", String(isActive));
    });

    // Update panel text
    panelTitle.textContent = data.title;
    panelDescription.textContent = data.description;

    // Generate individual skill cards
    panelContent.innerHTML = data.skills.map(skill => `
        <div class="skill-item">
            <div class="skill-item-icon">
                ${skill[0]}
            </div>

            <div class="skill-item-text">
                <h4>${skill[1]}</h4>
                <p>${skill[2]}</p>
            </div>
        </div>
    `).join("");
}

/* CLICK EVENTS */

skillNodes.forEach(node => {
    node.addEventListener("click", () => {
        selectCategory(node.dataset.category);
    });
});