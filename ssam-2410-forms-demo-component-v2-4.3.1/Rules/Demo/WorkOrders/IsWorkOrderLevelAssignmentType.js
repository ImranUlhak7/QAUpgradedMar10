
import isOperationLevelAssigmentType from '../../../../SAPAssetManager/Rules/WorkOrders/Operations/IsOperationLevelAssigmentType';
import isSubOperationLevelAssigmentType from '../../../../SAPAssetManager/Rules/WorkOrders/SubOperations/IsSubOperationLevelAssigmentType';

export default async function IsWorkOrderLevelAssigmentType(clientAPI) {
    return !isOperationLevelAssigmentType(clientAPI) && !isSubOperationLevelAssigmentType(clientAPI);
}
