/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Former_Member_AInputs */

const en_former_member_a = /** @type {(inputs: Former_Member_AInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A former member`)
};

const de_former_member_a = /** @type {(inputs: Former_Member_AInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ein ehemaliges Mitglied`)
};

/**
* | output |
* | --- |
* | "A former member" |
*
* @param {Former_Member_AInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const former_member_a = /** @type {((inputs?: Former_Member_AInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Former_Member_AInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_former_member_a(inputs)
	return en_former_member_a(inputs)
});