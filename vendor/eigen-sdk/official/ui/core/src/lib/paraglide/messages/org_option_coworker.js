/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Org_Option_CoworkerInputs */

const en_org_option_coworker = /** @type {(inputs: Org_Option_CoworkerInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.name} (AI)`)
};

const de_org_option_coworker = /** @type {(inputs: Org_Option_CoworkerInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.name} (KI)`)
};

/**
* | output |
* | --- |
* | "{name} (AI)" |
*
* @param {Org_Option_CoworkerInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const org_option_coworker = /** @type {((inputs: Org_Option_CoworkerInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Org_Option_CoworkerInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_org_option_coworker(inputs)
	return en_org_option_coworker(inputs)
});