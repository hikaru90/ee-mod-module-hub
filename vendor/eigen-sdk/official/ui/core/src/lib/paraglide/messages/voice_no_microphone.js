/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_No_MicrophoneInputs */

const en_voice_no_microphone = /** @type {(inputs: Voice_No_MicrophoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No microphone is connected, or the browser shows none to this page. Plug one in, allow the microphone for this site, and try again.`)
};

const de_voice_no_microphone = /** @type {(inputs: Voice_No_MicrophoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Kein Mikrofon angeschlossen, oder der Browser zeigt dieser Seite keines. Schließe eines an, erlaube das Mikrofon für diese Seite und versuche es erneut.`)
};

/**
* | output |
* | --- |
* | "No microphone is connected, or the browser shows none to this page. Plug one in, allow the microphone for this site, and try again." |
*
* @param {Voice_No_MicrophoneInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_no_microphone = /** @type {((inputs?: Voice_No_MicrophoneInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_No_MicrophoneInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_no_microphone(inputs)
	return en_voice_no_microphone(inputs)
});