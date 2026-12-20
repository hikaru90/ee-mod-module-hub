/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ status: NonNullable<unknown> }} Capture_Transcription_Failed_StatusInputs */

const en_capture_transcription_failed_status = /** @type {(inputs: Capture_Transcription_Failed_StatusInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Transcription failed (${i?.status})`)
};

const de_capture_transcription_failed_status = /** @type {(inputs: Capture_Transcription_Failed_StatusInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Verschriftlichung fehlgeschlagen (${i?.status})`)
};

/**
* | output |
* | --- |
* | "Transcription failed ({status})" |
*
* @param {Capture_Transcription_Failed_StatusInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const capture_transcription_failed_status = /** @type {((inputs: Capture_Transcription_Failed_StatusInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Capture_Transcription_Failed_StatusInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_capture_transcription_failed_status(inputs)
	return en_capture_transcription_failed_status(inputs)
});