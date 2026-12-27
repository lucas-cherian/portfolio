
/* SHARED PROJECT NAVIGATION */

export async function initializeProjectNavigation(landmarks) {

    const header = document.getElementById("header");

    if (!header) return;

    const validLandmarks = landmarks.filter(landmark =>
        document.getElementById(landmark.id)
    );

    if (!validLandmarks.length) return;

    header.style.setProperty(
        "--waypoint-count",
        validLandmarks.length
    );

    header.innerHTML = `

        <nav class="navigation"
             aria-label="Project navigation">

            <a href="/portfolio/#home"
               class="nav-logo"
               aria-label="Portfolio home">

                <svg viewBox="0 0 48 48"
                     aria-hidden="true">

                    <circle
                        class="logo-circle"
                        cx="24" cy="24" r="18"/>

                    <ellipse
                        class="logo-orbit"
                        cx="24" cy="24"
                        rx="23" ry="11"
                        transform="rotate(-35 24 24)"/>

                    <text
                        class="logo-initials"
                        x="24" y="30"
                        text-anchor="middle">LC</text>

                    <circle
                        class="logo-satellite"
                        cx="41" cy="11" r="2.5"/>

                </svg>

            </a>

            <span id="nav-current-section"></span>

            <div class="nav-waypoints"
                 id="project-waypoints">

                <div class="nav-track"
                     aria-hidden="true">

                    <div id="nav-progress"></div>

                </div>

            </div>

            <a href="/portfolio/#projects"
               class="project-nav-return">

                ← Projects

            </a>

            <button class="nav-toggle"
                    id="nav-toggle"
                    type="button"
                    aria-label="Open navigation"
                    aria-controls="project-waypoints"
                    aria-expanded="false">

                <span></span>
                <span></span>
                <span></span>

            </button>

        </nav>

    `;

    const waypointContainer =
        document.getElementById("project-waypoints");

    validLandmarks.forEach(landmark => {

        const link = document.createElement("a");

        link.className = "nav-waypoint";
        link.href = `#${landmark.id}`;

        const dot = document.createElement("span");

        dot.className = "waypoint-dot";
        dot.setAttribute("aria-hidden", "true");

        const label = document.createElement("span");

        label.className = "waypoint-label";
        label.textContent = landmark.label;

        link.append(dot, label);

        waypointContainer.appendChild(link);

    });

    /* REUSE MAIN NAVIGATION LOGIC */

    await import("./navigation.js");

}
