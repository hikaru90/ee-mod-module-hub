/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Brand_Tab_MaterialInputs */

const en_brand_tab_material = /** @type {(inputs: Brand_Tab_MaterialInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Material`)
};

const de_brand_tab_material = /** @type {(inputs: Brand_Tab_MaterialInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Material`)
};

/**
* | output |
* | --- |
* | "Material" |
*
* @param {Brand_Tab_MaterialInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const brand_tab_material = /** @type {((inputs?: Brand_Tab_MaterialInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Brand_Tab_MaterialInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_brand_tab_material(inputs)
	return en_brand_tab_material(inputs)
});