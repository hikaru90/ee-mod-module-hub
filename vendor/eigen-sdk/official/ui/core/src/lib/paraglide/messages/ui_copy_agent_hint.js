/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Ui_Copy_Agent_HintInputs */

const en_ui_copy_agent_hint = /** @type {(inputs: Ui_Copy_Agent_HintInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Copies a report of this error. Paste it into the assistant (or your coding agent) and send it to get it fixed.`)
};

const de_ui_copy_agent_hint = /** @type {(inputs: Ui_Copy_Agent_HintInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Kopiert einen Bericht zu diesem Fehler. Füg ihn in den Assistenten (oder deinen Coding-Agent) ein und schick ihn ab, damit er behoben wird.`)
};

/**
* | output |
* | --- |
* | "Copies a report of this error. Paste it into the assistant (or your coding agent) and send it to get it fixed." |
*
* @param {Ui_Copy_Agent_HintInputs} inputs
* @param {{ locale?: "en" | "de" }} options
* @returns {LocalizedString}
*/
export const ui_copy_agent_hint = /** @type {((inputs?: Ui_Copy_Agent_HintInputs, options?: { locale?: "en" | "de" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Ui_Copy_Agent_HintInputs, { locale?: "en" | "de" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return de_ui_copy_agent_hint(inputs)
	return en_ui_copy_agent_hint(inputs)
});