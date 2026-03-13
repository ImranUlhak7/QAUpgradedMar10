import isSyncInProgress from '../../../../SAPAssetManager/Rules/Sync/IsSyncInProgress';
import errorLibrary from '../../../../SAPAssetManager/Rules/Common/Library/ErrorLibrary';
import LogError from '../../../../MirataFormsCoreComponents/Rules/Forms/LogError';

export default async function ApplicationOnSyncForms(clientAPI) {
    if (!isSyncInProgress(clientAPI)) {
        errorLibrary.clearError(clientAPI)
        try {
            return clientAPI.executeAction('/MirataFormsCoreComponents/Actions/Sync/SyncInitializeProgressBannerMessage-Forms.action')
        } catch (error) {
            const component = "Mirata synchronization"
            await LogError(clientAPI, error, { component })
            throw error
        }
    } else {
        return clientAPI.executeAction('/SAPAssetManager/Actions/SyncInProgress.action');
    }
}
