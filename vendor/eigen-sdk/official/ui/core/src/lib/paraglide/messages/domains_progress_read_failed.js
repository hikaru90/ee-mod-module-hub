/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ status: NonNullable<unknown> }} Domains_Progress_Read_FailedInputs */

const en_domains_progress_read_failed = /** @type {(inputs: Domains_Progress_Read_FailedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Reading the domain’s state failed (HTTP ${i?.status}).`)
};

const de_domains_progress_read_failed = /** @type {(inputs: Domains_Progress_Read_FailedInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Der Status der Domain ließ sich nicht lesen (HTTP ${i?.status}).`)
};

/**
* | output |
* | --- |
* | "Reading the domain’s state failed (HTTP {status})." |
*
* @param {Domains_Progress_Read_FailedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const domains_progress_read_failed = /** @type {((inputs: Domains_Progress_Read_FailedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Domains_Progress_Read_FailedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_domains_progress_read_failed(inputs)
	return en_domains_progress_read_failed(inputs)
});