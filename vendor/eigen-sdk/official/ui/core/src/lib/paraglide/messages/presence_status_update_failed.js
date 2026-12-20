/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ reason: NonNullable<unknown> }} Presence_Status_Update_FailedInputs */

const en_presence_status_update_failed = /** @type {(inputs: Presence_Status_Update_FailedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Status could not be updated: ${i?.reason}`)
};

const de_presence_status_update_failed = /** @type {(inputs: Presence_Status_Update_FailedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Der Status konnte nicht aktualisiert werden: ${i?.reason}`)
};

/**
* | output |
* | --- |
* | "Status could not be updated: {reason}" |
*
* @param {Presence_Status_Update_FailedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const presence_status_update_failed = /** @type {((inputs: Presence_Status_Update_FailedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Presence_Status_Update_FailedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_presence_status_update_failed(inputs)
	return en_presence_status_update_failed(inputs)
});