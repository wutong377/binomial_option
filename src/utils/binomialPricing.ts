/**
 * Binomial Option Pricing Model (Cox-Ross-Rubinstein)
 */

export interface BinomialResult {
    price: number;
    delta: number;
    gamma: number;
    theta: number;
    // We can add rho and vega later if needed, but they are numerical differentiations usually.
}

/**
 * Calculates option price and Greeks using the Binomial Tree (CRR) method.
 *
 * @param S Current stock price
 * @param K Strike price
 * @param T Time to expiration (in years)
 * @param r Risk-free interest rate (annualized)
 * @param sigma Volatility (annualized)
 * @param q Dividend yield (annualized)
 * @param steps Number of steps in the tree (N)
 * @param isCall True for Call, False for Put
 * @param isAmerican True for American, False for European
 * @returns BinomialResult containing price and estimated Greeks
 */
export function calculateBinomialOptionPrice(
    S: number,
    K: number,
    T: number,
    r: number,
    sigma: number,
    q: number,
    steps: number,
    isCall: boolean,
    isAmerican: boolean
): BinomialResult {
    // 1. Setup parameters
    const dt = T / steps;
    const u = Math.exp(sigma * Math.sqrt(dt));
    const d = 1 / u;
    const p = (Math.exp((r - q) * dt) - d) / (u - d);
    const discountFactor = Math.exp(-r * dt);

    return calculateWithGreeks(S, K, steps, isCall, isAmerican, dt, u, d, p, discountFactor);
}

function calculateWithGreeks(
    S: number,
    K: number,
    steps: number,
    isCall: boolean,
    isAmerican: boolean,
    dt: number,
    u: number,
    d: number,
    p: number,
    discountFactor: number
): BinomialResult {
    let values: number[] = new Array(steps + 1);

    // Initialize leaves
    for (let i = 0; i <= steps; i++) {
        const St = S * Math.pow(u, steps - i) * Math.pow(d, i);
        values[i] = Math.max(0, isCall ? St - K : K - St);
    }

    let savedValuesStep2: number[] = [];
    let savedValuesStep1: number[] = [];

    for (let j = steps - 1; j >= 0; j--) {
        for (let i = 0; i <= j; i++) {
            const continuationValue = discountFactor * (p * values[i] + (1 - p) * values[i + 1]);
            const St = S * Math.pow(u, j - i) * Math.pow(d, i);

            let optionValue = continuationValue;
            if (isAmerican) {
                const intrinsicValue = Math.max(0, isCall ? St - K : K - St);
                optionValue = Math.max(intrinsicValue, continuationValue);
            }
            values[i] = optionValue;
        }

        if (j === 2) {
            savedValuesStep2 = [values[0], values[1], values[2]];
        }
        if (j === 1) {
            savedValuesStep1 = [values[0], values[1]];
        }
    }

    const price = values[0];

    // Greeks Calculation
    // Delta = (V1,0 - V1,1) / (S1,0 - S1,1)
    const S1_0 = S * u;
    const S1_1 = S * d;
    const delta = (savedValuesStep1[0] - savedValuesStep1[1]) / (S1_0 - S1_1);

    // Gamma
    // Calculated from step 2 values effectively centered at step 0?
    // Standard formula: Gamma = [ (V2,0 - V2,1)/(S2,0 - S2,1) - (V2,1 - V2,2)/(S2,1 - S2,2) ] / (0.5 * (S2,0 - S2,2))
    const S2_0 = S * u * u;
    const S2_1 = S;
    const S2_2 = S * d * d;

    const term1 = (savedValuesStep2[0] - savedValuesStep2[1]) / (S2_0 - S2_1);
    const term2 = (savedValuesStep2[1] - savedValuesStep2[2]) / (S2_1 - S2_2);
    const namesinator = 0.5 * (S2_0 - S2_2);

    // Check for division by zero if steps are very small or S is 0, but usually S>0
    const gamma = (term1 - term2) / namesinator;

    // Theta
    // Theta = (V2,1 - V0,0) / (2 * dt)
    // This compares the value at the middle node of step 2 (which corresponds to same stock price S) vs current price, over 2 time steps.
    const theta = (savedValuesStep2[1] - price) / (2 * dt);

    // Note: Theta is usually expressed per day in many platforms, but BS returns per year usually. 
    // We will return annual Theta here to match BS signature usually, or consistent with existing code.
    // Existing BlackScholes usually returns annual Theta. UI divides by 365 if needed.

    return {
        price,
        delta,
        gamma,
        theta
    };
}
