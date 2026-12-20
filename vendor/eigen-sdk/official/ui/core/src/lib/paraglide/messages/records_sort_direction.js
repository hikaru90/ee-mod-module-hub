/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Sort_DirectionInputs */

const en_records_sort_direction = /** @type {(inputs: Records_Sort_DirectionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sort direction`)
};

const de_records_sort_direction = /** @type {(inputs: Records_Sort_DirectionInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sortierrichtung`)
};

/**
* | output |
* | --- |
* | "Sort direction" |
*
* @param {Records_Sort_DirectionInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_sort_direction = /** @type {((inputs?: Records_Sort_DirectionInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Sort_DirectionInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_sort_direction(inputs)
	return en_records_sort_direction(inputs)
});