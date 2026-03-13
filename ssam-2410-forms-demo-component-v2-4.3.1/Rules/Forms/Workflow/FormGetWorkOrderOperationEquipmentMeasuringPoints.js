export default async function FormGetWorkOrderOperationEquipmentMeasuringPoints(context) {
  let pageProxy;
  if (typeof context.getPageProxy === "function") {
    pageProxy = context.getPageProxy();
  } else {
    pageProxy = context;
  }

  const measuringPointsObject = {};
  measuringPointsObject["MeasuringPoints"] = []

  const equipmentId = pageProxy.binding.OperationEquipment;
  if (!equipmentId) {
    console.error(`FormGetWorkOrderOperationEquipmentMeasuringPoints(): Equipment is not assigned to Operation ${pageProxy.binding.OperationNo} of Work Order ${pageProxy.binding.OrderId}`);
    return measuringPointsObject;
  }

  const filter = `$filter=EquipId eq '${equipmentId}'&$orderby=Point`;

  let measuringPointsResult; 
  try {
    measuringPointsResult = await context.read('/SAPAssetManager/Services/AssetManager.service', 'MeasuringPoints', [], filter)
  } catch (error) {
    console.error(`FormGetWorkOrderOperationEquipmentMeasuringPoints(): Error retrieving data for Equipment ${pageProxy.binding.OperationEquipment} of Operation ${pageProxy.binding.OperationNo} of Work Order ${pageProxy.binding.OrderId}; Error: ${error ? error.toString() : "no error info available"}`);
    return measuringPointsObject;
  }
  if (!measuringPointsResult || measuringPointsResult.length === 0) {
    console.error(`FormGetWorkOrderOperationEquipmentMeasuringPoints(): Error retrieving Measuring Point data for Equipment ${pageProxy.binding.OperationEquipment} of Operation ${pageProxy.binding.OperationNo} of Work Order ${pageProxy.binding.OrderId}`);
    return measuringPointsObject;
  }

  for (let i = 0; i < measuringPointsResult.length; i++) {
    const measuringPointSapData = measuringPointsResult.getItem(i);
    const measuringPointMirataData = {};
    measuringPointMirataData["EQPNT"] = measuringPointSapData.Point;
    measuringPointMirataData["FHKTX"] = measuringPointSapData.PointDesc;
    measuringPointMirataData["MRMIN"] = measuringPointSapData.LowerRange;
    measuringPointMirataData["MRMAX"] = measuringPointSapData.UpperRange;
    measuringPointMirataData["MPTYP"] = measuringPointSapData.PointType;
    measuringPointsObject.MeasuringPoints[i] = measuringPointMirataData;
  }

  // const filter = `$filter=EquipId eq '${equipmentId}'&$expand=MeasuringPoints&$orderby=MeasuringPoints/Point`;

  // let equipmentResult; 
  // try {
  //   equipmentResult = await context.read('/SAPAssetManager/Services/AssetManager.service', 'MyEquipments', [], filter)
  // } catch (error) {
  //   console.error(`FormGetWorkOrderOperationEquipmentMeasuringPoints(): Error retrieving data for Equipment ${pageProxy.binding.OperationEquipment} of Operation ${pageProxy.binding.OperationNo} of Work Order ${pageProxy.binding.OrderId}; Error: ${error ? error.toString() : "no error info available"}`);
  //   return measuringPointsObject;
  // }
  // if (!equipmentResult || equipmentResult.length === 0) {
  //   console.error(`FormGetWorkOrderOperationEquipmentMeasuringPoints(): Error retrieving Measuring Point data for Equipment ${pageProxy.binding.OperationEquipment} of Operation ${pageProxy.binding.OperationNo} of Work Order ${pageProxy.binding.OrderId}`);
  //   return measuringPointsObject;
  // }

  // const equipment = equipmentResult.getItem(0);
  // const measuringPoints = equipment.MeasuringPoints;
  // for (let i = 0; i < measuringPoints.length; i++) {
  //   const measuringPoint = {};
  //   measuringPoint["EQPNT"] = measuringPoints[i].Point;
  //   measuringPoint["FHKTX"] = measuringPoints[i].PointDesc;
  //   measuringPoint["MRMIN"] = measuringPoints[i].LowerRange;
  //   measuringPoint["MRMAX"] = measuringPoints[i].UpperRange;
  //   measuringPoint["MPTYP"] = measuringPoints[i].PointType;
  //   measuringPointsObject.MeasuringPoints[i] = measuringPoint;
  // }

  return measuringPointsObject;
}


