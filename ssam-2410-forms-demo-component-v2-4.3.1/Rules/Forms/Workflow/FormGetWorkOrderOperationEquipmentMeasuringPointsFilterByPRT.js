export default async function FormGetWorkOrderOperationEquipmentMeasuringPointsFilterByPRT(context) {
  let pageProxy;
  if (typeof context.getPageProxy === "function") {
    pageProxy = context.getPageProxy();
  } else {
    pageProxy = context;
  }

  const measuringPointsObject = {};
  measuringPointsObject["MeasuringPoints"] = []

  // First get the Measuring Points associated with the Equipment associated 
  // with the Work Order Operation in context
  const equipmentId = pageProxy.binding.OperationEquipment;
  if (!equipmentId) {
    console.error(`FormGetWorkOrderOperationEquipmentMeasuringPointsFilterByPRT(): Equipment is not assigned to Operation ${pageProxy.binding.OperationNo} of Work Order ${pageProxy.binding.OrderId}`);
    return measuringPointsObject;
  }

  let filter = `$filter=EquipId eq '${equipmentId}'&$expand=MeasuringPoints&$orderby=MeasuringPoints/Point`;

  let equipmentResult; 
  try {
    equipmentResult = await context.read('/SAPAssetManager/Services/AssetManager.service', 'MyEquipments', [], filter);
  } catch (error) {
    console.error(`FormGetWorkOrderOperationEquipmentMeasuringPointsFilterByPRT(): Error retrieving data for Equipment ${pageProxy.binding.OperationEquipment} of Operation ${pageProxy.binding.OperationNo} of Work Order ${pageProxy.binding.OrderId}; Error: ${error ? error.toString() : "no error info available"}`);
    return measuringPointsObject;
  }
  if (!equipmentResult || equipmentResult.length === 0) {
    console.error(`FormGetWorkOrderOperationEquipmentMeasuringPointsFilterByPRT(): Error retrieving Measuring Point data for Equipment ${pageProxy.binding.OperationEquipment} of Operation ${pageProxy.binding.OperationNo} of Work Order ${pageProxy.binding.OrderId}`);
    return measuringPointsObject;
  }

  const equipment = equipmentResult.getItem(0);
  const measuringPointsAll = equipment.MeasuringPoints;

  // Now get the PRTs with Category 'P' associated with Operation. The 'Point'
  // property of each PRT of this category represets a Measuring Point unique
  // ID value.
  filter = `$filter=OrderId eq '${pageProxy.binding.OrderId}' and OperationNo eq '${pageProxy.binding.OperationNo}' and PRTCategory eq 'P'`;

  let prtResult; 
  try {
    prtResult = await context.read('/SAPAssetManager/Services/AssetManager.service', 'MyWorkOrderTools', ['Point'], filter);
  } catch (error) {
    console.error(`FormGetWorkOrderOperationEquipmentMeasuringPointsFilterByPRT(): Error retrieving data for Equipment ${pageProxy.binding.OperationEquipment} of Operation ${pageProxy.binding.OperationNo} of Work Order ${pageProxy.binding.OrderId}; Error: ${error ? error.toString() : "no error info available"}`);
    return measuringPointsObject;
  }

  const pointsFromPrts = [];
  for (let i = 0; i < prtResult.length; i++) {
    pointsFromPrts[pointsFromPrts.length] = prtResult.getItem(i).Point;
  }

  // Filter the list of Measuring Points associated with the Work Order
  // Operation's Equipment record using the PRT 'Point' values.
  const measuringPointsFiltered = measuringPointsAll.filter(measuringPoint => pointsFromPrts.includes(measuringPoint.Point));


  for (let i = 0; i < measuringPointsFiltered.length; i++) {
    const measuringPoint = {};
    measuringPoint["EQPNT"] = measuringPointsFiltered[i].Point;
    measuringPoint["FHKTX"] = measuringPointsFiltered[i].PointDesc;
    measuringPoint["MRMIN"] = measuringPointsFiltered[i].LowerRange;
    measuringPoint["MRMAX"] = measuringPointsFiltered[i].UpperRange;
    measuringPoint["MPTYP"] = measuringPointsFiltered[i].PointType;
    measuringPointsObject.MeasuringPoints[i] = measuringPoint;
  }

  return measuringPointsObject;
}
