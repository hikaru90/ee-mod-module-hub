/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Org_Field_AccountabilitiesInputs */

const en_org_field_accountabilities = /** @type {(inputs: Org_Field_AccountabilitiesInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Accountabilities`)
};

const de_org_field_accountabilities = /** @type {(inputs: Org_Field_AccountabilitiesInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Verantwortlichkeiten`)
};

/**
* | output |
* | --- |
* | "Accountabilities" |
*
* @param {Org_Field_AccountabilitiesInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const org_field_accountabilities = /** @type {((inputs?: Org_Field_AccountabilitiesInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Org_Field_AccountabilitiesInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_org_field_accountabilities(inputs)
	return en_org_field_accountabilities(inputs)
});