/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Failure_RecorderInputs */

const en_voice_failure_recorder = /** @type {(inputs: Voice_Failure_RecorderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Recording failed`)
};

const de_voice_failure_recorder = /** @type {(inputs: Voice_Failure_RecorderInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aufnahme fehlgeschlagen`)
};

/**
* | output |
* | --- |
* | "Recording failed" |
*
* @param {Voice_Failure_RecorderInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_failure_recorder = /** @type {((inputs?: Voice_Failure_RecorderInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Failure_RecorderInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_failure_recorder(inputs)
	return en_voice_failure_recorder(inputs)
});