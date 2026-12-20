/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Voice_Failure_PermissionInputs */

const en_voice_failure_permission = /** @type {(inputs: Voice_Failure_PermissionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Microphone permission denied`)
};

const de_voice_failure_permission = /** @type {(inputs: Voice_Failure_PermissionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Zugriff auf das Mikrofon verweigert`)
};

/**
* | output |
* | --- |
* | "Microphone permission denied" |
*
* @param {Voice_Failure_PermissionInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const voice_failure_permission = /** @type {((inputs?: Voice_Failure_PermissionInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Voice_Failure_PermissionInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_voice_failure_permission(inputs)
	return en_voice_failure_permission(inputs)
});