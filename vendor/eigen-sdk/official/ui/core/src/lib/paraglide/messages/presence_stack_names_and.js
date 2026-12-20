/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ names: NonNullable<unknown>, last: NonNullable<unknown> }} Presence_Stack_Names_AndInputs */

const en_presence_stack_names_and = /** @type {(inputs: Presence_Stack_Names_AndInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.names} and ${i?.last}`)
};

const de_presence_stack_names_and = /** @type {(inputs: Presence_Stack_Names_AndInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.names} und ${i?.last}`)
};

/**
* | output |
* | --- |
* | "{names} and {last}" |
*
* @param {Presence_Stack_Names_AndInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const presence_stack_names_and = /** @type {((inputs: Presence_Stack_Names_AndInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Presence_Stack_Names_AndInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_presence_stack_names_and(inputs)
	return en_presence_stack_names_and(inputs)
});