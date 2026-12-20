/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_SearchInputs */

const en_records_search = /** @type {(inputs: Records_SearchInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Search…`)
};

const de_records_search = /** @type {(inputs: Records_SearchInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Suchen…`)
};

/**
* | output |
* | --- |
* | "Search…" |
*
* @param {Records_SearchInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_search = /** @type {((inputs?: Records_SearchInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_SearchInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_search(inputs)
	return en_records_search(inputs)
});