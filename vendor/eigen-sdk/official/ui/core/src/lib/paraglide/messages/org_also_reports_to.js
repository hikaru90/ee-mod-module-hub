/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ names: NonNullable<unknown> }} Org_Also_Reports_ToInputs */

const en_org_also_reports_to = /** @type {(inputs: Org_Also_Reports_ToInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Also reports to ${i?.names}`)
};

const de_org_also_reports_to = /** @type {(inputs: Org_Also_Reports_ToInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Berichtet auch an ${i?.names}`)
};

/**
* | output |
* | --- |
* | "Also reports to {names}" |
*
* @param {Org_Also_Reports_ToInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const org_also_reports_to = /** @type {((inputs: Org_Also_Reports_ToInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Org_Also_Reports_ToInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_org_also_reports_to(inputs)
	return en_org_also_reports_to(inputs)
});