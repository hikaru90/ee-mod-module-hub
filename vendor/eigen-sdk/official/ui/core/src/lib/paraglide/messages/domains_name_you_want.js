/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Name_You_WantInputs */

const en_domains_name_you_want = /** @type {(inputs: Domains_Name_You_WantInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The name you want`)
};

const de_domains_name_you_want = /** @type {(inputs: Domains_Name_You_WantInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Der Name, den du willst`)
};

/**
* | output |
* | --- |
* | "The name you want" |
*
* @param {Domains_Name_You_WantInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_name_you_want = /** @type {((inputs?: Domains_Name_You_WantInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Name_You_WantInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_name_you_want(inputs)
	return en_domains_name_you_want(inputs)
});