/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pwa_Banner_RegionInputs */

const en_pwa_banner_region = /** @type {(inputs: Pwa_Banner_RegionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Notifications on this device`)
};

const de_pwa_banner_region = /** @type {(inputs: Pwa_Banner_RegionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Benachrichtigungen auf diesem Gerät`)
};

/**
* | output |
* | --- |
* | "Notifications on this device" |
*
* @param {Pwa_Banner_RegionInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const pwa_banner_region = /** @type {((inputs?: Pwa_Banner_RegionInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pwa_Banner_RegionInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_pwa_banner_region(inputs)
	return en_pwa_banner_region(inputs)
});