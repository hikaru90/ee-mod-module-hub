/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ email: NonNullable<unknown> }} Event_People_InviteInputs */

const en_event_people_invite = /** @type {(inputs: Event_People_InviteInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Invite ${i?.email}`)
};

const de_event_people_invite = /** @type {(inputs: Event_People_InviteInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.email} einladen`)
};

/**
* | output |
* | --- |
* | "Invite {email}" |
*
* @param {Event_People_InviteInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const event_people_invite = /** @type {((inputs: Event_People_InviteInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Event_People_InviteInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_event_people_invite(inputs)
	return en_event_people_invite(inputs)
});