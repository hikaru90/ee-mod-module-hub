/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Discard_RecordingInputs */

const en_voice_discard_recording = /** @type {(inputs: Voice_Discard_RecordingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Discard recording`)
};

const de_voice_discard_recording = /** @type {(inputs: Voice_Discard_RecordingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aufnahme verwerfen`)
};

/**
* | output |
* | --- |
* | "Discard recording" |
*
* @param {Voice_Discard_RecordingInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_discard_recording = /** @type {((inputs?: Voice_Discard_RecordingInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Discard_RecordingInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_discard_recording(inputs)
	return en_voice_discard_recording(inputs)
});