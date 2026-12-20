/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Recording_TimeInputs */

const en_voice_recording_time = /** @type {(inputs: Voice_Recording_TimeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Recording time`)
};

const de_voice_recording_time = /** @type {(inputs: Voice_Recording_TimeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aufnahmezeit`)
};

/**
* | output |
* | --- |
* | "Recording time" |
*
* @param {Voice_Recording_TimeInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_recording_time = /** @type {((inputs?: Voice_Recording_TimeInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Recording_TimeInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_recording_time(inputs)
	return en_voice_recording_time(inputs)
});