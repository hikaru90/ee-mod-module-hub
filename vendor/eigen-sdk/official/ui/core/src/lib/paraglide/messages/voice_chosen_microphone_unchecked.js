/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Chosen_Microphone_UncheckedInputs */

const en_voice_chosen_microphone_unchecked = /** @type {(inputs: Voice_Chosen_Microphone_UncheckedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The chosen microphone could not be checked. Choose another under Audio devices in the settings menu.`)
};

const de_voice_chosen_microphone_unchecked = /** @type {(inputs: Voice_Chosen_Microphone_UncheckedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Das gewählte Mikrofon konnte nicht geprüft werden. Wähle im Einstellungsmenü unter „Audiogeräte“ ein anderes.`)
};

/**
* | output |
* | --- |
* | "The chosen microphone could not be checked. Choose another under Audio devices in the settings menu." |
*
* @param {Voice_Chosen_Microphone_UncheckedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_chosen_microphone_unchecked = /** @type {((inputs?: Voice_Chosen_Microphone_UncheckedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Chosen_Microphone_UncheckedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_chosen_microphone_unchecked(inputs)
	return en_voice_chosen_microphone_unchecked(inputs)
});