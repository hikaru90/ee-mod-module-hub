/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Done_TranscribeInputs */

const en_voice_done_transcribe = /** @type {(inputs: Voice_Done_TranscribeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Done — transcribe`)
};

const de_voice_done_transcribe = /** @type {(inputs: Voice_Done_TranscribeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fertig – verschriftlichen`)
};

/**
* | output |
* | --- |
* | "Done — transcribe" |
*
* @param {Voice_Done_TranscribeInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_done_transcribe = /** @type {((inputs?: Voice_Done_TranscribeInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Done_TranscribeInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_done_transcribe(inputs)
	return en_voice_done_transcribe(inputs)
});