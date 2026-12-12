/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ui_Copy_Agent_ButtonInputs */

const en_ui_copy_agent_button = /** @type {(inputs: Ui_Copy_Agent_ButtonInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Copy agent instructions`)
};

const de_ui_copy_agent_button = /** @type {(inputs: Ui_Copy_Agent_ButtonInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Anleitung für Agent kopieren`)
};

/**
* | output |
* | --- |
* | "Copy agent instructions" |
*
* @param {Ui_Copy_Agent_ButtonInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const ui_copy_agent_button = /** @type {((inputs?: Ui_Copy_Agent_ButtonInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ui_Copy_Agent_ButtonInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_ui_copy_agent_button(inputs)
	return en_ui_copy_agent_button(inputs)
});