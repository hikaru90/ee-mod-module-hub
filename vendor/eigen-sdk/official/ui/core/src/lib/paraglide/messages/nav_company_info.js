/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Nav_Company_InfoInputs */

const en_nav_company_info = /** @type {(inputs: Nav_Company_InfoInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Who the company is and who works in it: its name and logo, members, the org chart, its AI co-workers, its brand and its company brain.`)
};

const de_nav_company_info = /** @type {(inputs: Nav_Company_InfoInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wer die Firma ist und wer in ihr arbeitet: Name und Logo, Mitglieder, Organigramm, KI-Kolleg:innen, Marke und das Firmengehirn.`)
};

/**
* | output |
* | --- |
* | "Who the company is and who works in it: its name and logo, members, the org chart, its AI co-workers, its brand and its company brain." |
*
* @param {Nav_Company_InfoInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const nav_company_info = /** @type {((inputs?: Nav_Company_InfoInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Nav_Company_InfoInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_nav_company_info(inputs)
	return en_nav_company_info(inputs)
});