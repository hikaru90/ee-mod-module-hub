/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Failure_MicrophoneInputs */

const en_voice_failure_microphone = /** @type {(inputs: Voice_Failure_MicrophoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Couldn't access the microphone`)
};

const de_voice_failure_microphone = /** @type {(inputs: Voice_Failure_MicrophoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Kein Zugriff auf das Mikrofon`)
};

/**
* | output |
* | --- |
* | "Couldn't access the microphone" |
*
* @param {Voice_Failure_MicrophoneInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_failure_microphone = /** @type {((inputs?: Voice_Failure_MicrophoneInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Failure_MicrophoneInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_failure_microphone(inputs)
	return en_voice_failure_microphone(inputs)
});