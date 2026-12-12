/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Org_Accountabilities_HintInputs */

const en_org_accountabilities_hint = /** @type {(inputs: Org_Accountabilities_HintInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`One per line, up to 8.`)
};

const de_org_accountabilities_hint = /** @type {(inputs: Org_Accountabilities_HintInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Eine pro Zeile, bis zu 8.`)
};

/**
* | output |
* | --- |
* | "One per line, up to 8." |
*
* @param {Org_Accountabilities_HintInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const org_accountabilities_hint = /** @type {((inputs?: Org_Accountabilities_HintInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Org_Accountabilities_HintInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_org_accountabilities_hint(inputs)
	return en_org_accountabilities_hint(inputs)
});