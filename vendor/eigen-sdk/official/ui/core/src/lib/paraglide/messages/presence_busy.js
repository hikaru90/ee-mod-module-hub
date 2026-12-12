/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Presence_BusyInputs */

const en_presence_busy = /** @type {(inputs: Presence_BusyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Writing a reply`)
};

const de_presence_busy = /** @type {(inputs: Presence_BusyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Schreibt eine Antwort`)
};

/**
* | output |
* | --- |
* | "Writing a reply" |
*
* @param {Presence_BusyInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const presence_busy = /** @type {((inputs?: Presence_BusyInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Presence_BusyInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_presence_busy(inputs)
	return en_presence_busy(inputs)
});