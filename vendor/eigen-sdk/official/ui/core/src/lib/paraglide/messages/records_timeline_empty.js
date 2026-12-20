/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Timeline_EmptyInputs */

const en_records_timeline_empty = /** @type {(inputs: Records_Timeline_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No activity yet.`)
};

const de_records_timeline_empty = /** @type {(inputs: Records_Timeline_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Noch keine Aktivität.`)
};

/**
* | output |
* | --- |
* | "No activity yet." |
*
* @param {Records_Timeline_EmptyInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_timeline_empty = /** @type {((inputs?: Records_Timeline_EmptyInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Timeline_EmptyInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_timeline_empty(inputs)
	return en_records_timeline_empty(inputs)
});