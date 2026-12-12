/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Coworkers_Ai_MarkInputs */

const en_coworkers_ai_mark = /** @type {(inputs: Coworkers_Ai_MarkInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`AI`)
};

const de_coworkers_ai_mark = /** @type {(inputs: Coworkers_Ai_MarkInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`KI`)
};

/**
* | output |
* | --- |
* | "AI" |
*
* @param {Coworkers_Ai_MarkInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const coworkers_ai_mark = /** @type {((inputs?: Coworkers_Ai_MarkInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Coworkers_Ai_MarkInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_coworkers_ai_mark(inputs)
	return en_coworkers_ai_mark(inputs)
});