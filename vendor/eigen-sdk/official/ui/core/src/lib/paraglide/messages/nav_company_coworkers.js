/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Nav_Company_CoworkersInputs */

const en_nav_company_coworkers = /** @type {(inputs: Nav_Company_CoworkersInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`AI Co-workers`)
};

const de_nav_company_coworkers = /** @type {(inputs: Nav_Company_CoworkersInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`KI-Kolleg:innen`)
};

/**
* | output |
* | --- |
* | "AI Co-workers" |
*
* @param {Nav_Company_CoworkersInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const nav_company_coworkers = /** @type {((inputs?: Nav_Company_CoworkersInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Nav_Company_CoworkersInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_nav_company_coworkers(inputs)
	return en_nav_company_coworkers(inputs)
});