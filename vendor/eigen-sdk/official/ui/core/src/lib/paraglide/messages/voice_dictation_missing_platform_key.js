/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Dictation_Missing_Platform_KeyInputs */

const en_voice_dictation_missing_platform_key = /** @type {(inputs: Voice_Dictation_Missing_Platform_KeyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Dictation isn’t set up on this server yet: eigenInference is not connected. An owner or admin can use the company’s own key under Settings → AI provider → Advanced.`)
};

const de_voice_dictation_missing_platform_key = /** @type {(inputs: Voice_Dictation_Missing_Platform_KeyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Diktieren ist auf diesem Server noch nicht eingerichtet: eigenInference ist nicht verbunden. Ein Owner oder Admin kann unter Einstellungen → KI-Anbieter → Erweitert den eigenen Schlüssel der Firma verwenden.`)
};

/**
* | output |
* | --- |
* | "Dictation isn’t set up on this server yet: eigenInference is not connected. An owner or admin can use the company’s own key under Settings → AI provider → Ad..." |
*
* @param {Voice_Dictation_Missing_Platform_KeyInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_dictation_missing_platform_key = /** @type {((inputs?: Voice_Dictation_Missing_Platform_KeyInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Dictation_Missing_Platform_KeyInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_dictation_missing_platform_key(inputs)
	return en_voice_dictation_missing_platform_key(inputs)
});