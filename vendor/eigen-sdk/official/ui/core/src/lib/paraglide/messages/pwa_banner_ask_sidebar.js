/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pwa_Banner_Ask_SidebarInputs */

const en_pwa_banner_ask_sidebar = /** @type {(inputs: Pwa_Banner_Ask_SidebarInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Direct messages, @mentions and replies to your threads.`)
};

const de_pwa_banner_ask_sidebar = /** @type {(inputs: Pwa_Banner_Ask_SidebarInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Direktnachrichten, @Erwähnungen und Antworten in deinen Threads.`)
};

/**
* | output |
* | --- |
* | "Direct messages, @mentions and replies to your threads." |
*
* @param {Pwa_Banner_Ask_SidebarInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const pwa_banner_ask_sidebar = /** @type {((inputs?: Pwa_Banner_Ask_SidebarInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pwa_Banner_Ask_SidebarInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_pwa_banner_ask_sidebar(inputs)
	return en_pwa_banner_ask_sidebar(inputs)
});