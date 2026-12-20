/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ reason: NonNullable<unknown> }} Presence_Status_Save_FailedInputs */

const en_presence_status_save_failed = /** @type {(inputs: Presence_Status_Save_FailedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Status could not be saved: ${i?.reason}`)
};

const de_presence_status_save_failed = /** @type {(inputs: Presence_Status_Save_FailedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Der Status konnte nicht gespeichert werden: ${i?.reason}`)
};

/**
* | output |
* | --- |
* | "Status could not be saved: {reason}" |
*
* @param {Presence_Status_Save_FailedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const presence_status_save_failed = /** @type {((inputs: Presence_Status_Save_FailedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Presence_Status_Save_FailedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_presence_status_save_failed(inputs)
	return en_presence_status_save_failed(inputs)
});