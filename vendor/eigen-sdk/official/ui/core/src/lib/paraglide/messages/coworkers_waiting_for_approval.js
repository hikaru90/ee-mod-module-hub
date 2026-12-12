/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Coworkers_Waiting_For_ApprovalInputs */

const en_coworkers_waiting_for_approval = /** @type {(inputs: Coworkers_Waiting_For_ApprovalInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Waiting for approval: an owner or admin decides it in Needs you.`)
};

const de_coworkers_waiting_for_approval = /** @type {(inputs: Coworkers_Waiting_For_ApprovalInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wartet auf Freigabe: eine Inhaber:in oder ein Admin entscheidet unter „Braucht dich“.`)
};

/**
* | output |
* | --- |
* | "Waiting for approval: an owner or admin decides it in Needs you." |
*
* @param {Coworkers_Waiting_For_ApprovalInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const coworkers_waiting_for_approval = /** @type {((inputs?: Coworkers_Waiting_For_ApprovalInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Coworkers_Waiting_For_ApprovalInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_coworkers_waiting_for_approval(inputs)
	return en_coworkers_waiting_for_approval(inputs)
});