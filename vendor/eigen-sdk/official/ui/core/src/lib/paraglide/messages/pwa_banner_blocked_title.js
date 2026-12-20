/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pwa_Banner_Blocked_TitleInputs */

const en_pwa_banner_blocked_title = /** @type {(inputs: Pwa_Banner_Blocked_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Notifications are blocked`)
};

const de_pwa_banner_blocked_title = /** @type {(inputs: Pwa_Banner_Blocked_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Benachrichtigungen sind blockiert`)
};

/**
* | output |
* | --- |
* | "Notifications are blocked" |
*
* @param {Pwa_Banner_Blocked_TitleInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const pwa_banner_blocked_title = /** @type {((inputs?: Pwa_Banner_Blocked_TitleInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pwa_Banner_Blocked_TitleInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_pwa_banner_blocked_title(inputs)
	return en_pwa_banner_blocked_title(inputs)
});