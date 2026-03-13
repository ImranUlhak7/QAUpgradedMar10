import LogError from "../../../../MirataFormsCoreComponents/Rules/Forms/LogError"
import NavToForm from "./FormsExtensionPageNavFromWorkOrderOperationDetailsPage"

/**
 * Handles the press event for the Mirata Forms toolbar icon on the Work Order
 * Operation Details page.
 *
 * @param {IClientAPI} context - The MDK page context
 * @returns {Promise<void>} Promise that resolves after navigation is complete
 * @throws {Error} If navigation fails, the error is logged and re-thrown
 */
export default async function FormsToolbarIconPressEventHandler(context) {
  try {
    return NavToForm(context);
  } catch (error) {
    const component = "Navigation";
    const errorInfo = "Error navigating to page containing the Mirata MDK extension control";
    await LogError(context, error, { component, mdkInfo: { errorInfo } } );
    throw error;
  }
}
