const targetSwatch = document.querySelector('#target-swatch');
const playerSwatch = document.querySelector('#player-swatch');
const checkBtn = document.querySelector('#check-btn');
const randomizeBtn = document.querySelector('#randomize-btn');
const resultEl = document.querySelector('#result');
const liveMeterMask = document.querySelector('#live-meter-mask');
const liveDeltaE = document.querySelector('#live-deltaE');
const liveStatus = document.querySelector('#live-status');
const landmarks = document.querySelectorAll('.landmark');

const TIER_LABELS = {
    off: 'Off',
    good: 'Good',
    perfect: 'Perfect'
};

const sliders = {
    r: document.querySelector('#r-slider'),
    g: document.querySelector('#g-slider'),
    b: document.querySelector('#b-slider')
};

const sliderValues = {
    r: document.querySelector('#r-value'),
    g: document.querySelector('#g-value'),
    b: document.querySelector('#b-value')
};

let targetColor = randomRGB();

function getPlayerColor() {
    return {
        r: Number(sliders.r.value),
        g: Number(sliders.g.value),
        b: Number(sliders.b.value)
    };
}

function updatePlayerSwatch() {
    const player = getPlayerColor();
    playerSwatch.style.backgroundColor = rgbToCss(player);
    sliderValues.r.textContent = sliders.r.value;
    sliderValues.g.textContent = sliders.g.value;
    sliderValues.b.textContent = sliders.b.value;
    updateLiveSimilarity();
}

function updateLiveSimilarity() {
    const player = getPlayerColor();
    const { deltaE } = validateColorSimilarity(targetColor, player);
    const tier = getMatchTier(deltaE);
    const similarityPercent = Math.max(0, Math.min(100, 100 - deltaE));

    liveMeterMask.style.width = `${100 - similarityPercent}%`;
    liveDeltaE.textContent = `ΔE ${deltaE}`;
    liveStatus.textContent = TIER_LABELS[tier];
    liveStatus.className = `live-status ${tier}`;

    landmarks.forEach((landmark) => {
        landmark.classList.toggle('active', landmark.dataset.tier === tier);
    });
}

function newTargetColor() {
    targetColor = randomRGB();
    targetSwatch.style.backgroundColor = rgbToCss(targetColor);
    resultEl.textContent = '';
    resultEl.className = 'result';
    updateLiveSimilarity();
}

function checkMatch() {
    const player = getPlayerColor();
    const { deltaE } = validateColorSimilarity(targetColor, player);
    const tier = getMatchTier(deltaE);

    resultEl.textContent = `${TIER_LABELS[tier]} - ΔE = ${deltaE}`;
    resultEl.className = `result ${tier}`;
}

sliders.r.addEventListener('input', updatePlayerSwatch);
sliders.g.addEventListener('input', updatePlayerSwatch);
sliders.b.addEventListener('input', updatePlayerSwatch);
checkBtn.addEventListener('click', checkMatch);
randomizeBtn.addEventListener('click', newTargetColor);

newTargetColor();
updatePlayerSwatch();
