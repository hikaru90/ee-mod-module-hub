/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Registration_FailedInputs */

const en_domains_registration_failed = /** @type {(inputs: Domains_Registration_FailedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The registration failed.`)
};

const de_domains_registration_failed = /** @type {(inputs: Domains_Registration_FailedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Die Registrierung ist fehlgeschlagen.`)
};

/**
* | output |
* | --- |
* | "The registration failed." |
*
* @param {Domains_Registration_FailedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_registration_failed = /** @type {((inputs?: Domains_Registration_FailedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Registration_FailedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_registration_failed(inputs)
	return en_domains_registration_failed(inputs)
});