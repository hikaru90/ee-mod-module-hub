/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Nav_Company_MembersInputs */

const en_nav_company_members = /** @type {(inputs: Nav_Company_MembersInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Members & invites`)
};

const de_nav_company_members = /** @type {(inputs: Nav_Company_MembersInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mitglieder & Einladungen`)
};

/**
* | output |
* | --- |
* | "Members & invites" |
*
* @param {Nav_Company_MembersInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const nav_company_members = /** @type {((inputs?: Nav_Company_MembersInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Nav_Company_MembersInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_nav_company_members(inputs)
	return en_nav_company_members(inputs)
});