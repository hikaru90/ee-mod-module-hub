/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ status: NonNullable<unknown> }} Domains_Buy_FailedInputs */

const en_domains_buy_failed = /** @type {(inputs: Domains_Buy_FailedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Buying the domain failed (HTTP ${i?.status}).`)
};

const de_domains_buy_failed = /** @type {(inputs: Domains_Buy_FailedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Der Kauf der Domain ist fehlgeschlagen (HTTP ${i?.status}).`)
};

/**
* | output |
* | --- |
* | "Buying the domain failed (HTTP {status})." |
*
* @param {Domains_Buy_FailedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_buy_failed = /** @type {((inputs: Domains_Buy_FailedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Buy_FailedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_buy_failed(inputs)
	return en_domains_buy_failed(inputs)
});