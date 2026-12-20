/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Records_Kind_MeetingInputs */

const en_records_kind_meeting = /** @type {(inputs: Records_Kind_MeetingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Meeting`)
};

const de_records_kind_meeting = /** @type {(inputs: Records_Kind_MeetingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Termin`)
};

/**
* | output |
* | --- |
* | "Meeting" |
*
* @param {Records_Kind_MeetingInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const records_kind_meeting = /** @type {((inputs?: Records_Kind_MeetingInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Records_Kind_MeetingInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_records_kind_meeting(inputs)
	return en_records_kind_meeting(inputs)
});