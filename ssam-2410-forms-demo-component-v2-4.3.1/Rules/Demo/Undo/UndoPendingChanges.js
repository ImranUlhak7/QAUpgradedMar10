import setSyncInProgressState from "../../../../SAPAssetManager/Rules/Sync/SetSyncInProgressState"
import UndoAllPendingEntitySetChanges from "./UndoAllPendingEntitySetChanges"

export default function UndoPendingChanges(clientAPI) {
  return clientAPI.executeAction("/MirataFormsDemoComponents/Actions/Demo/Undo/UndoIntializeToastMessage.action").then(() => {
    setSyncInProgressState(clientAPI, true)
    return UndoAllPendingEntitySetChanges(clientAPI)
      .then(() => {
        setSyncInProgressState(clientAPI, false)
        return clientAPI.executeAction("/MirataFormsDemoComponents/Actions/Demo/Undo/UndoSuccessMessage.action")
      })
      .catch(() => {
        setSyncInProgressState(clientAPI, false)
        return clientAPI.executeAction("/MirataFormsDemoComponents/Actions/Demo/Undo/UndoErrorMessage.action")
      })
  })
}
