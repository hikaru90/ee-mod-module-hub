/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Interrupted_KeptInputs */

const en_voice_interrupted_kept = /** @type {(inputs: Voice_Interrupted_KeptInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The recording was interrupted. What you said until then is kept.`)
};

const de_voice_interrupted_kept = /** @type {(inputs: Voice_Interrupted_KeptInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Die Aufnahme wurde unterbrochen. Was du bis dahin gesagt hast, ist noch da.`)
};

/**
* | output |
* | --- |
* | "The recording was interrupted. What you said until then is kept." |
*
* @param {Voice_Interrupted_KeptInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_interrupted_kept = /** @type {((inputs?: Voice_Interrupted_KeptInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Interrupted_KeptInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_interrupted_kept(inputs)
	return en_voice_interrupted_kept(inputs)
});