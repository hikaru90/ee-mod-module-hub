/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Coworkers_Mention_AsInputs */

const en_coworkers_mention_as = /** @type {(inputs: Coworkers_Mention_AsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mention as`)
};

const de_coworkers_mention_as = /** @type {(inputs: Coworkers_Mention_AsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Erwähnen als`)
};

/**
* | output |
* | --- |
* | "Mention as" |
*
* @param {Coworkers_Mention_AsInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const coworkers_mention_as = /** @type {((inputs?: Coworkers_Mention_AsInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Coworkers_Mention_AsInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_coworkers_mention_as(inputs)
	return en_coworkers_mention_as(inputs)
});