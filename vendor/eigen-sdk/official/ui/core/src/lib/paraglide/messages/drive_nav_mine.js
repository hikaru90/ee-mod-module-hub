/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Drive_Nav_MineInputs */

const en_drive_nav_mine = /** @type {(inputs: Drive_Nav_MineInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`My drive`)
};

const de_drive_nav_mine = /** @type {(inputs: Drive_Nav_MineInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Meine Ablage`)
};

/**
* | output |
* | --- |
* | "My drive" |
*
* @param {Drive_Nav_MineInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const drive_nav_mine = /** @type {((inputs?: Drive_Nav_MineInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Drive_Nav_MineInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_drive_nav_mine(inputs)
	return en_drive_nav_mine(inputs)
});