/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ui_Copy_Agent_Textarea_LabelInputs */

const en_ui_copy_agent_textarea_label = /** @type {(inputs: Ui_Copy_Agent_Textarea_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Agent instructions`)
};

const de_ui_copy_agent_textarea_label = /** @type {(inputs: Ui_Copy_Agent_Textarea_LabelInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Anleitung für Agent`)
};

/**
* | output |
* | --- |
* | "Agent instructions" |
*
* @param {Ui_Copy_Agent_Textarea_LabelInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const ui_copy_agent_textarea_label = /** @type {((inputs?: Ui_Copy_Agent_Textarea_LabelInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ui_Copy_Agent_Textarea_LabelInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_ui_copy_agent_textarea_label(inputs)
	return en_ui_copy_agent_textarea_label(inputs)
});