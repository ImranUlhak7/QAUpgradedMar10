import isSyncInProgress from '../../../../SAPAssetManager/Rules/Sync/IsSyncInProgress';
import SyncSAP from './ApplicationOnSync'

export default function StartSyncSapWithConfirmation(clientAPI) {
    if (!isSyncInProgress(clientAPI)) {
        return clientAPI.nativescript.uiDialogsModule.confirm({
            title: "Are you sure?",
            message: "This will send all pending SAP modifications to the server!",
            okButtonText: "Continue",
            cancelButtonText: "Cancel",
            cancelable: false,
        }).then((okButtonSelected) => {
            if (okButtonSelected) {
                return SyncSAP(clientAPI);
            }
            return Promise.reject();
        });
    } else {
        return clientAPI.executeAction('/SAPAssetManager/Actions/SyncInProgress.action');
    }
}
