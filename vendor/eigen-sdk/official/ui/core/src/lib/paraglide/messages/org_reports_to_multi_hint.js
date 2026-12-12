/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Org_Reports_To_Multi_HintInputs */

const en_org_reports_to_multi_hint = /** @type {(inputs: Org_Reports_To_Multi_HintInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Select one or more managers (leave all unchecked for nobody).`)
};

const de_org_reports_to_multi_hint = /** @type {(inputs: Org_Reports_To_Multi_HintInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Wähle eine oder mehrere Leitungen (alle abwählen für niemandem).`)
};

/**
* | output |
* | --- |
* | "Select one or more managers (leave all unchecked for nobody)." |
*
* @param {Org_Reports_To_Multi_HintInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const org_reports_to_multi_hint = /** @type {((inputs?: Org_Reports_To_Multi_HintInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Org_Reports_To_Multi_HintInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_org_reports_to_multi_hint(inputs)
	return en_org_reports_to_multi_hint(inputs)
});