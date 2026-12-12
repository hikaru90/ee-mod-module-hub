/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Org_No_TitleInputs */

const en_org_no_title = /** @type {(inputs: Org_No_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No title yet`)
};

const de_org_no_title = /** @type {(inputs: Org_No_TitleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Noch kein Titel`)
};

/**
* | output |
* | --- |
* | "No title yet" |
*
* @param {Org_No_TitleInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const org_no_title = /** @type {((inputs?: Org_No_TitleInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Org_No_TitleInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_org_no_title(inputs)
	return en_org_no_title(inputs)
});