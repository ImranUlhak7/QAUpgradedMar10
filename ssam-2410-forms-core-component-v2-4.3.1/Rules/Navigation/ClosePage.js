/**
 * Close the current MDK page.
 * @param {IClientAPI} context - The MDK client context object.
 */
export default async function ClosePage(context) {
  // The following code is a workaround to suppress the close page action if
  // the page is already closed. At the time or writing, this rule was called
  // via the "FormsExtensionUx.page" definition, and specifically, via the
  // "OnReturning" MDK page property. The purpose of this is to close the page
  // with the Mirata MDK Extension Control that was used to determine the UX
  // form to display for a given SSAM business that was passed to it via input
  // parameters. Since this Mirata MDK Extension Control subsequently never
  // displays a Mirata form, it needs to be closed when the overlaying MDK page
  // displaying the evaluated UX form is closed. However, once the "OnReturning"
  // MDK page property was called to close the page, it quickly became apparent
  // that the "OnReturning" handler was being called twice. Thus, the need for
  // this workaround.
  const pageProxy = context.getPageProxy?.() || context;
  // Get the client data object for this MDK page.
  const clientData = pageProxy.getClientData();
  // Initialize the Mirata Forms key if it doesn't exist.
  if (!clientData.hasOwnProperty("MirataFormsData")) {
    clientData.MirataFormsData = {};
  }
  if (clientData.MirataFormsData.uxPageClosed) {
    // The page has already been closed, so suppress the close page action.
    return;
  }
  // Set the Mirata Forms key to indicate that the page has been closed.
  clientData.MirataFormsData.uxPageClosed = true;
  // Close the page.
  await context.executeAction('/SAPAssetManager/Actions/Page/ClosePage.action');
}
