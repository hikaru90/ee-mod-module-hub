/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Domains_Attempted_FollowInputs */

const en_domains_attempted_follow = /** @type {(inputs: Domains_Attempted_FollowInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Following the registration of ${i?.name}`)
};

const de_domains_attempted_follow = /** @type {(inputs: Domains_Attempted_FollowInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Die Registrierung von ${i?.name} verfolgen`)
};

/**
* | output |
* | --- |
* | "Following the registration of {name}" |
*
* @param {Domains_Attempted_FollowInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_attempted_follow = /** @type {((inputs: Domains_Attempted_FollowInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Attempted_FollowInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_attempted_follow(inputs)
	return en_domains_attempted_follow(inputs)
});