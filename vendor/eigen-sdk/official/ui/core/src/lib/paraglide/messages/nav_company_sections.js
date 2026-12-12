/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Nav_Company_SectionsInputs */

const en_nav_company_sections = /** @type {(inputs: Nav_Company_SectionsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Company sections`)
};

const de_nav_company_sections = /** @type {(inputs: Nav_Company_SectionsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Bereiche der Firma`)
};

/**
* | output |
* | --- |
* | "Company sections" |
*
* @param {Nav_Company_SectionsInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const nav_company_sections = /** @type {((inputs?: Nav_Company_SectionsInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Nav_Company_SectionsInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_nav_company_sections(inputs)
	return en_nav_company_sections(inputs)
});