/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Drive_Nav_TrashInputs */

const en_drive_nav_trash = /** @type {(inputs: Drive_Nav_TrashInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Trash`)
};

const de_drive_nav_trash = /** @type {(inputs: Drive_Nav_TrashInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Papierkorb`)
};

/**
* | output |
* | --- |
* | "Trash" |
*
* @param {Drive_Nav_TrashInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const drive_nav_trash = /** @type {((inputs?: Drive_Nav_TrashInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Drive_Nav_TrashInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_drive_nav_trash(inputs)
	return en_drive_nav_trash(inputs)
});