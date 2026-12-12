/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Presence_Ai_AvailableInputs */

const en_presence_ai_available = /** @type {(inputs: Presence_Ai_AvailableInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`AI co-worker · available, AI budget left today`)
};

const de_presence_ai_available = /** @type {(inputs: Presence_Ai_AvailableInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`KI-Kolleg:in · verfügbar, heute noch KI-Budget übrig`)
};

/**
* | output |
* | --- |
* | "AI co-worker · available, AI budget left today" |
*
* @param {Presence_Ai_AvailableInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const presence_ai_available = /** @type {((inputs?: Presence_Ai_AvailableInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Presence_Ai_AvailableInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_presence_ai_available(inputs)
	return en_presence_ai_available(inputs)
});