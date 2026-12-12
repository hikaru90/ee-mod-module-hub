/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Org_Reports_OfInputs */

const en_org_reports_of = /** @type {(inputs: Org_Reports_OfInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Reports to ${i?.name}`)
};

const de_org_reports_of = /** @type {(inputs: Org_Reports_OfInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Berichten an ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Reports to {name}" |
*
* @param {Org_Reports_OfInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const org_reports_of = /** @type {((inputs: Org_Reports_OfInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Org_Reports_OfInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_org_reports_of(inputs)
	return en_org_reports_of(inputs)
});