export default async function FormGetWorkOrderTechnicalObjectMeasuringPointsFilterByPRT(context) {
  let pageProxy;
  if (typeof context.getPageProxy === "function") {
    pageProxy = context.getPageProxy();
  } else {
    pageProxy = context;
  }

  const measuringPointsObject = {};
  measuringPointsObject["MeasuringPoints"] = []

  // First be sure that there is at least one Technical Object of type Equipment
  // associated with the Work Order in context
  const orderId = pageProxy.binding.OrderId;

  let filter = `$filter=OrderId eq '${orderId}' and EquipId ne ''`;

  let technicalObjectResult; 
  try {
    technicalObjectResult = await context.read('/SAPAssetManager/Services/AssetManager.service', 'MyWorkOrderObjectLists', [], filter);
  } catch (error) {
    console.error(`FormGetWorkOrderTechnicalObjectMeasuringPointsFilterByPRT(): Error retrieving Technical Object(s) of Work Order ${pageProxy.binding.OrderId}; Error: ${error ? error.toString() : "no error info available"}`);
    return measuringPointsObject;
  }
  if (!technicalObjectResult || technicalObjectResult.length === 0) {
    console.warn(`FormGetWorkOrderTechnicalObjectMeasuringPointsFilterByPRT(): No Technical Objects are associated with Work Order ${pageProxy.binding.OrderId}`);
    return measuringPointsObject;
  }

  // Get the list of all Measuring Points associated each of the Technical
  // Objects of type Equipment that are associated with the Work Order in
  // context
  filter = `$filter=OrderId eq '${orderId}' and EquipId ne ''&$expand=Equipment_Nav/MeasuringPoints`;

  let technicalObjectWithMeasuringPointsResult; 
  try {
    technicalObjectWithMeasuringPointsResult = await context.read('/SAPAssetManager/Services/AssetManager.service', 'MyWorkOrderObjectLists', [], filter);
  } catch (error) {
    console.error(`FormGetWorkOrderTechnicalObjectMeasuringPointsFilterByPRT(): Error retrieving Measuring Point(s) associated with Technical Object(s) of Work Order ${pageProxy.binding.OrderId}; Error: ${error ? error.toString() : "no error info available"}`);
    return measuringPointsObject;
  }
  if (!technicalObjectWithMeasuringPointsResult || technicalObjectWithMeasuringPointsResult.length === 0) {
    console.warn(`FormGetWorkOrderTechnicalObjectMeasuringPointsFilterByPRT(): No Measuring Point(s) are associated with Technical Object(s) of Work Order ${pageProxy.binding.OrderId}`);
    return measuringPointsObject;
  }

  // Now get the PRTs with Category 'O' associated with Operation. The
  // 'PRTNumber' property of each PRT of this category represets a Measuring
  // Point's 'Position' value.
  filter = `$filter=OrderId eq '${pageProxy.binding.OrderId}' and OperationNo eq '${pageProxy.binding.OperationNo}' and PRTCategory eq 'O'`;

  let prtResult; 
  try {
    prtResult = await context.read('/SAPAssetManager/Services/AssetManager.service', 'MyWorkOrderTools', ['PRTNumber'], filter);
  } catch (error) {
    console.error(`FormGetWorkOrderTechnicalObjectMeasuringPointsFilterByPRT(): Error retrieving PRT data associated with Operation ${pageProxy.binding.OperationNo} of Work Order ${pageProxy.binding.OrderId}; Error: ${error ? error.toString() : "no error info available"}`);
    return measuringPointsObject;
  }

  const positionsFromPrts = [];
  for (let i = 0; i < prtResult.length; i++) {
    positionsFromPrts[positionsFromPrts.length] = prtResult.getItem(i).PRTNumber;
  }

  // Filter the list of Measuring Points associated with the Work Order's list
  // of Technical Objects (of type Equipment) using the 'PRTNumber' value of
  // PRTNumber the PRTs associated with the Work Order Operation in context.
  for (let i = 0; i < technicalObjectWithMeasuringPointsResult.length; i++) {
    const technicalObjectEquipmentID = technicalObjectWithMeasuringPointsResult.getItem(i).EquipId;
    const technicalObjectMeasuringPoints = technicalObjectWithMeasuringPointsResult.getItem(i).Equipment_Nav.MeasuringPoints;
    for (let j = 0; j < technicalObjectMeasuringPoints.length; j++) {
      if (positionsFromPrts.includes(technicalObjectMeasuringPoints[j].Position)) {
        const measuringPoint = {};
        measuringPoint["EQPNT"] = technicalObjectMeasuringPoints[j].Point;
        measuringPoint["FHKTX"] = technicalObjectMeasuringPoints[j].PointDesc;
        measuringPoint["MRMIN"] = technicalObjectMeasuringPoints[j].LowerRange;
        measuringPoint["MRMAX"] = technicalObjectMeasuringPoints[j].UpperRange;
        measuringPoint["MPTYP"] = technicalObjectMeasuringPoints[j].PointType;
        measuringPoint["MSORT"] = technicalObjectMeasuringPoints[j].Position;
        measuringPoint["EQUNR"] = technicalObjectEquipmentID;
        measuringPointsObject.MeasuringPoints[measuringPointsObject.MeasuringPoints.length] = measuringPoint;
      }
    }
  }

  // Lexicographically sort list of Measuring Point objects
  // returned based on each Measuring Point's unique ID
  // (Point/EQPNT)
  const measuringPointIds = [];
  for (const measuringPoint of measuringPointsObject.MeasuringPoints) {
    measuringPointIds.push(measuringPoint.EQPNT);
  }
  measuringPointIds.sort();
  const measuringPointsSorted = [];
  for (const pointId of measuringPointIds) {
    measuringPointsSorted.push(measuringPointsObject.MeasuringPoints.find(measuringPoint => measuringPoint.EQPNT === pointId));
  }
  measuringPointsObject.MeasuringPoints = measuringPointsSorted;

  return measuringPointsObject;
}
