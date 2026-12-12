/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Presence_Ai_CappedInputs */

const en_presence_ai_capped = /** @type {(inputs: Presence_Ai_CappedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`AI co-worker · today’s AI budget is used up`)
};

const de_presence_ai_capped = /** @type {(inputs: Presence_Ai_CappedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`KI-Kolleg:in · das KI-Budget für heute ist aufgebraucht`)
};

/**
* | output |
* | --- |
* | "AI co-worker · today’s AI budget is used up" |
*
* @param {Presence_Ai_CappedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const presence_ai_capped = /** @type {((inputs?: Presence_Ai_CappedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Presence_Ai_CappedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_presence_ai_capped(inputs)
	return en_presence_ai_capped(inputs)
});