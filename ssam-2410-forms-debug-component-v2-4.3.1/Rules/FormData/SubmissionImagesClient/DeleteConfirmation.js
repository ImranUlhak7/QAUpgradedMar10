export default function DeleteConfirmation(clientAPI) {
  let dialogs = clientAPI.nativescript.uiDialogsModule
  return dialogs.confirm("Delete current entity?").then((result) => {
    if (result === true) {
      return clientAPI.executeAction("/MirataFormsDebugComponents/Actions/FormData/SubmissionImagesClient/DeleteEntity.action").then(
        (success) => Promise.resolve(success),
        (failure) => Promise.reject("Delete entity failed " + failure)
      )
    } else {
      return Promise.reject("User Deferred")
    }
  })
}
