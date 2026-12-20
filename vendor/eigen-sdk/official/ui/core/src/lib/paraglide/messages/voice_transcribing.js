/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_TranscribingInputs */

const en_voice_transcribing = /** @type {(inputs: Voice_TranscribingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Transcribing…`)
};

const de_voice_transcribing = /** @type {(inputs: Voice_TranscribingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wird verschriftlicht…`)
};

/**
* | output |
* | --- |
* | "Transcribing…" |
*
* @param {Voice_TranscribingInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_transcribing = /** @type {((inputs?: Voice_TranscribingInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_TranscribingInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_transcribing(inputs)
	return en_voice_transcribing(inputs)
});