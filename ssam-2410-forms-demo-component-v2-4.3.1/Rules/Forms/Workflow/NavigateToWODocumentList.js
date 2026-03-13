import FindKeyInObject from "../../../../MirataFormsCoreComponents/Rules/Common/FindKeyInObject";

/**
  * Navigates to the work order document list
  *
  *
  * @param {IClientAPI} context - The client context object
  * @returns {Promise<object>} The work order or operation binding object
  * @throws {Error} If work order ID is missing from client data or if entity read fails
  */
export default async function NavigateToWODocumentList(context) {
  try {
      let pageProxy = context.getPageProxy();
      const clientData = context.getClientData()
      if (!clientData.MirataFormsData || !clientData.MirataFormsData.FormRuleInputData || Object.keys(clientData.MirataFormsData.FormRuleInputData).length === 0) {
        throw new Error("Mirata rule input data is not available in the Client Data object")
      }
      const ruleInputData = clientData.MirataFormsData.FormRuleInputData;

      const workOrderId = ruleInputData[FindKeyInObject(ruleInputData, ['workorderid', 'workorder-id', 'work-order-id'])]

      if(pageProxy.binding && pageProxy.binding.WOHeader) {
        pageProxy.setActionBinding(pageProxy.binding.WOHeader);
      } else {
        let filter = `$filter=OrderId eq '${workOrderId}'`;
        let results = pageProxy.read('/SAPAssetManager/Services/AssetManager.service', 'MyWorkOrderHeaders', [], filter);
         pageProxy.setActionBinding(results.getItem(0));
      }

      return pageProxy.executeAction('/SAPAssetManager/Actions/Documents/DocumentsBDSListNav.action');

  } catch (error) {
    const component = "UX Forms"
    const errorInfo = `Error obtaining ${operationId ? "operation" : "work order"} data context for UX form`
    await LogError(context, error, { component, mdkInfo: { errorInfo } } )
    throw error
  }
}
