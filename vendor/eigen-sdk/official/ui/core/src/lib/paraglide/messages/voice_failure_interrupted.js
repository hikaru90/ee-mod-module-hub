/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Failure_InterruptedInputs */

const en_voice_failure_interrupted = /** @type {(inputs: Voice_Failure_InterruptedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The recording was interrupted`)
};

const de_voice_failure_interrupted = /** @type {(inputs: Voice_Failure_InterruptedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Die Aufnahme wurde unterbrochen`)
};

/**
* | output |
* | --- |
* | "The recording was interrupted" |
*
* @param {Voice_Failure_InterruptedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_failure_interrupted = /** @type {((inputs?: Voice_Failure_InterruptedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Failure_InterruptedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_failure_interrupted(inputs)
	return en_voice_failure_interrupted(inputs)
});