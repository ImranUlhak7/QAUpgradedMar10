/**
 * Retrieves the Mirata Form ID associated with the business object in context from its notes field.
 *
 * This function uses the FormsLibrary to extract a form ID from the business object's notes
 * by looking for a line that starts with "form:" followed by the form ID. The form ID is
 * used to identify which Mirata form should be associated with the business object.
 *
 * @param {IClientAPI} clientAPI - The client context object
 * @returns {Promise<string|undefined>} The form ID if found in the business object's notes,
 *   otherwise undefined
 */
import FormsLibrary from "../../../../../MirataFormsIntegrationComponents/Rules/Forms/Library/FormsLibrary"

export default async function GetFormIdFromNotes(clientAPI) {
  const formId = await FormsLibrary.getFormIdForBusinessObject(clientAPI, clientAPI.binding)
  return formId
}