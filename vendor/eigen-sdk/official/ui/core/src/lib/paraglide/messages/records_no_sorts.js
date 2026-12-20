/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_No_SortsInputs */

const en_records_no_sorts = /** @type {(inputs: Records_No_SortsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No sorting: records keep their order.`)
};

const de_records_no_sorts = /** @type {(inputs: Records_No_SortsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Keine Sortierung: Einträge behalten ihre Reihenfolge.`)
};

/**
* | output |
* | --- |
* | "No sorting: records keep their order." |
*
* @param {Records_No_SortsInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_no_sorts = /** @type {((inputs?: Records_No_SortsInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_No_SortsInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_no_sorts(inputs)
	return en_records_no_sorts(inputs)
});