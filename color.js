/**
 * Converts an RGB color ({r,g,b} in 0-255) to the CIELAB color space.
 * This is required because Euclidean distance in RGB does not align with human perception.
 */
function rgbToLab(rgb) {
    // Step 1: Normalize RGB values to the 0.0 - 1.0 range
    let r = rgb.r / 255;
    let g = rgb.g / 255;
    let b = rgb.b / 255;

    // Step 2: Convert RGB to linearized sRGB (inverse gamma compand)
    r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92;
    g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92;
    b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92;

    // Step 3: Convert sRGB to XYZ color space using the D65 illuminant matrix
    let x = r * 0.4124 + g * 0.3576 + b * 0.1805;
    let y = r * 0.2126 + g * 0.7152 + b * 0.0722;
    let z = r * 0.0193 + g * 0.1192 + b * 0.9505;

    // Step 4: Normalize XYZ values against the D65 reference white point
    x /= 0.95047;
    y /= 1.00000;
    z /= 1.08883;

    // Step 5: Apply the non-linear transformation function for CIELAB
    const f = (t) => (t > 0.008856 ? Math.pow(t, 1 / 3) : 7.787 * t + 16 / 116);

    const fx = f(x);
    const fy = f(y);
    const fz = f(z);

    // Step 6: Calculate final L*, a*, b* values
    return {
        l: 116 * fy - 16,
        a: 500 * (fx - fy),
        b: 200 * (fy - fz)
    };
}

// Delta E landmarks used both by the live similarity meter and the Check Match button.
const DELTA_E_LANDMARKS = {
    perfect: 6,  // deltaE < 6  -> Perfect
    good: 30     // 6 <= deltaE <= 30 -> Good, deltaE > 30 -> Off
};

function getMatchTier(deltaE) {
    if (deltaE < DELTA_E_LANDMARKS.perfect) return 'perfect';
    if (deltaE <= DELTA_E_LANDMARKS.good) return 'good';
    return 'off';
}

/**
 * Determines if two RGB colors are perceptually similar within a given threshold.
 * Uses the CIE76 Delta E formula.
 */
function validateColorSimilarity(targetColor, currentColor, maxThreshold = DELTA_E_LANDMARKS.good) {
    const lab1 = rgbToLab(targetColor);
    const lab2 = rgbToLab(currentColor);

    const deltaE = Math.sqrt(
        Math.pow(lab2.l - lab1.l, 2) +
        Math.pow(lab2.a - lab1.a, 2) +
        Math.pow(lab2.b - lab1.b, 2)
    );

    return {
        isSuccess: deltaE <= maxThreshold,
        deltaE: parseFloat(deltaE.toFixed(2))
    };
}

function randomRGB() {
    return {
        r: Math.floor(Math.random() * 256),
        g: Math.floor(Math.random() * 256),
        b: Math.floor(Math.random() * 256)
    };
}

function rgbToCss(rgb) {
    return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
}
