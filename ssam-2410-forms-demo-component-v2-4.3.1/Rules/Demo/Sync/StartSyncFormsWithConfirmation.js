import isSyncInProgress from '../../../../SAPAssetManager/Rules/Sync/IsSyncInProgress';
import SyncForms from './ApplicationOnSync-Forms'

export default function StartSyncFormsWithConfirmation(clientAPI) {
    if (!isSyncInProgress(clientAPI)) {
        return clientAPI.nativescript.uiDialogsModule.confirm({
            title: "Are you sure?",
            message: "This will send all pending Form submissions to the server!",
            okButtonText: "Continue",
            cancelButtonText: "Cancel",
            cancelable: false,
        }).then((okButtonSelected) => {
            if (okButtonSelected) {
                return SyncForms(clientAPI);
            }
            return Promise.reject();
        });
    } else {
        return clientAPI.executeAction('/SAPAssetManager/Actions/SyncInProgress.action');
    }
}
