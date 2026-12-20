/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pwa_Banner_Blocked_SentenceInputs */

const en_pwa_banner_blocked_sentence = /** @type {(inputs: Pwa_Banner_Blocked_SentenceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Notifications are blocked.`)
};

const de_pwa_banner_blocked_sentence = /** @type {(inputs: Pwa_Banner_Blocked_SentenceInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Benachrichtigungen sind blockiert.`)
};

/**
* | output |
* | --- |
* | "Notifications are blocked." |
*
* @param {Pwa_Banner_Blocked_SentenceInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const pwa_banner_blocked_sentence = /** @type {((inputs?: Pwa_Banner_Blocked_SentenceInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pwa_Banner_Blocked_SentenceInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_pwa_banner_blocked_sentence(inputs)
	return en_pwa_banner_blocked_sentence(inputs)
});