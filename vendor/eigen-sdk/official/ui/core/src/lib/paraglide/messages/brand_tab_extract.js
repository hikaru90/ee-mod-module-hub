/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Brand_Tab_ExtractInputs */

const en_brand_tab_extract = /** @type {(inputs: Brand_Tab_ExtractInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Extract`)
};

const de_brand_tab_extract = /** @type {(inputs: Brand_Tab_ExtractInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Extrahieren`)
};

/**
* | output |
* | --- |
* | "Extract" |
*
* @param {Brand_Tab_ExtractInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const brand_tab_extract = /** @type {((inputs?: Brand_Tab_ExtractInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_Tab_ExtractInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_brand_tab_extract(inputs)
	return en_brand_tab_extract(inputs)
});