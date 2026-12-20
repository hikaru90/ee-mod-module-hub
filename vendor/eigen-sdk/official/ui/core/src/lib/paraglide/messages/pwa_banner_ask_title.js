/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pwa_Banner_Ask_TitleInputs */

const en_pwa_banner_ask_title = /** @type {(inputs: Pwa_Banner_Ask_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Turn on notifications on this device`)
};

const de_pwa_banner_ask_title = /** @type {(inputs: Pwa_Banner_Ask_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Benachrichtigungen auf diesem Gerät einschalten`)
};

/**
* | output |
* | --- |
* | "Turn on notifications on this device" |
*
* @param {Pwa_Banner_Ask_TitleInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const pwa_banner_ask_title = /** @type {((inputs?: Pwa_Banner_Ask_TitleInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pwa_Banner_Ask_TitleInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_pwa_banner_ask_title(inputs)
	return en_pwa_banner_ask_title(inputs)
});