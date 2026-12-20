/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Failure_TranscribeInputs */

const en_voice_failure_transcribe = /** @type {(inputs: Voice_Failure_TranscribeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Couldn't transcribe the recording`)
};

const de_voice_failure_transcribe = /** @type {(inputs: Voice_Failure_TranscribeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Die Aufnahme konnte nicht verschriftlicht werden`)
};

/**
* | output |
* | --- |
* | "Couldn't transcribe the recording" |
*
* @param {Voice_Failure_TranscribeInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_failure_transcribe = /** @type {((inputs?: Voice_Failure_TranscribeInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Failure_TranscribeInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_failure_transcribe(inputs)
	return en_voice_failure_transcribe(inputs)
});