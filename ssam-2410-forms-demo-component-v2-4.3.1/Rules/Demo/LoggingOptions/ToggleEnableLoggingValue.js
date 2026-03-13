import libCom from '../../../../SAPAssetManager/Rules/Common/Library/CommonLibrary';
/**
* Describe this function...
* @param {IClientAPI} context
*/
export default async function ToggleEnableLoggingValue(context) {
  const logger = context.getLogger();
  await logger.toggle();
  if (logger.isTurnedOn()) {
    // TODO: Allow this to be set on the Demo "Logging Options" page
    logger.setLevel('Info')
  }
  return;
}
