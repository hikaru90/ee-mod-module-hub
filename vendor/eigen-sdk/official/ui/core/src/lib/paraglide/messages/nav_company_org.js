/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Nav_Company_OrgInputs */

const en_nav_company_org = /** @type {(inputs: Nav_Company_OrgInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Org chart`)
};

const de_nav_company_org = /** @type {(inputs: Nav_Company_OrgInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Organigramm`)
};

/**
* | output |
* | --- |
* | "Org chart" |
*
* @param {Nav_Company_OrgInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const nav_company_org = /** @type {((inputs?: Nav_Company_OrgInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Nav_Company_OrgInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_nav_company_org(inputs)
	return en_nav_company_org(inputs)
});