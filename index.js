/**
 * Host half of the Firefly skin bundle. It declares the live display option;
 * the Client half owns the artwork and settings UI.
 */
import z from './vendor/schemastery.mjs';

export const Config = z.object({
  display: z.union(['left', 'right', 'both']).default('left').description('Side or sides that show the Firefly artwork').volatile(),
});

export function apply() {}
