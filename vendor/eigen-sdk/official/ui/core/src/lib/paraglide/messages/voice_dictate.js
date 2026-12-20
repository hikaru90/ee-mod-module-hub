/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_DictateInputs */

const en_voice_dictate = /** @type {(inputs: Voice_DictateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Dictate`)
};

const de_voice_dictate = /** @type {(inputs: Voice_DictateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Diktieren`)
};

/**
* | output |
* | --- |
* | "Dictate" |
*
* @param {Voice_DictateInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_dictate = /** @type {((inputs?: Voice_DictateInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_DictateInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_dictate(inputs)
	return en_voice_dictate(inputs)
});