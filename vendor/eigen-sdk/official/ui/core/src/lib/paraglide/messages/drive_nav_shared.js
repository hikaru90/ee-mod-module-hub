/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Drive_Nav_SharedInputs */

const en_drive_nav_shared = /** @type {(inputs: Drive_Nav_SharedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Shared with me`)
};

const de_drive_nav_shared = /** @type {(inputs: Drive_Nav_SharedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mit mir geteilt`)
};

/**
* | output |
* | --- |
* | "Shared with me" |
*
* @param {Drive_Nav_SharedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const drive_nav_shared = /** @type {((inputs?: Drive_Nav_SharedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Drive_Nav_SharedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_drive_nav_shared(inputs)
	return en_drive_nav_shared(inputs)
});