
/* BACKGROUND ELEMENTS */
const earth = document.getElementById('earth');
const about = document.getElementById('about');
const starfield = document.getElementById('starfield');
const shootingStars = document.getElementById('shooting-stars');

const telemetryLocation = document.getElementById('telemetry-location');
const telemetryDistance = document.getElementById('telemetry-distance');
const telemetryZone = document.getElementById('telemetry-zone');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* BACKGROUND SETTINGS */
const settings = {
    starCount: 220,
    twinkleChance: 0.45,
    twinkleMinDuration: 2,
    twinkleMaxDuration: 6,
    shootingStarMinDelay: 8000,
    shootingStarMaxDelay: 25000,
    doubleStarChance: 0.08
};

/* HELPER FUNCTIONS */
function random(min, max) {
    return min + Math.random() * (max - min);
}

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

function lerp(start, end, progress) {
    return start + (end - start) * progress;
}

function smoothstep(t) {
    return t * t * (3 - 2 * t);
}

/* GENERATE STARFIELD */
function generateStars() {
    if (!starfield) return;

    starfield.replaceChildren();
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < settings.starCount; i++) {
        const star = document.createElement('div');

        const size = Math.random() < 0.08
            ? random(2, 3)
            : random(0.8, 1.8);

        star.className = 'star';
        star.style.left = `${random(0, 100)}%`;
        star.style.top = `${random(0, 100)}%`;
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;

        star.style.setProperty(
            '--star-opacity',
            random(0.25, 0.9)
        );

        star.style.setProperty(
            '--star-color',
            Math.random() < 0.15 ? '#82b6f4' : '#ffffff'
        );

        if (Math.random() < settings.twinkleChance) {
            star.classList.add('twinkle');

            star.style.setProperty(
                '--duration',
                `${random(
                    settings.twinkleMinDuration,
                    settings.twinkleMaxDuration
                )}s`
            );

            star.style.setProperty(
                '--delay',
                `${-random(0, 8)}s`
            );
        }

        if (size > 2) {
            star.style.boxShadow =
                '0 0 5px rgba(130, 182, 244, 0.5)';
        }

        fragment.appendChild(star);
    }

    starfield.appendChild(fragment);
}

/* SHOOTING STARS */
function createShootingStar() {
    if (!shootingStars || reducedMotion.matches || document.hidden) {
        return;
    }

    const star = document.createElement('div');
    const angle = random(20, 65);
    const radians = angle * Math.PI / 180;
    const distance = random(200, 450);
    const duration = random(0.8, 1.6);

    star.className = 'shooting-star';
    star.style.left = `${random(5, 75)}%`;
    star.style.top = `${random(0, 55)}%`;

    star.style.setProperty('--angle', `${angle}deg`);
    star.style.setProperty('--length', `${random(60, 150)}px`);
    star.style.setProperty('--duration', `${duration}s`);

    star.style.setProperty(
        '--travel-x',
        `${distance * Math.cos(radians)}px`
    );

    star.style.setProperty(
        '--travel-y',
        `${distance * Math.sin(radians)}px`
    );

    shootingStars.appendChild(star);

    setTimeout(() => star.remove(), duration * 1000 + 100);
}

function scheduleShootingStar() {
    if (!shootingStars) return;

    const delay = random(
        settings.shootingStarMinDelay,
        settings.shootingStarMaxDelay
    );

    setTimeout(() => {
        createShootingStar();

        if (Math.random() < settings.doubleStarChance) {
            setTimeout(createShootingStar, random(200, 700));
        }

        scheduleShootingStar();
    }, delay);
}

/* EARTH SCROLL ANIMATION */
function updateSpace() {
    if (!earth || !about) return;

    const scroll = window.scrollY;
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    const aboutPosition = about.offsetTop;

    const progress = clamp(
        scroll / Math.max(aboutPosition, 1),
        0,
        1
    );

    const t = smoothstep(progress);

    const initialDiameter = earth.offsetWidth;

    const finalDiameter = Math.min(
        850,
        viewportWidth * 0.95,
        viewportHeight * 0.9
    );

    const scale = lerp(
        1,
        finalDiameter / initialDiameter,
        t
    );

    const startY = viewportHeight * 0.78;
    const endY = (viewportHeight - finalDiameter) / 2;

    let positionY = lerp(startY, endY, t);

    if (scroll > aboutPosition) {
        positionY -= scroll - aboutPosition;
    }

    const opacity = lerp(1, 0.35, t);

    if (reducedMotion.matches) {
        earth.style.transform =
            `translate(-50%, ${startY}px)`;

        earth.style.opacity =
            scroll < aboutPosition / 2 ? 1 : 0;

        return;
    }

    earth.style.transform =
        `translate(-50%, ${positionY}px) scale(${scale})`;

    earth.style.opacity = opacity;
}

/* ORBITAL TELEMETRY */
function updateTelemetry() {
    if (
        !about ||
        !telemetryLocation ||
        !telemetryDistance ||
        !telemetryZone
    ) {
        return;
    }

    const progress = clamp(
        window.scrollY / Math.max(about.offsetTop, 1),
        0,
        1
    );

    const distance = Math.round(
        lerp(400, 36000, progress)
    );

    telemetryDistance.textContent =
        `${distance.toLocaleString('en-CA')} km`;

    if (distance < 2000) {
        telemetryLocation.textContent = 'EARTH';
        telemetryZone.textContent = 'LOW EARTH ORBIT';
    } else {
        telemetryLocation.textContent = 'EARTH';
        telemetryZone.textContent = 'HIGHER ALTITUDE';
    }
}

/* SCROLL PERFORMANCE */
let ticking = false;

function requestUpdate() {
    if (!ticking) {
        window.requestAnimationFrame(() => {
            updateSpace();
            updateTelemetry();
            ticking = false;
        });

        ticking = true;
    }
}

/* EVENT LISTENERS */
if (about && (earth || telemetryDistance)) {
    window.addEventListener('scroll', requestUpdate, {
        passive: true
    });

    window.addEventListener('resize', requestUpdate);

    reducedMotion.addEventListener('change', requestUpdate);
}

/* INITIALIZATION */
generateStars();
scheduleShootingStar();
updateSpace();
updateTelemetry();
