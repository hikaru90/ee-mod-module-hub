/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Tab_ListsInputs */

const en_records_tab_lists = /** @type {(inputs: Records_Tab_ListsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Lists`)
};

const de_records_tab_lists = /** @type {(inputs: Records_Tab_ListsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Listen`)
};

/**
* | output |
* | --- |
* | "Lists" |
*
* @param {Records_Tab_ListsInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_tab_lists = /** @type {((inputs?: Records_Tab_ListsInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Tab_ListsInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_tab_lists(inputs)
	return en_records_tab_lists(inputs)
});