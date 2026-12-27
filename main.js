function updateMultiplier(selector, property) {
    let a = document.querySelector(selector);
    let multiplier = (document.documentElement.clientWidth - 20) / a.offsetWidth;
    document.documentElement.style.setProperty(property, multiplier);
    a.style.visibility = 'visible';
}
function updateAllMultipliers() {
    updateMultiplier('.hero p', '--p-multiplier');
    updateMultiplier('.about h2', '--h2-multiplier');
}

updateAllMultipliers();

window.addEventListener('resize', updateAllMultipliers);


function updateInversion() {
    const letter = document.querySelector('#invert-end');
    const inversion = document.querySelector('.inversion');

    if (!letter || !inversion) return;

    const rect = letter.getBoundingClientRect();
    const left = inversion.getBoundingClientRect().left;

    inversion.style.width = `${rect.left - left}px`;
}
document.fonts.ready.then(updateInversion);

updateInversion();
window.addEventListener('resize', updateInversion);

const root = document.documentElement;
const themeSection = document.querySelector('.about');

let themeFrame = false;

function updateScrollTheme() {
    const rect = themeSection.getBoundingClientRect();

    const progress = Math.max(0, Math.min(
        1,
        (window.innerHeight - rect.top) / window.innerHeight
    ));

    root.style.setProperty(
        '--theme-progress',
        `${progress * 100}%`
    );

    themeFrame = false;
}

window.addEventListener('scroll', () => {
    if (!themeFrame) {
        themeFrame = true;
        requestAnimationFrame(updateScrollTheme);
    }
}, { passive: true });

window.addEventListener('resize', updateScrollTheme);

updateScrollTheme();
const cards = document.querySelectorAll('.card');

cards.forEach(card => {
    let baseRect;

    card.addEventListener('pointerenter', () => {
        baseRect = card.getBoundingClientRect();
    });

    card.addEventListener('pointermove', event => {
        const rect = baseRect;

        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        const rotateX = (0.5 - y) * 12;
        const rotateY = (x - 0.5) * 12;

        card.style.setProperty('--rotate-x', `${rotateX}deg`);
        card.style.setProperty('--rotate-y', `${rotateY}deg`);
    });

    card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rotate-x', '0deg');
        card.style.setProperty('--rotate-y', '0deg');

        baseRect = null;
    });
});
async function loadSVG() {
    const response = await fetch('./heythere.svg');
    const container = document.querySelector('#hero-svg');

    container.innerHTML = await response.text();

    const svg = container.querySelector('svg');

    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
}