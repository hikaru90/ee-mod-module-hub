/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ action: NonNullable<unknown> }} Pwa_Banner_Install_First_BodyInputs */

const en_pwa_banner_install_first_body = /** @type {(inputs: Pwa_Banner_Install_First_BodyInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`On iPhone and iPad, tap Share, then ${i?.action}, and open the app from there.`)
};

const de_pwa_banner_install_first_body = /** @type {(inputs: Pwa_Banner_Install_First_BodyInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Tippe auf iPhone und iPad auf „Teilen“, dann auf ${i?.action}, und öffne die App von dort.`)
};

/**
* | output |
* | --- |
* | "On iPhone and iPad, tap Share, then {action}, and open the app from there." |
*
* @param {Pwa_Banner_Install_First_BodyInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const pwa_banner_install_first_body = /** @type {((inputs: Pwa_Banner_Install_First_BodyInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pwa_Banner_Install_First_BodyInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_pwa_banner_install_first_body(inputs)
	return en_pwa_banner_install_first_body(inputs)
});