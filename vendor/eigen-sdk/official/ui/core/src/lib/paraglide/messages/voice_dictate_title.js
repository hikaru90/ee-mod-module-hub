/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Dictate_TitleInputs */

const en_voice_dictate_title = /** @type {(inputs: Voice_Dictate_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Dictate (speech to text)`)
};

const de_voice_dictate_title = /** @type {(inputs: Voice_Dictate_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Diktieren (Sprache zu Text)`)
};

/**
* | output |
* | --- |
* | "Dictate (speech to text)" |
*
* @param {Voice_Dictate_TitleInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_dictate_title = /** @type {((inputs?: Voice_Dictate_TitleInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Dictate_TitleInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_dictate_title(inputs)
	return en_voice_dictate_title(inputs)
});