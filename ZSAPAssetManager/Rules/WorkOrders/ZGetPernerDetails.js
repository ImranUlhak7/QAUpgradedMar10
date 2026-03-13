/**
 * Get Perner Details.
 */
import FindKeyInObject from "../../../MirataFormsCoreComponents/Rules/Common/FindKeyInObject";

export default async function ZGetPernerDetails(context) {

  let PernerRecord = {};
  let dummyPernerRecord = {
                "FirstName": "",
                "ControllingArea": "",
                "UserID": "",
                "PersonnelArea": "",
                "EmployeeName": "",
                "LastName": "",
                "PersonnelNumber": "",
                "PartnerNumber": "",
                "ZWorkCenter": ""
                };

  try {

    const clientData = context.getClientData()
      if (!clientData.MirataFormsData || !clientData.MirataFormsData.FormRuleInputData || Object.keys(clientData.MirataFormsData.FormRuleInputData).length === 0) {
        throw new Error("Mirata rule input data is not available in the Client Data object")
      }

    const ruleInputData = clientData.MirataFormsData.FormRuleInputData
    let PersonnelNumber = ruleInputData[FindKeyInObject(ruleInputData, ['PersonnelNumber'])]
    let queryOptions = "$filter=PersonnelNumber eq '" + PersonnelNumber + "'";

    const pernerList = await context.read('/SAPAssetManager/Services/AssetManager.service','Employees',[],queryOptions);
    if (pernerList && pernerList.length > 0) {
      PernerRecord = pernerList.getItem(0);
      context.binding.PernerRecord = [PernerRecord]
      return PernerRecord;
    } else {
        context.binding.PernerRecord = [dummyPernerRecord];
        return dummyPernerRecord;
    }
  } catch (error) {
    context.binding.PernerRecord = [dummyPernerRecord];
    return dummyPernerRecord;
  }
}