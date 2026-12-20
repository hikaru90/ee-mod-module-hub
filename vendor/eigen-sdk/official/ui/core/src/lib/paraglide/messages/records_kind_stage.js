/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Kind_StageInputs */

const en_records_kind_stage = /** @type {(inputs: Records_Kind_StageInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Stage change`)
};

const de_records_kind_stage = /** @type {(inputs: Records_Kind_StageInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Phasenwechsel`)
};

/**
* | output |
* | --- |
* | "Stage change" |
*
* @param {Records_Kind_StageInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_kind_stage = /** @type {((inputs?: Records_Kind_StageInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Kind_StageInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_kind_stage(inputs)
	return en_records_kind_stage(inputs)
});