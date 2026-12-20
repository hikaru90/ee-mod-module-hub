/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_AscendingInputs */

const en_records_ascending = /** @type {(inputs: Records_AscendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ascending`)
};

const de_records_ascending = /** @type {(inputs: Records_AscendingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aufsteigend`)
};

/**
* | output |
* | --- |
* | "Ascending" |
*
* @param {Records_AscendingInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_ascending = /** @type {((inputs?: Records_AscendingInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_AscendingInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_ascending(inputs)
	return en_records_ascending(inputs)
});