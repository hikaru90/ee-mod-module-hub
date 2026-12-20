/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_No_MatchesInputs */

const en_records_no_matches = /** @type {(inputs: Records_No_MatchesInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No matches`)
};

const de_records_no_matches = /** @type {(inputs: Records_No_MatchesInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Keine Treffer`)
};

/**
* | output |
* | --- |
* | "No matches" |
*
* @param {Records_No_MatchesInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_no_matches = /** @type {((inputs?: Records_No_MatchesInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_No_MatchesInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_no_matches(inputs)
	return en_records_no_matches(inputs)
});