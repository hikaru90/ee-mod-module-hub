/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Domains_Progress_List_EmptyInputs */

const en_domains_progress_list_empty = /** @type {(inputs: Domains_Progress_List_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The domain list came back empty-handed.`)
};

const de_domains_progress_list_empty = /** @type {(inputs: Domains_Progress_List_EmptyInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Die Domain-Liste kam leer zurück.`)
};

/**
* | output |
* | --- |
* | "The domain list came back empty-handed." |
*
* @param {Domains_Progress_List_EmptyInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_progress_list_empty = /** @type {((inputs?: Domains_Progress_List_EmptyInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Progress_List_EmptyInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_progress_list_empty(inputs)
	return en_domains_progress_list_empty(inputs)
});