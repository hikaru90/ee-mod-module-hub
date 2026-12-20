/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ status: NonNullable<unknown> }} Presence_Status_Update_Failed_HttpInputs */

const en_presence_status_update_failed_http = /** @type {(inputs: Presence_Status_Update_Failed_HttpInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Status could not be updated (HTTP ${i?.status}).`)
};

const de_presence_status_update_failed_http = /** @type {(inputs: Presence_Status_Update_Failed_HttpInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Der Status konnte nicht aktualisiert werden (HTTP ${i?.status}).`)
};

/**
* | output |
* | --- |
* | "Status could not be updated (HTTP {status})." |
*
* @param {Presence_Status_Update_Failed_HttpInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const presence_status_update_failed_http = /** @type {((inputs: Presence_Status_Update_Failed_HttpInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Presence_Status_Update_Failed_HttpInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_presence_status_update_failed_http(inputs)
	return en_presence_status_update_failed_http(inputs)
});