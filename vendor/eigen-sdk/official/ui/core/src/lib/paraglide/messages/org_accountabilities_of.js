/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Org_Accountabilities_OfInputs */

const en_org_accountabilities_of = /** @type {(inputs: Org_Accountabilities_OfInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Accountabilities of ${i?.name}`)
};

const de_org_accountabilities_of = /** @type {(inputs: Org_Accountabilities_OfInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Verantwortlichkeiten von ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Accountabilities of {name}" |
*
* @param {Org_Accountabilities_OfInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const org_accountabilities_of = /** @type {((inputs: Org_Accountabilities_OfInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Org_Accountabilities_OfInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_org_accountabilities_of(inputs)
	return en_org_accountabilities_of(inputs)
});