/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Stale_Microphone_NoteInputs */

const en_voice_stale_microphone_note = /** @type {(inputs: Voice_Stale_Microphone_NoteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your chosen microphone wasn't found, so the default microphone is recording. Choose another under Audio devices in the settings menu.`)
};

const de_voice_stale_microphone_note = /** @type {(inputs: Voice_Stale_Microphone_NoteInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Dein gewähltes Mikrofon wurde nicht gefunden, deshalb nimmt das Standardmikrofon auf. Wähle im Einstellungsmenü unter „Audiogeräte“ ein anderes.`)
};

/**
* | output |
* | --- |
* | "Your chosen microphone wasn't found, so the default microphone is recording. Choose another under Audio devices in the settings menu." |
*
* @param {Voice_Stale_Microphone_NoteInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_stale_microphone_note = /** @type {((inputs?: Voice_Stale_Microphone_NoteInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Stale_Microphone_NoteInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_stale_microphone_note(inputs)
	return en_voice_stale_microphone_note(inputs)
});