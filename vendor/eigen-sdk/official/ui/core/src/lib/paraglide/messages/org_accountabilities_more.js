/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Org_Accountabilities_MoreInputs */

const en_org_accountabilities_more = /** @type {(inputs: Org_Accountabilities_MoreInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`+${i?.count} more`)
};

const de_org_accountabilities_more = /** @type {(inputs: Org_Accountabilities_MoreInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`+${i?.count} weitere`)
};

/**
* | output |
* | --- |
* | "+{count} more" |
*
* @param {Org_Accountabilities_MoreInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const org_accountabilities_more = /** @type {((inputs: Org_Accountabilities_MoreInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Org_Accountabilities_MoreInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_org_accountabilities_more(inputs)
	return en_org_accountabilities_more(inputs)
});