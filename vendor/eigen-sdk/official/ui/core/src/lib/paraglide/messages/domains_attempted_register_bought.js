/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Domains_Attempted_Register_BoughtInputs */

const en_domains_attempted_register_bought = /** @type {(inputs: Domains_Attempted_Register_BoughtInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Registering the bought domain ${i?.name} (the control plane charges, registers and sets up DNS)`)
};

const de_domains_attempted_register_bought = /** @type {(inputs: Domains_Attempted_Register_BoughtInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Die gekaufte Domain ${i?.name} registrieren (die Control Plane rechnet ab, registriert und richtet DNS ein)`)
};

/**
* | output |
* | --- |
* | "Registering the bought domain {name} (the control plane charges, registers and sets up DNS)" |
*
* @param {Domains_Attempted_Register_BoughtInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_attempted_register_bought = /** @type {((inputs: Domains_Attempted_Register_BoughtInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Attempted_Register_BoughtInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_attempted_register_bought(inputs)
	return en_domains_attempted_register_bought(inputs)
});