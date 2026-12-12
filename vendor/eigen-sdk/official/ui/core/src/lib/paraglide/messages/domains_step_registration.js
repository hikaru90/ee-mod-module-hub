/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Step_RegistrationInputs */

const en_domains_step_registration = /** @type {(inputs: Domains_Step_RegistrationInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registration`)
};

const de_domains_step_registration = /** @type {(inputs: Domains_Step_RegistrationInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registrierung`)
};

/**
* | output |
* | --- |
* | "Registration" |
*
* @param {Domains_Step_RegistrationInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_step_registration = /** @type {((inputs?: Domains_Step_RegistrationInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Step_RegistrationInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_step_registration(inputs)
	return en_domains_step_registration(inputs)
});