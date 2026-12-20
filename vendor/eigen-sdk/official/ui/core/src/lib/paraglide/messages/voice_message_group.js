/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Message_GroupInputs */

const en_voice_message_group = /** @type {(inputs: Voice_Message_GroupInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Voice message`)
};

const de_voice_message_group = /** @type {(inputs: Voice_Message_GroupInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sprachnachricht`)
};

/**
* | output |
* | --- |
* | "Voice message" |
*
* @param {Voice_Message_GroupInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_message_group = /** @type {((inputs?: Voice_Message_GroupInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Message_GroupInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_message_group(inputs)
	return en_voice_message_group(inputs)
});