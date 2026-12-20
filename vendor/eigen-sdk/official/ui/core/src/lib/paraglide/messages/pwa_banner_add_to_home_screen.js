/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pwa_Banner_Add_To_Home_ScreenInputs */

const en_pwa_banner_add_to_home_screen = /** @type {(inputs: Pwa_Banner_Add_To_Home_ScreenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Add to Home Screen`)
};

const de_pwa_banner_add_to_home_screen = /** @type {(inputs: Pwa_Banner_Add_To_Home_ScreenInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Zum Home-Bildschirm`)
};

/**
* | output |
* | --- |
* | "Add to Home Screen" |
*
* @param {Pwa_Banner_Add_To_Home_ScreenInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const pwa_banner_add_to_home_screen = /** @type {((inputs?: Pwa_Banner_Add_To_Home_ScreenInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pwa_Banner_Add_To_Home_ScreenInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_pwa_banner_add_to_home_screen(inputs)
	return en_pwa_banner_add_to_home_screen(inputs)
});