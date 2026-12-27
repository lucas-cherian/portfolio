/* SHARED SPACE BACKGROUND */
const background = document.getElementById('project-background');

if (background) {
    background.id = 'space-background';
    background.classList.remove('project-background');

    background.innerHTML = `
        <div id="cosmic-dust"></div>
        <div id="starfield"></div>
        <div id="shooting-stars"></div>
    `;

    import('./background.js');
}