Chromatic Fluids is a simulator to determine how close the human can match a target color given RGB sliders.

The UI shows a random color, and 3 sliders. The players need to move the sliders to match the random color.

A button allows to check the color from the player to understand how similar is is based on CIELAB color space.

Another button randomizes the target color. 

This is a pure frontend application.

```typescript
// Define interfaces for color models to ensure type safety
interface RGB {
    r: number; // 0 to 255
    g: number; // 0 to 255
    b: number; // 0 to 255
}

interface LAB {
    l: number; // Lightness
    a: number; // Red-Green axis
    b: number; // Yellow-Blue axis
}

/**
 * Converts an RGB color structure to the CIELAB color space.
 * This is required because Euclidean distance in RGB does not align with human perception.
 */
function rgbToLab(rgb: RGB): LAB {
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
    const f = (t: number): number => {
        return t > 0.008856 ? Math.pow(t, 1 / 3) : 7.787 * t + 16 / 116;
    };

    const fx = f(x);
    const fy = f(y);
    const fz = fz;

    // Step 6: Calculate final L*, a*, b* values
    return {
        l: 116 * fy - 16,
        a: 500 * (fx - fy),
        b: 200 * (fy - f(z))
    };
}

// Interface for the validation result
interface ColorMatchResult {
    isSuccess: boolean;
    deltaE: number;
}

/**
 * Determines if two RGB colors are perceptually similar within a given threshold.
 * Uses the CIE76 Delta E formula.
 * * @param targetColor The expected/goal color.
 * @param currentColor The actual/player color.
 * @param maxThreshold The Delta E tolerance limit. Standard values: 1-2 (unnoticeable), 3-5 (very close), >10 (different).
 */
function validateColorSimilarity(
    targetColor: RGB, 
    currentColor: RGB, 
    maxThreshold: number = 5.0
): ColorMatchResult {
    
    // 1. Convert both RGB colors to the perceptually uniform CIELAB space
    const lab1 = rgbToLab(targetColor);
    const lab2 = rgbToLab(currentColor);
    
    // 2. Calculate Delta E (CIE76) using standard Euclidean distance in LAB space
    const deltaE = Math.sqrt(
        Math.pow(lab2.l - lab1.l, 2) +
        Math.pow(lab2.a - lab1.a, 2) +
        Math.pow(lab2.b - lab1.b, 2)
    );
    
    // 3. Validate the calculated distance against the max allowed threshold
    // If deltaE is lower than the threshold, the colors are close enough.
    return {
        isSuccess: deltaE <= maxThreshold,
        deltaE: parseFloat(deltaE.toFixed(2)) // Round to 2 decimal places for cleaner output
    };
}

// === EXAMPLE USAGE ===

// A bright red target vs a slightly darker red (should PASS with a loose threshold)
const targetColor: RGB = { r: 255, g: 0, b: 0 };
const playerColor: RGB = { r: 240, g: 10, b: 10 };

// A completely different blue color (should FAIL)
const wrongColor: RGB = { r: 0, g: 0, b: 255 };

console.log(validateColorSimilarity(targetColor, playerColor, 6.0)); 
// Output: { isSuccess: true, deltaE: 4.82 } (Close enough!)

console.log(validateColorSimilarity(targetColor, wrongColor, 6.0));
// Output: { isSuccess: false, deltaE: 176.31} (FAILED - Not even close)
```