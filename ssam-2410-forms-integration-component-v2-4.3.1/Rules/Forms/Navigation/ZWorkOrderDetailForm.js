import LogError from "../../../../MirataFormsCoreComponents/Rules/Forms/LogError"

/**
 * Handles the press event for the Mirata Forms toolbar icon on the Work Order
 * Operation Details page. If the work order operation in context is form list-
 * enabled and a corresponding form submission does not already exist, navigation
 * to the Forms List View page is performed. Otherwise, navigation to the Forms
 * Extension page is performed.
 *
 * @param {IClientAPI} context - The MDK page context
 * @returns {Promise<void>} Promise that resolves after navigation is complete
 * @throws {Error} If navigation fails, the error is logged and re-thrown
 */
export default async function ZWorkOrderDetailForm(context) {
  try {
    
    let pageProxy;
    if (typeof context.getPageProxy === "function") {
      pageProxy = context.getPageProxy();
    } else {
      pageProxy = context;
    }
    
    const bindingObject = context.getPageProxy().getActionBinding() || context.binding || context.getActionBinding() || {};

    let formId = "pten-qa.form.preventative-maintenance-work-order-technical";
    if(bindingObject.OrderType === 'PM01'){
      formId = "pten-qa.form.corrective-work-order";
    } else if(bindingObject.OrderType === 'PM02' && bindingObject.MaintenanceActivityType === 'OPR'){
      formId = "pten-qa.form.operational-rounds-landing-page";
    }

    const workOrderId = bindingObject.OrderId;
    const creationDate = bindingObject.CreationDate;

    let submissionQueryOptions = ""

    if (workOrderId) {
      if (workOrderId.startsWith("LOCAL", 0)) {
        submissionQueryOptions =
        "$filter=" +
        `definitionId eq '${formId}' and ` +
        `(substringof('{"work-order-id":"${workOrderId}","CreationDate":"${creationDate}"}',headerInfo))`
        "&$orderby=version desc&$top=1"
        
      } else {
      submissionQueryOptions =
        "$filter=" +
        `definitionId eq '${formId}' and ` +
        `(substringof('"workorderid":"${workOrderId}"',tolower(headerInfo)) or ` +
        `substringof('"workorder-id":"${workOrderId}"',tolower(headerInfo)) or ` +
        `substringof('"work-order-id":"${workOrderId}"',tolower(headerInfo)) or ` +
        `substringof('"workorder_id":"${workOrderId}"',tolower(headerInfo)) or ` +
        `substringof('"work_order_id":"${workOrderId}"',tolower(headerInfo)))` +
        "&$orderby=version desc&$top=1"
      }
    }

    bindingObject.ContextData = `Workorder#: ${workOrderId}`
    bindingObject.FormSubmissionQueryOptions = submissionQueryOptions

    bindingObject["work-order-id"] = bindingObject.OrderId;
    bindingObject.FormId = formId;
    bindingObject.ContextData = {};
    
    pageProxy.setActionBinding(bindingObject);
    return pageProxy.executeAction("/MirataFormsIntegrationComponents/Actions/Forms/Navigation/FormsExtensionPageNav.action");

  } catch (error) {
    const component = "Navigation";
    const errorInfo = "Error navigating to page containing the Mirata MDK extension control";
    await LogError(context, error, { component, mdkInfo: { errorInfo } } );
    throw error;
  }
}
