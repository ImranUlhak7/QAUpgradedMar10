import isSyncInProgress from '../../../../SAPAssetManager/Rules/Sync/IsSyncInProgress';
import SyncForms from './ApplicationOnSync-Forms'

export default function StartSyncForms(clientAPI) {
    if (!isSyncInProgress(clientAPI)) {
        return SyncForms(clientAPI);
    } else {
        return clientAPI.executeAction('/SAPAssetManager/Actions/SyncInProgress.action');
    }
}
