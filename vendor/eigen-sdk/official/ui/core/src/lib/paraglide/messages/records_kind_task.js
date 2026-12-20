/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Kind_TaskInputs */

const en_records_kind_task = /** @type {(inputs: Records_Kind_TaskInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Task`)
};

const de_records_kind_task = /** @type {(inputs: Records_Kind_TaskInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aufgabe`)
};

/**
* | output |
* | --- |
* | "Task" |
*
* @param {Records_Kind_TaskInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_kind_task = /** @type {((inputs?: Records_Kind_TaskInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Kind_TaskInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_kind_task(inputs)
	return en_records_kind_task(inputs)
});