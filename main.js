function updateMultiplier(selector, property) {
    const element = document.querySelector(selector);

    if (!element || !element.offsetWidth) return;

    const multiplier =
        (document.documentElement.clientWidth - 20)
        / element.offsetWidth;

    document.documentElement.style.setProperty(
        property, multiplier
    );
}
function updateAllMultipliers() {
    updateMultiplier('.hero p', '--p-multiplier');
    updateMultiplier('.about h2', '--h2-multiplier');
}

updateAllMultipliers();

window.addEventListener('resize', updateAllMultipliers);

const root = document.documentElement;
const themeSection = document.querySelector('.about');

let themeFrame = false;

function updateScrollTheme() {
    if (!themeSection) return;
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
    let frame = null;
    let x, y;

    card.addEventListener('pointerenter', () => {
        baseRect = card.getBoundingClientRect();
    });

    card.addEventListener('pointermove', event => {
        if (!baseRect) return;

        x = (event.clientX - baseRect.left) / baseRect.width;
        y = (event.clientY - baseRect.top) / baseRect.height;

        if (frame !== null) return;

        frame = requestAnimationFrame(() => {
            card.style.setProperty('--rotate-x', `${(0.5 - y) * 12}deg`);
            card.style.setProperty('--rotate-y', `${(x - 0.5) * 12}deg`);

            frame = null;
        });
    });

    card.addEventListener('pointerleave', () => {
        if (frame !== null) cancelAnimationFrame(frame);

        frame = null;
        baseRect = null;

        card.style.setProperty('--rotate-x', '0deg');
        card.style.setProperty('--rotate-y', '0deg');
    });
});
for (let i = 1; i <= 6; i++) {
    const exp = document.querySelector(`.exp${i}`);
    const expt = document.querySelector(`.expt${i}`);

    if (!exp || !expt) continue;

    function followCursor(event) {
        expt.style.transform = `
            translate3d(${event.clientX}px, ${event.clientY - 10}px, 0)
            translate(-50%, -100%)
        `;
    }

    exp.addEventListener('pointerenter', followCursor);
    exp.addEventListener('pointermove', followCursor);
}