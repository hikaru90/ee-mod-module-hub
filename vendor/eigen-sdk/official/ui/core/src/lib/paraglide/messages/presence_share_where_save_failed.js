/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ reason: NonNullable<unknown> }} Presence_Share_Where_Save_FailedInputs */

const en_presence_share_where_save_failed = /** @type {(inputs: Presence_Share_Where_Save_FailedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Sharing where you are could not be saved: ${i?.reason}`)
};

const de_presence_share_where_save_failed = /** @type {(inputs: Presence_Share_Where_Save_FailedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Ob du teilst, wo du bist, konnte nicht gespeichert werden: ${i?.reason}`)
};

/**
* | output |
* | --- |
* | "Sharing where you are could not be saved: {reason}" |
*
* @param {Presence_Share_Where_Save_FailedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const presence_share_where_save_failed = /** @type {((inputs: Presence_Share_Where_Save_FailedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Presence_Share_Where_Save_FailedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_presence_share_where_save_failed(inputs)
	return en_presence_share_where_save_failed(inputs)
});