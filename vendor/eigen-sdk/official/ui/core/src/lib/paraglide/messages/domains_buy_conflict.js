/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Buy_ConflictInputs */

const en_domains_buy_conflict = /** @type {(inputs: Domains_Buy_ConflictInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The domain could not be bought (HTTP 409).`)
};

const de_domains_buy_conflict = /** @type {(inputs: Domains_Buy_ConflictInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Die Domain konnte nicht gekauft werden (HTTP 409).`)
};

/**
* | output |
* | --- |
* | "The domain could not be bought (HTTP 409)." |
*
* @param {Domains_Buy_ConflictInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_buy_conflict = /** @type {((inputs?: Domains_Buy_ConflictInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Buy_ConflictInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_buy_conflict(inputs)
	return en_domains_buy_conflict(inputs)
});