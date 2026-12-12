/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Nav_Company_BrandInputs */

const en_nav_company_brand = /** @type {(inputs: Nav_Company_BrandInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Brand`)
};

const de_nav_company_brand = /** @type {(inputs: Nav_Company_BrandInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Marke`)
};

/**
* | output |
* | --- |
* | "Brand" |
*
* @param {Nav_Company_BrandInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const nav_company_brand = /** @type {((inputs?: Nav_Company_BrandInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Nav_Company_BrandInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_nav_company_brand(inputs)
	return en_nav_company_brand(inputs)
});