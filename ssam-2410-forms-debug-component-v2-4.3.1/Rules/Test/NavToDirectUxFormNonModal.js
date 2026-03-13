/**
 * Closes the current modal page and navigates to DirectUxForm as a non-modal page
 */
export default async function NavToDirectUxFormNonModal(clientAPI) {
    let result = null;
    // First, close the current modal "Profile Settings" page, because with MDK,
    // modal begats modal (and we want full screen displays from this point forward).
    try {
        result = await clientAPI.executeAction("/MirataFormsDebugComponents/Actions/FormData/CloseModalPage_Cancel.action");
    } catch (error) {
        console.error("Error closing page:", error);
        return clientAPI.executeAction({
            "Message": `Error: ${error.message || error}`,
            "Duration": 5,
            "Animated": true,
            "IsIconHidden": false,
            "_Type": "Action.Type.ToastMessage"
        });
    }
    try {
        result = await clientAPI.executeAction("/MirataFormsDebugComponents/Actions/Test/NavToDirectUxForm.action");
    } catch (error) {
        console.error("Error navigating to DirectUxForm:", error);
        return clientAPI.executeAction({
            "Message": `Error: ${error.message || error}`,
            "Duration": 5,
            "Animated": true,
            "IsIconHidden": false,
            "_Type": "Action.Type.ToastMessage"
        });
    }
    return result;
}
