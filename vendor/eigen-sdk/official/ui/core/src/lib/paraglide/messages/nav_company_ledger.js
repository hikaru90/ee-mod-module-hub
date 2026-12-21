/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Nav_Company_LedgerInputs */

const en_nav_company_ledger = /** @type {(inputs: Nav_Company_LedgerInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Business ledger`)
};

const de_nav_company_ledger = /** @type {(inputs: Nav_Company_LedgerInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Geschäftsbuch`)
};

/**
* | output |
* | --- |
* | "Business ledger" |
*
* @param {Nav_Company_LedgerInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const nav_company_ledger = /** @type {((inputs?: Nav_Company_LedgerInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Nav_Company_LedgerInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_nav_company_ledger(inputs)
	return en_nav_company_ledger(inputs)
});