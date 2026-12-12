/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Use_RecordingInputs */

const en_voice_use_recording = /** @type {(inputs: Voice_Use_RecordingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Use recording`)
};

const de_voice_use_recording = /** @type {(inputs: Voice_Use_RecordingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aufnahme verwenden`)
};

/**
* | output |
* | --- |
* | "Use recording" |
*
* @param {Voice_Use_RecordingInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_use_recording = /** @type {((inputs?: Voice_Use_RecordingInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Use_RecordingInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_use_recording(inputs)
	return en_voice_use_recording(inputs)
});