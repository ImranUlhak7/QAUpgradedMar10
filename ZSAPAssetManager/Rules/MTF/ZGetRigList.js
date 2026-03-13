/**
 * Get Rig List.
 */
export default async function ZGetRigList(context) {

  try {
    let filter = "$filter=EquipType eq 'RIG' or EquipType eq 'YARD'";
    const RigList = await context.read('/SAPAssetManager/Services/AssetManager.service','MyEquipments',[],filter);
    if (RigList) {
      return RigList;
    }
  } catch (error) {
    return [];
  }
}