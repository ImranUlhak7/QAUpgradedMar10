import ODataDate from '../../../../SAPAssetManager/Rules/Common/Date/ODataDate';
import TechObjEquipMPListFilterByPRT from './FormGetWorkOrderTechnicalObjectMeasuringPointsFilterByPRT'

export default async function FormGetWorkOrderTechnicalObjectMeasuringPointDocumentsFilterByPRT(context) {
  let pageProxy;
  if (typeof context.getPageProxy === "function") {
    pageProxy = context.getPageProxy();
  } else {
    pageProxy = context;
  }

  const measuringPointDocumentsObject = {};
  measuringPointDocumentsObject["MeasuringPointDocuments"] = []

  const msIn30Days = 1000*60*60*24*30;
  const date30DaysAgo = new Date(Date.now() - msIn30Days);
  const oDataDate30DaysAgo = new ODataDate(date30DaysAgo).toDBDateString(context);

  let techObjEquipMPListFilterByPRT;
  try {
    techObjEquipMPListFilterByPRT = await TechObjEquipMPListFilterByPRT(context);
  } catch (error) {
    console.error(`FormGetWorkOrderTechnicalObjectMeasuringPointDocumentsFilterByPRT(): An error occurred attempting to retrieve measurement point(s) associated with equipment technical object(s) of with Work Order ${pageProxy.binding.OrderId} (and filtered by PRTs associated with Operation ${pageProxy.binding.OperationNo})`);
    return measuringPointDocumentsObject;
  }

  const mpList = techObjEquipMPListFilterByPRT.MeasuringPoints;

  if (!mpList || !mpList.length) {
    console.warn(`FormGetWorkOrderTechnicalObjectMeasuringPointDocumentsFilterByPRT(): No measurement point(s) were found associated with equipment technical object(s) of with Work Order ${pageProxy.binding.OrderId} (and filtered by PRTs associated with Operation ${pageProxy.binding.OperationNo})`);
    return measuringPointDocumentsObject;
  }

  let mpFilterFragment = "";
  let equipmentIdObject = {};
  for (let x in mpList) {
    mpFilterFragment += mpFilterFragment ? ` or Point eq '${mpList[x].EQPNT}'` : `(Point eq '${mpList[x].EQPNT}'`;
    equipmentIdObject[mpList[x].EQUNR] = 'X';
  }
  if (mpFilterFragment) {
    mpFilterFragment += ") and "; 
  }

  const equipmentIdList = Object.keys(equipmentIdObject);
  let mpEquipIdFilterFragment = "";
  for (let x in equipmentIdList) {
    mpEquipIdFilterFragment += mpEquipIdFilterFragment ? ` or MeasuringPoint/EquipId eq '${equipmentIdList[x]}'` : `(MeasuringPoint/EquipId eq '${equipmentIdList[x]}'`;
  }
  if (mpEquipIdFilterFragment) {
    mpEquipIdFilterFragment += ") and ";
  }

  const filter = `$filter=${mpFilterFragment} ${mpEquipIdFilterFragment} ReadingTimestamp ge datetime'${oDataDate30DaysAgo}'&$expand=MeasuringPoint`;

  let measuringPointDocumentsResult; 
  try {
    measuringPointDocumentsResult = await context.read('/SAPAssetManager/Services/AssetManager.service', 'MeasurementDocuments', [], filter)
    // measuringPointWithDocumentsResult = await context.read('/SAPAssetManager/Services/AssetManager.service', 'MeasuringPoints', [], filter)
  } catch (error) {
    console.error(`FormGetWorkOrderTechnicalObjectMeasuringPointDocumentsFilterByPRT(): Error retrieving Measurment Documents for Equipment ${pageProxy.binding.OperationEquipment} of Operation ${pageProxy.binding.OperationNo} of Work Order ${pageProxy.binding.OrderId}; Error: ${error ? error.toString() : "no error info available"}`);
    return measuringPointDocumentsObject;
  }
  if (!measuringPointDocumentsResult || measuringPointDocumentsResult.length === 0) {
    console.warn(`FormGetWorkOrderTechnicalObjectMeasuringPointDocumentsFilterByPRT(): No qualifying Measurment Documents found for Equipment ${pageProxy.binding.OperationEquipment} of Operation ${pageProxy.binding.OperationNo} of Work Order ${pageProxy.binding.OrderId}`);
    return measuringPointDocumentsObject;
  }

  let measuringPointDocuments = [];
  for (let i = 0; i < measuringPointDocumentsResult.length; i++) {
    const measuringPointDocumentSapData = measuringPointDocumentsResult.getItem(i);
    const measuringPointDocumentMirataData = {};
    measuringPointDocumentMirataData["MDOCM"] = measuringPointDocumentSapData.MeasurementDocNum; // Document #
    measuringPointDocumentMirataData["POINT"] = measuringPointDocumentSapData.Point; // Point #
    // The 'ReaadingDate' value in SAP is actually in DateTime format, but with
    // the time portion set to midnight (e.g.- "2023-07-23T00:00:00"). Therefore,
    // slice the time portion off and only return the date portion (e.g.- "2023-07-23") 
    const readingDate = measuringPointDocumentSapData.ReadingDate;
    measuringPointDocumentMirataData["IDATE"] = readingDate.slice(0, readingDate.indexOf('T')); // Date
    measuringPointDocumentMirataData["ITIME"] = measuringPointDocumentSapData.ReadingTime; // Time
    measuringPointDocumentMirataData["READING_TIMESTAMP"] = measuringPointDocumentSapData.ReadingTimestamp; // DateTime
    measuringPointDocumentMirataData["READR"] = measuringPointDocumentSapData.ReadBy; // User
    measuringPointDocumentMirataData["EQUNR"] = measuringPointDocumentSapData.MeasuringPoint.EquipId; // Equipment
    measuringPointDocumentMirataData["RECDV"] = measuringPointDocumentSapData.ReadingValue; // Reading
    measuringPointDocumentsObject.MeasuringPointDocuments[i] = measuringPointDocumentMirataData;
  }

  // Lexicographically sort the list of Measuring Point Documents being returned
  // in descending order based on the (string representation of) each document's
  // reading timestamp
  measuringPointDocumentsObject.MeasuringPointDocuments.sort((a, b) => {
    return a.READING_TIMESTAMP.localeCompare(b.READING_TIMESTAMP) * -1 || a.POINT.localeCompare(b.POINT);
  });

  return measuringPointDocumentsObject;
}


