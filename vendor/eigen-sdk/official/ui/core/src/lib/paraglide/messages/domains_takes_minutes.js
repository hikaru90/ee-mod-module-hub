/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Takes_MinutesInputs */

const en_domains_takes_minutes = /** @type {(inputs: Domains_Takes_MinutesInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This takes a few minutes. It finishes on its own; nothing to do in your DNS.`)
};

const de_domains_takes_minutes = /** @type {(inputs: Domains_Takes_MinutesInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Das dauert ein paar Minuten. Es läuft von selbst durch; in deinem DNS musst du nichts tun.`)
};

/**
* | output |
* | --- |
* | "This takes a few minutes. It finishes on its own; nothing to do in your DNS." |
*
* @param {Domains_Takes_MinutesInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_takes_minutes = /** @type {((inputs?: Domains_Takes_MinutesInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Takes_MinutesInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_takes_minutes(inputs)
	return en_domains_takes_minutes(inputs)
});