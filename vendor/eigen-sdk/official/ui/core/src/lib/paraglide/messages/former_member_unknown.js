/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Former_Member_UnknownInputs */

const en_former_member_unknown = /** @type {(inputs: Former_Member_UnknownInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Former member`)
};

const de_former_member_unknown = /** @type {(inputs: Former_Member_UnknownInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ehemaliges Mitglied`)
};

/**
* | output |
* | --- |
* | "Former member" |
*
* @param {Former_Member_UnknownInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const former_member_unknown = /** @type {((inputs?: Former_Member_UnknownInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Former_Member_UnknownInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_former_member_unknown(inputs)
	return en_former_member_unknown(inputs)
});