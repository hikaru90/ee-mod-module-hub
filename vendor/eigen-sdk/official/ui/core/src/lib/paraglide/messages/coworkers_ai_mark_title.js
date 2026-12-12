/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Coworkers_Ai_Mark_TitleInputs */

const en_coworkers_ai_mark_title = /** @type {(inputs: Coworkers_Ai_Mark_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`AI co-worker`)
};

const de_coworkers_ai_mark_title = /** @type {(inputs: Coworkers_Ai_Mark_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`KI-Kolleg:in`)
};

/**
* | output |
* | --- |
* | "AI co-worker" |
*
* @param {Coworkers_Ai_Mark_TitleInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const coworkers_ai_mark_title = /** @type {((inputs?: Coworkers_Ai_Mark_TitleInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Coworkers_Ai_Mark_TitleInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_coworkers_ai_mark_title(inputs)
	return en_coworkers_ai_mark_title(inputs)
});