import setSyncInProgressState from "../../../../SAPAssetManager/Rules/Sync/SetSyncInProgressState"
import UndoAllPendingEntitySetChanges from "./UndoAllPendingEntitySetChanges"

export default function UndoPendingChangesAndFormsSync(clientAPI) {
  return clientAPI.executeAction("/MirataFormsDemoComponents/Actions/Demo/Undo/UndoIntializeToastMessage.action").then(() => {
    setSyncInProgressState(clientAPI, true)
    return UndoAllPendingEntitySetChanges(clientAPI)
      .then(() => {
        return clientAPI.executeAction("/MirataFormsDemoComponents/Actions/Demo/Undo/UndoSuccessMessage.action").then(() => {
          return clientAPI.executeAction("/MirataFormsCoreComponents/Actions/Sync/SyncInitializeProgressBannerMessage-Forms.action")
        })
      })
      .catch(() => {
        setSyncInProgressState(clientAPI, false)
        return clientAPI.executeAction("/MirataFormsDemoComponents/Actions/Demo/Undo/UndoErrorMessage.action")
      })
  })
}
