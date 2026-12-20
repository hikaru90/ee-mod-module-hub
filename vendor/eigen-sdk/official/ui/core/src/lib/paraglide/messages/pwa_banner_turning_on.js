/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pwa_Banner_Turning_OnInputs */

const en_pwa_banner_turning_on = /** @type {(inputs: Pwa_Banner_Turning_OnInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Turning on…`)
};

const de_pwa_banner_turning_on = /** @type {(inputs: Pwa_Banner_Turning_OnInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wird eingeschaltet…`)
};

/**
* | output |
* | --- |
* | "Turning on…" |
*
* @param {Pwa_Banner_Turning_OnInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const pwa_banner_turning_on = /** @type {((inputs?: Pwa_Banner_Turning_OnInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pwa_Banner_Turning_OnInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_pwa_banner_turning_on(inputs)
	return en_pwa_banner_turning_on(inputs)
});