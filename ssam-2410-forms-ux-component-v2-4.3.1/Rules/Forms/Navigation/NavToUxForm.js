import GetDataTableRowValue from "../../../../MirataFormsCoreComponents/Rules/Forms/DataTables/GetDataTableRowValue"
import LogError from "../../../../MirataFormsCoreComponents/Rules/Forms/LogError"

/**
 * Allows a Mirata UX form to be displayed by providing a target SSAM business
 * object and the associated key value from the SSAM UX Configuration data
 * table. The Mirata MDK Extension Control performs the UX form evaluation
 * logic, so an MDK page that contains the Mirata MDK Extension Control
 * is first briefly displayed to determine the UX form to be displayed.
 * A subsequent MDK page then displays the UX form that is the result of the
 * UX form evaluation.
 *
 * @param {IClientAPI} context - The MDK page context object
 * @param {string} busObjType - The type of SSAM business object, which must be
 *   a case-sensitive match for a key in the "SSAM UX Configuration" data table.
 * @param {Object} parameters - An object that contains the input parameter
 *   names and values as defined by the UX "Evaluation" Integration Action
 *   as defined in the SSAM UX Configuration data table row that matches the
 *   specified business object type.
 * @returns {Promise<Object>} Promise that resolves to the navigation action result
 * @throws {Error} If navigation fails
 */
export default async function NavToUxForm(context, busObjType, parameters) {
  try {
    const pageProxy = context.getPageProxy?.() || context;

    // Get the Evaluation Integration Action ID from the SSAM UX Configuration
    // data table row with the specified business object type.
    const evaluationId = await GetDataTableRowValue(context, "SSAM UX Configuration", busObjType, "Evaluation");

    // Add the parameters required by the Forms Extension UX Page to the binding
    // object. Use the inherited binding object, or create a new one if none
    // exists.
    const bindingObject = pageProxy.binding || {};
    bindingObject.UxEvaluationId = evaluationId;
    bindingObject.UxEvaluationData = parameters;
    bindingObject.ContextData = `Evaluate UX form: Key: '${busObjType}'; Evaluation ID: '${evaluationId}'; Parameters: ${JSON.stringify(parameters)}`;
    pageProxy.setActionBinding(bindingObject);
    // Navigate to the page that contains the Mirata MDK Extension Control that
    // will perform the UX form evaluation.
    return pageProxy.executeAction("/MirataFormsUxComponents/Actions/Forms/Navigation/NavToFormsExtensionUx.action");
  } catch (error) {
    const component = "UX Form Direct Navigation";
    const errorInfo = `Evaluate UX form: Key: '${busObjType}'; Parameters: ${JSON.stringify(parameters)}`;
    await LogError(context, error, { component, mdkInfo: { errorInfo } } );
    throw error;
  }
}
