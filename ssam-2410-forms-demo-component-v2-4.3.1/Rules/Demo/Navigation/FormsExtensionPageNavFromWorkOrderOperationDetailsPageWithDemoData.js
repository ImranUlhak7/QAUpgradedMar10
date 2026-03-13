import processDemoDataFromNotes from '../DemoData/ProcessDemoDataFromNotes'
import formsToolbarIconPressEventHandler from '../../../../MirataFormsIntegrationComponents/Rules/Forms/Navigation/FormsToolbarIconPressEventHandler'

/**
 * The purpose of the processDemoDataFromNotes() rule/function called by this
 * function is to support demonstrating the capabilities of Mirata Forms
 * embedded within the SAP Asset Manager MDK mobile application. It provides a
 * means to easily mimic specific business object data present in a customer's
 * SAP ECC or S4/HANA system that would be difficult and time consuming to
 * define within the demonstration SAP ECC or S4/HANA system, only to support
 * a one-time demo presentation.  This easily defined "demo data" can then be
 * mapped to Mirata Form fields using Integration Data Mappings defintion -
 * just as would be done in a production environment. See the rule
 * "ProcessDemoDataFromNotes()" for details on defining the demo data.
 */
export default async function FormsExtensionPageNavFromWorkOrderOperationDetailsPageWithDemoData(context) {
  await processDemoDataFromNotes(context);
  return formsToolbarIconPressEventHandler(context);
}