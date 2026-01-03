import { describe, it, expect } from 'vitest';
import { calculateBinomialOptionPrice } from './binomialPricing';

describe('calculateBinomialOptionPrice', () => {
    it('should price European Call similar to Black-Scholes for large N', () => {
        const S = 100;
        const K = 100;
        const T = 1;
        const r = 0.05;
        const sigma = 0.2;
        const q = 0;
        const steps = 500;

        // BS Price approx 10.4506
        const result = calculateBinomialOptionPrice(S, K, T, r, sigma, q, steps, true, false); // European Call
        expect(result.price).toBeCloseTo(10.45, 1);
    });

    it('should price European Put similar to Black-Scholes for large N', () => {
        const S = 100;
        const K = 100;
        const T = 1;
        const r = 0.05;
        const sigma = 0.2;
        const q = 0;
        const steps = 500;

        // BS Price approx 5.5735
        const result = calculateBinomialOptionPrice(S, K, T, r, sigma, q, steps, false, false); // European Put
        expect(result.price).toBeCloseTo(5.57, 1);
    });

    it('should price American Put higher than European Put (Early Exercise)', () => {
        const S = 100;
        const K = 100;
        const T = 1;
        const r = 0.10; // High interest rate makes early exercise more likely for puts
        const sigma = 0.2;
        const q = 0;
        const steps = 100;

        const euPut = calculateBinomialOptionPrice(S, K, T, r, sigma, q, steps, false, false);
        const amPut = calculateBinomialOptionPrice(S, K, T, r, sigma, q, steps, false, true);

        expect(amPut.price).toBeGreaterThan(euPut.price);
    });

    it('should calculate Greeks', () => {
        const result = calculateBinomialOptionPrice(100, 100, 1, 0.05, 0.2, 0, 100, true, false);
        expect(result.delta).toBeGreaterThan(0.5); // At money call delta ~ 0.6
        expect(result.delta).toBeLessThan(0.7);
        expect(result.gamma).toBeGreaterThan(0);
        expect(result.theta).toBeLessThan(0); // Theta usually negative for long options
    });
});
