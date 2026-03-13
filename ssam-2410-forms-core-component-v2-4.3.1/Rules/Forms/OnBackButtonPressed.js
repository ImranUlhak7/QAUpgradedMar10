/**
 * Handles back button press events when a Mirata Form is displayed by attempting
 * to save form data before allowing navigation. If the form save fails, prompts the user
 * to confirm if they want to lose unsaved changes by continuing to the previous screen.
 *
 * @param {ClientAPI} context - The MDK rule context object
 * @returns {Promise<boolean>} Promise that resolves to true if navigation should continue, false otherwise
 *
 * @description
 * This rule is triggered when a back button is pressed on a page containing
 * a Mirata form extension control. It performs the following actions:
 *
 * 1. Checks if the form initialization has completed. If not, blocks navigation and displays a wait message.
 * 2. Attempts to save the current form data using the "save-form" command.
 *    A new form submission record will be created only if the form data has been modified since the last save.
 * 3. If save succeeds (result.result === 1), allows navigation to continue (returns true).
 * 4. If save is in progress (result.result === 2), blocks navigation and returns false.
 * 5. If save fails (result.result === 0), shows a confirmation dialog asking if the user wants to
 *    lose unsaved changes and returns the user's choice (true = continue, false = cancel).
 * 6. If no form extension control is present, allows normal navigation (returns true).
 */
export default async function OnBackButtonPressed(context) {
  try {
    const control = context.getControl("FormExtensionControl")
    if (!control) {
      // The page does not contain the Mirata MDK extension control, so allow the
      // back button press event to continue.
      return true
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
      return false
    }
    // Send the "save form" command to the Mirata MDK extension control.
    // A new form submission record will be created only if the form data
    // has been modified since the last time it was saved.
    const result = await control._control._executeCommand({ command: "save-form-on-close-page" })
    // result.result:
    //   0 (execution error)
    //   1 (execution success)
    //   2 (previous save operation in progress)
    // result.data.savePerformed (boolean) denotes if a new submission was created
    if (result.result === 1) {
      // The save form operation succeeded, so allow the page navigation
      // to occur by returning boolean true
      return true
    } else if (result.result === 2) {
      // The previous save form operation is still in progress, so block the
      // back button press event.
      context.getLogger().log("Save Mirata Form operation in progress - blocking back button press event", "Warn", true)
      return false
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
    return result.data
  }
}
