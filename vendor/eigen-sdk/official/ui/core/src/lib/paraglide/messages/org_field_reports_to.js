/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Org_Field_Reports_ToInputs */

const en_org_field_reports_to = /** @type {(inputs: Org_Field_Reports_ToInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reports to`)
};

const de_org_field_reports_to = /** @type {(inputs: Org_Field_Reports_ToInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Berichtet an`)
};

/**
* | output |
* | --- |
* | "Reports to" |
*
* @param {Org_Field_Reports_ToInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const org_field_reports_to = /** @type {((inputs?: Org_Field_Reports_ToInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Org_Field_Reports_ToInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_org_field_reports_to(inputs)
	return en_org_field_reports_to(inputs)
});