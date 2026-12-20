/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ label: NonNullable<unknown> }} Voice_Chosen_Microphone_UnavailableInputs */

const en_voice_chosen_microphone_unavailable = /** @type {(inputs: Voice_Chosen_Microphone_UnavailableInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`The chosen microphone (${i?.label}) is not available. Choose another under Audio devices in the settings menu.`)
};

const de_voice_chosen_microphone_unavailable = /** @type {(inputs: Voice_Chosen_Microphone_UnavailableInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Das gewählte Mikrofon (${i?.label}) ist nicht verfügbar. Wähle im Einstellungsmenü unter „Audiogeräte“ ein anderes.`)
};

/**
* | output |
* | --- |
* | "The chosen microphone ({label}) is not available. Choose another under Audio devices in the settings menu." |
*
* @param {Voice_Chosen_Microphone_UnavailableInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_chosen_microphone_unavailable = /** @type {((inputs: Voice_Chosen_Microphone_UnavailableInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Chosen_Microphone_UnavailableInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_chosen_microphone_unavailable(inputs)
	return en_voice_chosen_microphone_unavailable(inputs)
});