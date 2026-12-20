/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Stale_Microphone_ShortInputs */

const en_voice_stale_microphone_short = /** @type {(inputs: Voice_Stale_Microphone_ShortInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Chosen mic not found, using the default`)
};

const de_voice_stale_microphone_short = /** @type {(inputs: Voice_Stale_Microphone_ShortInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Gewähltes Mikrofon nicht gefunden, Standard wird verwendet`)
};

/**
* | output |
* | --- |
* | "Chosen mic not found, using the default" |
*
* @param {Voice_Stale_Microphone_ShortInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_stale_microphone_short = /** @type {((inputs?: Voice_Stale_Microphone_ShortInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Stale_Microphone_ShortInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_stale_microphone_short(inputs)
	return en_voice_stale_microphone_short(inputs)
});