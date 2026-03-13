import isSyncInProgress from "../../../../SAPAssetManager/Rules/Sync/IsSyncInProgress"

export default function StartUndoAndSapSyncAndFormsSync(clientAPI) {
  if (!isSyncInProgress(clientAPI)) {
    return clientAPI.nativescript.uiDialogsModule
      .confirm({
        title: "Are you sure?",
        message: "All pending SAP modifications and Form submissions will be reverted!",
        okButtonText: "Continue",
        cancelButtonText: "Cancel",
        cancelable: false
      })
      .then((okButtonSelected) => {
        if (okButtonSelected) {
          return clientAPI.executeAction("/MirataFormsDemoComponents/Actions/Demo/Undo/UndoAndSapSyncAndFormsSyncInitializeProgressBannerMessage.action");
        }
        return Promise.reject()
      })
  } else {
    return clientAPI.executeAction("/SAPAssetManager/Actions/SyncInProgress.action");
  }
}
