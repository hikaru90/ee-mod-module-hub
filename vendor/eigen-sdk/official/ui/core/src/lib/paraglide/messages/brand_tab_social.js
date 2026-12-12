/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Brand_Tab_SocialInputs */

const en_brand_tab_social = /** @type {(inputs: Brand_Tab_SocialInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Social`)
};

const de_brand_tab_social = /** @type {(inputs: Brand_Tab_SocialInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Social`)
};

/**
* | output |
* | --- |
* | "Social" |
*
* @param {Brand_Tab_SocialInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const brand_tab_social = /** @type {((inputs?: Brand_Tab_SocialInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_Tab_SocialInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_brand_tab_social(inputs)
	return en_brand_tab_social(inputs)
});