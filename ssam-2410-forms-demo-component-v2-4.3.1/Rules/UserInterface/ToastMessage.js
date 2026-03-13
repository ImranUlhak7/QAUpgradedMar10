import LogError from "../../../MirataFormsCoreComponents/Rules/Forms/LogError"

export default function ToastMessage(context, toastMessage) {
  let actionBinding = {}
  let action = "/MirataFormsIntegrationComponents/Actions/UserInterface/ToastMessage.action"
  actionBinding.message = toastMessage
  context.getPageProxy().setActionBinding(actionBinding)
  return context
    .executeAction(action)
    .then((result) => {
      return result
    })
    .catch((error) => {
      const component = "User Interface"
      const errorInfo = `Error presenting toast message "${toastMessage}"`
      LogError(context, error, { component, mdkInfo: { errorInfo } } )
      throw error
    })
}
