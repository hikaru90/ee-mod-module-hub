/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pwa_Banner_Not_NowInputs */

const en_pwa_banner_not_now = /** @type {(inputs: Pwa_Banner_Not_NowInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Not now`)
};

const de_pwa_banner_not_now = /** @type {(inputs: Pwa_Banner_Not_NowInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nicht jetzt`)
};

/**
* | output |
* | --- |
* | "Not now" |
*
* @param {Pwa_Banner_Not_NowInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const pwa_banner_not_now = /** @type {((inputs?: Pwa_Banner_Not_NowInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pwa_Banner_Not_NowInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_pwa_banner_not_now(inputs)
	return en_pwa_banner_not_now(inputs)
});