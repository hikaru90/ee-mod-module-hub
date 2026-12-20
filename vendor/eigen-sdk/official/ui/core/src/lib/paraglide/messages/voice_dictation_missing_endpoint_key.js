/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Dictation_Missing_Endpoint_KeyInputs */

const en_voice_dictation_missing_endpoint_key = /** @type {(inputs: Voice_Dictation_Missing_Endpoint_KeyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Dictation needs the company’s endpoint and key. The company owner adds them in Settings → AI provider → Advanced.`)
};

const de_voice_dictation_missing_endpoint_key = /** @type {(inputs: Voice_Dictation_Missing_Endpoint_KeyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Diktieren braucht den Endpunkt und Schlüssel der Firma. Der Owner der Firma trägt sie unter Einstellungen → KI-Anbieter → Erweitert ein.`)
};

/**
* | output |
* | --- |
* | "Dictation needs the company’s endpoint and key. The company owner adds them in Settings → AI provider → Advanced." |
*
* @param {Voice_Dictation_Missing_Endpoint_KeyInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_dictation_missing_endpoint_key = /** @type {((inputs?: Voice_Dictation_Missing_Endpoint_KeyInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Dictation_Missing_Endpoint_KeyInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_dictation_missing_endpoint_key(inputs)
	return en_voice_dictation_missing_endpoint_key(inputs)
});