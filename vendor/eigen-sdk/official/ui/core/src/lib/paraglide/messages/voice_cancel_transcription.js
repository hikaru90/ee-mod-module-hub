/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Cancel_TranscriptionInputs */

const en_voice_cancel_transcription = /** @type {(inputs: Voice_Cancel_TranscriptionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Cancel transcription`)
};

const de_voice_cancel_transcription = /** @type {(inputs: Voice_Cancel_TranscriptionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Verschriftlichung abbrechen`)
};

/**
* | output |
* | --- |
* | "Cancel transcription" |
*
* @param {Voice_Cancel_TranscriptionInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_cancel_transcription = /** @type {((inputs?: Voice_Cancel_TranscriptionInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Cancel_TranscriptionInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_cancel_transcription(inputs)
	return en_voice_cancel_transcription(inputs)
});