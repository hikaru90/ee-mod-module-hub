/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ names: NonNullable<unknown> }} Presence_Stack_Have_OpenInputs */

const en_presence_stack_have_open = /** @type {(inputs: Presence_Stack_Have_OpenInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.names} have this open`)
};

const de_presence_stack_have_open = /** @type {(inputs: Presence_Stack_Have_OpenInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.names} haben das gerade offen`)
};

/**
* | output |
* | --- |
* | "{names} have this open" |
*
* @param {Presence_Stack_Have_OpenInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const presence_stack_have_open = /** @type {((inputs: Presence_Stack_Have_OpenInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Presence_Stack_Have_OpenInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_presence_stack_have_open(inputs)
	return en_presence_stack_have_open(inputs)
});