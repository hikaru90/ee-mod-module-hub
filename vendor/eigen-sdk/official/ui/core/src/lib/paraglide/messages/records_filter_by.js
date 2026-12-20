/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Filter_ByInputs */

const en_records_filter_by = /** @type {(inputs: Records_Filter_ByInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Filter by this`)
};

const de_records_filter_by = /** @type {(inputs: Records_Filter_ByInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Danach filtern`)
};

/**
* | output |
* | --- |
* | "Filter by this" |
*
* @param {Records_Filter_ByInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_filter_by = /** @type {((inputs?: Records_Filter_ByInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Filter_ByInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_filter_by(inputs)
	return en_records_filter_by(inputs)
});