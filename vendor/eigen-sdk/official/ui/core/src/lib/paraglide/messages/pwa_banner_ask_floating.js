/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pwa_Banner_Ask_FloatingInputs */

const en_pwa_banner_ask_floating = /** @type {(inputs: Pwa_Banner_Ask_FloatingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Messages, reminders and tasks reach this device once notifications are on here.`)
};

const de_pwa_banner_ask_floating = /** @type {(inputs: Pwa_Banner_Ask_FloatingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nachrichten, Erinnerungen und Aufgaben erreichen dieses Gerät, sobald Benachrichtigungen hier an sind.`)
};

/**
* | output |
* | --- |
* | "Messages, reminders and tasks reach this device once notifications are on here." |
*
* @param {Pwa_Banner_Ask_FloatingInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const pwa_banner_ask_floating = /** @type {((inputs?: Pwa_Banner_Ask_FloatingInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pwa_Banner_Ask_FloatingInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_pwa_banner_ask_floating(inputs)
	return en_pwa_banner_ask_floating(inputs)
});