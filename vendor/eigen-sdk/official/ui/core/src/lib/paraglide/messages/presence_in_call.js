/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Presence_In_CallInputs */

const en_presence_in_call = /** @type {(inputs: Presence_In_CallInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`In a call`)
};

const de_presence_in_call = /** @type {(inputs: Presence_In_CallInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Im Anruf`)
};

/**
* | output |
* | --- |
* | "In a call" |
*
* @param {Presence_In_CallInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const presence_in_call = /** @type {((inputs?: Presence_In_CallInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Presence_In_CallInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_presence_in_call(inputs)
	return en_presence_in_call(inputs)
});