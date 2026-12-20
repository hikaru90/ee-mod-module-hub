/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pwa_Banner_Allow_AppInputs */

const en_pwa_banner_allow_app = /** @type {(inputs: Pwa_Banner_Allow_AppInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Allow notifications for this app in your phone’s settings to get messages here.`)
};

const de_pwa_banner_allow_app = /** @type {(inputs: Pwa_Banner_Allow_AppInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Erlaube Benachrichtigungen für diese App in den Einstellungen deines Telefons, um hier Nachrichten zu bekommen.`)
};

/**
* | output |
* | --- |
* | "Allow notifications for this app in your phone’s settings to get messages here." |
*
* @param {Pwa_Banner_Allow_AppInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const pwa_banner_allow_app = /** @type {((inputs?: Pwa_Banner_Allow_AppInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pwa_Banner_Allow_AppInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_pwa_banner_allow_app(inputs)
	return en_pwa_banner_allow_app(inputs)
});