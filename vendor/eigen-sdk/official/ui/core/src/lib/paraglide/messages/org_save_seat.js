/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Org_Save_SeatInputs */

const en_org_save_seat = /** @type {(inputs: Org_Save_SeatInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Save seat`)
};

const de_org_save_seat = /** @type {(inputs: Org_Save_SeatInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Platz speichern`)
};

/**
* | output |
* | --- |
* | "Save seat" |
*
* @param {Org_Save_SeatInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const org_save_seat = /** @type {((inputs?: Org_Save_SeatInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Org_Save_SeatInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_org_save_seat(inputs)
	return en_org_save_seat(inputs)
});