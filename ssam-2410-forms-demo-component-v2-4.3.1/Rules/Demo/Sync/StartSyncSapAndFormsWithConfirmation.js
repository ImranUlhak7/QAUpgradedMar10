import isSyncInProgress from '../../../../SAPAssetManager/Rules/Sync/IsSyncInProgress';
import SyncSapAndForms from '../../../../MirataFormsCoreComponents/Rules/ApplicationEvents/ApplicationOnSync'

export default function StartSyncSapAndFormsWithConfirmation(clientAPI) {
    if (!isSyncInProgress(clientAPI)) {
        return clientAPI.nativescript.uiDialogsModule.confirm({
            title: "Are you sure?",
            message: "This will send all pending SAP modifications and Form submissions to the server!",
            okButtonText: "Continue",
            cancelButtonText: "Cancel",
            cancelable: false,
        }).then((okButtonSelected) => {
            if (okButtonSelected) {
                return SyncSapAndForms(clientAPI);
            }
            return Promise.reject();
        });
    } else {
        return clientAPI.executeAction('/SAPAssetManager/Actions/SyncInProgress.action');
    }
}
