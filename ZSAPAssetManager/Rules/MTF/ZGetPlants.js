/**
 * Get Plant List.
 */
export default async function ZGetPlants(context) {

  try {
    const PlantRigList = await context.read('/SAPAssetManager/Services/AssetManager.service','ZMTFRigPlants',[],'');
    if (PlantRigList) {
      //remove duplicates from the PlantRigList based on Plant field
      let plantSet = new Set();
      let PlantList = [];
      for (let i = 0; i < PlantRigList.length; i++) {
        let plant = PlantRigList.getItem(i).Plant;
        if (!plantSet.has(plant)) {
          plantSet.add(plant);
          PlantList.push(PlantRigList.getItem(i));
        }
      }
      return PlantList;
    }
  } catch (error) {
    return [];
  }
}