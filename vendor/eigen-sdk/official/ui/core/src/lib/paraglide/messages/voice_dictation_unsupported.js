/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Dictation_UnsupportedInputs */

const en_voice_dictation_unsupported = /** @type {(inputs: Voice_Dictation_UnsupportedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Voice input is not available in this browser`)
};

const de_voice_dictation_unsupported = /** @type {(inputs: Voice_Dictation_UnsupportedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Spracheingabe ist in diesem Browser nicht verfügbar`)
};

/**
* | output |
* | --- |
* | "Voice input is not available in this browser" |
*
* @param {Voice_Dictation_UnsupportedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_dictation_unsupported = /** @type {((inputs?: Voice_Dictation_UnsupportedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Dictation_UnsupportedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_dictation_unsupported(inputs)
	return en_voice_dictation_unsupported(inputs)
});