/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ui_Copy_Agent_Hint_CopiedInputs */

const en_ui_copy_agent_hint_copied = /** @type {(inputs: Ui_Copy_Agent_Hint_CopiedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Copied. Now paste it into the assistant (or your coding agent) and send it.`)
};

const de_ui_copy_agent_hint_copied = /** @type {(inputs: Ui_Copy_Agent_Hint_CopiedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Kopiert. Füg es jetzt in den Assistenten (oder deinen Coding-Agent) ein und schick es ab.`)
};

/**
* | output |
* | --- |
* | "Copied. Now paste it into the assistant (or your coding agent) and send it." |
*
* @param {Ui_Copy_Agent_Hint_CopiedInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const ui_copy_agent_hint_copied = /** @type {((inputs?: Ui_Copy_Agent_Hint_CopiedInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ui_Copy_Agent_Hint_CopiedInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_ui_copy_agent_hint_copied(inputs)
	return en_ui_copy_agent_hint_copied(inputs)
});