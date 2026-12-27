function updateMultiplier(selector, property) {
    let a = document.querySelector(selector);
    let multiplier = (document.documentElement.clientWidth - 20) / a.offsetWidth;
    document.documentElement.style.setProperty(property, multiplier);
    a.style.visibility = 'visible';
}
function updateAllMultipliers() {
    updateMultiplier('h1', '--h1-multiplier');
    updateMultiplier('.hero p', '--p-multiplier');
    updateMultiplier('.about h2', '--h2-multiplier');
}

updateAllMultipliers();

window.addEventListener('resize', updateAllMultipliers);
function updateInversion() {
    let letter = document.querySelector('#invert-end');
    let inversion = document.querySelector('.inversion');
    let h1 = letter.closest('h1');

    let style = getComputedStyle(h1);

    let canvas = document.createElement('canvas');
    let ctx = canvas.getContext('2d');

    ctx.font = `${style.fontStyle} ${style.fontVariant} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.textAlign = 'left';

    let metrics = ctx.measureText(letter.textContent);

    let scaleX = parseFloat(
        getComputedStyle(document.documentElement)
            .getPropertyValue('--h1-multiplier')
    );

    let rect = letter.getBoundingClientRect();
    let inversionLeft = inversion.getBoundingClientRect().left;

    let glyphLeft = rect.left - metrics.actualBoundingBoxLeft * scaleX;

    inversion.style.width = `${glyphLeft - inversionLeft}px`;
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
