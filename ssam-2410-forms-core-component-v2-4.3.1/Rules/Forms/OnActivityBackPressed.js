/**
 * Handles the Android back button press event when a Mirata Form is displayed by attempting
 * to save form data before allowing navigation. Blocks navigation during form initialization
 * or when a save operation is in progress. If the form save fails, prompts the user to
 * confirm if they want to lose unsaved changes by continuing to the previous screen.
 *
 * @param {ClientAPI} context - The MDK rule context object
 * @returns {Promise<void>} Promise that resolves when the back button handling is complete
 *
 * @description
 * This rule is triggered when the Android back button is pressed on a page containing
 * a Mirata form extension control. It performs the following actions:
 *
 * 1. If form initialization is not complete, blocks navigation and displays a dialog
 *    instructing the user to wait
 * 2. Attempts to save the current form data using the "save-form" command
 * 3. If save succeeds, allows normal page navigation to continue
 * 4. If a save operation is already in progress, blocks navigation
 * 5. If save fails, shows a confirmation dialog asking if the user wants to
 *    lose unsaved changes
 * 6. If user chooses "No" in the dialog, cancels the back button event
 * 7. If no form extension control is present, allows normal navigation
 */
export default async function OnActivityBackPressed(context) {
  try {
    const control = context.getControl("FormExtensionControl")
    if (!control) {
      // The page does not contain the Mirata MDK extension control, so allow the
      // back button press event to continue by not attempting to cancel it.
      return
    }
    const clientData = control.getClientData()
    // The Mirata MDK extension control sets the FormInitializationCompleted
    // flag to true when the form initialization process has successfully
    // completed. Until the form initialization process has completed, data
    // cannot be obtained from the form to create a new form submission record.
    const formInitCompleted = clientData.MirataFormsData?.FormInitializationCompleted ?? false
    if (!formInitCompleted) {
      // Block navigation during form initialization to prevent race conditions.
      // If the back button event is allowed to proceed while the Mirata MDK
      // Extension Control is still initializing, a race condition can occur:
      // the MDK page may be destroyed before the control is. If the control
      // then attempts to construct the action bar buttons (save, lock, unlock)
      // after the page has been destroyed, an exception is thrown. Therefore,
      // return false to block navigation and display a dialog informing the
      // user to wait.
      context.getLogger().log("Save Mirata Form operation in progress - blocking back button press event", "Warn", true)
      const dialogActionData = {
        Name: "/SAPAssetManager/Actions/Common/GenericErrorDialog.action",
        Properties: {
          Title: "Mirata form is initializing",
          Message: "\nPlease wait a moment before attempting to navigate back to the previous screen.",
          OKCaption: "OK"
        }
      }
      context.executeAction(dialogActionData)
      cancelActivityBackButtonPressEvent(context)
      return
    }
    // Send the "save form" command to the Mirata MDK extension control.
    // A new form submission record will be created only if the form data
    // has been modified since the last time it was saved.
    const result = await control._control._executeCommand({command: "save-form-on-close-page"})
    // result.result:
    //   0 (execution error)
    //   1 (execution success)
    //   2 (previous save operation in progress)
    // result.data.savePerformed (boolean) denotes if a new submission was created
    if (result.result === 1) {
      // The save form operation succeeded, so allow the page navigation
      // to continue.
      return
    } else if (result.result === 2) {
      // The previous save form operation is still in progress, so block the
      // back button press event.
      context.getLogger().log("Save Mirata Form operation in progress - blocking back button press event", "Warn", true)
      cancelActivityBackButtonPressEvent(context)
      return
    } else {
      throw new Error("Failed to save form data")
    }
  } catch (error) {
    // Something went wrong attempting to save the form data. A LogInfo record
    // will contain the details. Let the user decide if the page navigation
    // should continue.
    const dialogActionData = {
      Name: "/SAPAssetManager/Actions/Common/GenericErrorDialog.action",
      Properties: {
        Title: "Unable to save form!",
        Message: "\nReturning to the previous screen will result in the loss of form modifications made since the last save.\n\nContinue?",
        OKCaption: "Yes",
        CancelCaption: "No"
      }
    }
    const result = await context.executeAction(dialogActionData)
    // Note: result.data (boolean) denotes which dialog button was pressed;
    // true = OK/Yes; false = Cancel/No
    if (result.data === false) {
      // Cancel the activity back button press event
      cancelActivityBackButtonPressEvent(context)
    }
    return
  }
}

/**
 * Cancels the Android back button press event by setting the cancel flag in the app event data.
 * This prevents the default back button behavior and blocks navigation to the previous screen.
 *
 * @param {ClientAPI} context - The MDK rule context object
 * @returns {void}
 *
 * @description
 * This function is used to programmatically cancel the Android back button press event.
 * It sets the cancel property to true in the Android application's Event Data object, which
 * signals Android to block the back button event and prevent navigation to the previous screen.
 */
function cancelActivityBackButtonPressEvent(context) {
  const appEventData = context.getAppEventData()
  if (appEventData && appEventData.hasOwnProperty("cancel")) {
    appEventData.cancel = true
  }
}
