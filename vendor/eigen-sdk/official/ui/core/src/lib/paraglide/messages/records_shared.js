/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_SharedInputs */

const en_records_shared = /** @type {(inputs: Records_SharedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Shared with the team`)
};

const de_records_shared = /** @type {(inputs: Records_SharedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mit dem Team geteilt`)
};

/**
* | output |
* | --- |
* | "Shared with the team" |
*
* @param {Records_SharedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_shared = /** @type {((inputs?: Records_SharedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_SharedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_shared(inputs)
	return en_records_shared(inputs)
});