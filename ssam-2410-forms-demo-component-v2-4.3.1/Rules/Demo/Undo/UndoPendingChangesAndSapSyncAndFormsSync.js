import setSyncInProgressState from "../../../../SAPAssetManager/Rules/Sync/SetSyncInProgressState"
import UndoAllPendingEntitySetChanges from "./UndoAllPendingEntitySetChanges"
import SyncSapAndForms from "../../../../MirataFormsCoreComponents/Rules/ApplicationEvents/ApplicationOnSync"

export default function UndoPendingChangesAndSapSyncAndFormsSync(clientAPI) {
  return clientAPI.executeAction("/MirataFormsDemoComponents/Actions/Demo/Undo/UndoIntializeToastMessage.action").then(() => {
    return UndoAllPendingEntitySetChanges(clientAPI)
      .then(() => {
        return clientAPI.executeAction("/MirataFormsDemoComponents/Actions/Demo/Undo/UndoSuccessMessage.action").then(() => {
          return SyncSapAndForms(clientAPI)
        })
      })
      .catch(() => {
        setSyncInProgressState(clientAPI, false)
        return clientAPI.executeAction("/MirataFormsDemoComponents/Actions/Demo/Undo/UndoErrorMessage.action")
      })
  })
}
