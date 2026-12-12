/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Brand_Tab_StyleInputs */

const en_brand_tab_style = /** @type {(inputs: Brand_Tab_StyleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Style`)
};

const de_brand_tab_style = /** @type {(inputs: Brand_Tab_StyleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Stil`)
};

/**
* | output |
* | --- |
* | "Style" |
*
* @param {Brand_Tab_StyleInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const brand_tab_style = /** @type {((inputs?: Brand_Tab_StyleInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_Tab_StyleInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_brand_tab_style(inputs)
	return en_brand_tab_style(inputs)
});