/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pwa_Banner_Allow_App_LongInputs */

const en_pwa_banner_allow_app_long = /** @type {(inputs: Pwa_Banner_Allow_App_LongInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Allow notifications for this app in your phone’s settings to get messages, reminders and tasks here.`)
};

const de_pwa_banner_allow_app_long = /** @type {(inputs: Pwa_Banner_Allow_App_LongInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Erlaube Benachrichtigungen für diese App in den Einstellungen deines Telefons, um Nachrichten, Erinnerungen und Aufgaben hier zu bekommen.`)
};

/**
* | output |
* | --- |
* | "Allow notifications for this app in your phone’s settings to get messages, reminders and tasks here." |
*
* @param {Pwa_Banner_Allow_App_LongInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const pwa_banner_allow_app_long = /** @type {((inputs?: Pwa_Banner_Allow_App_LongInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pwa_Banner_Allow_App_LongInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_pwa_banner_allow_app_long(inputs)
	return en_pwa_banner_allow_app_long(inputs)
});