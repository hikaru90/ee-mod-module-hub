/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Failure_EmptyInputs */

const en_voice_failure_empty = /** @type {(inputs: Voice_Failure_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No speech detected`)
};

const de_voice_failure_empty = /** @type {(inputs: Voice_Failure_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Keine Sprache erkannt`)
};

/**
* | output |
* | --- |
* | "No speech detected" |
*
* @param {Voice_Failure_EmptyInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_failure_empty = /** @type {((inputs?: Voice_Failure_EmptyInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Failure_EmptyInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_failure_empty(inputs)
	return en_voice_failure_empty(inputs)
});