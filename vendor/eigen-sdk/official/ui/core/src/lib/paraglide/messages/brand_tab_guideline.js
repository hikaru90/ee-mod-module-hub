/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Brand_Tab_GuidelineInputs */

const en_brand_tab_guideline = /** @type {(inputs: Brand_Tab_GuidelineInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Guideline`)
};

const de_brand_tab_guideline = /** @type {(inputs: Brand_Tab_GuidelineInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Leitfaden`)
};

/**
* | output |
* | --- |
* | "Guideline" |
*
* @param {Brand_Tab_GuidelineInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const brand_tab_guideline = /** @type {((inputs?: Brand_Tab_GuidelineInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_Tab_GuidelineInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_brand_tab_guideline(inputs)
	return en_brand_tab_guideline(inputs)
});