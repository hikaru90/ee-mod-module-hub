/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ column: NonNullable<unknown> }} Table_Sort_ByInputs */

const en_table_sort_by = /** @type {(inputs: Table_Sort_ByInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Sort by ${i?.column}`)
};

const de_table_sort_by = /** @type {(inputs: Table_Sort_ByInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Nach ${i?.column} sortieren`)
};

/**
* | output |
* | --- |
* | "Sort by {column}" |
*
* @param {Table_Sort_ByInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const table_sort_by = /** @type {((inputs: Table_Sort_ByInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Table_Sort_ByInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_table_sort_by(inputs)
	return en_table_sort_by(inputs)
});