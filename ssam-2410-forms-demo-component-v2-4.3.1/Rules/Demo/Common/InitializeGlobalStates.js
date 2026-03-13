import Logger from '../../../../SAPAssetManager/Rules/Log/Logger';
import GenerateAssnTypeTable from '../../../../SAPAssetManager/Rules/Common/GenerateAssnTypeTable';
import assignmentType from '../../../../SAPAssetManager/Rules/Common/Library/AssignmentType';
import InitDefaultOverviewRows from '../../../../SAPAssetManager/Rules/Confirmations/Init/InitDefaultOverviewRows';
import InitDemoOverviewRows from '../../../../SAPAssetManager/Rules/TimeSheets/Demo/InitDemoOverviewRows';
import { GlobalVar as GlobalClass } from '../../../../SAPAssetManager/Rules/Common/Library/GlobalCommon';
import { ItemCategoryVar as GlobalItemCategory } from '../../../../SAPAssetManager/Rules/Common/Library/GlobalItemCategory';
import { InspectionValuationVar as GlobalInspectionResults } from '../../../../SAPAssetManager/Rules/Common/Library/GlobalInspectionResults';
import { PartnerFunction } from '../../../../SAPAssetManager/Rules/Common/Library/PartnerFunction';
import common from '../../../../SAPAssetManager/Rules/Common/Library/CommonLibrary';
import libDigSig from '../../../../SAPAssetManager/Rules/DigitalSignature/DigitalSignatureLibrary';
import deviceRegistration from '../../../../SAPAssetManager/Rules/DigitalSignature/TOTPDeviceRegistration';
import removeHeader from '../../../../SAPAssetManager/Rules/ApplicationEvents/RemoveHeader';
import libPersona from '../../../../SAPAssetManager/Rules/Persona/PersonaLibrary';
import libCrew from '../../../../SAPAssetManager/Rules/Crew/CrewLibrary';
import MeterLib from '../../../../SAPAssetManager/Rules/Meter/Common/MeterLibrary';
import userFeaturesLib from '../../../../SAPAssetManager/Rules/UserFeatures/UserFeaturesLibrary';
import libLocationTracking from '../../../../SAPAssetManager/Rules/LocationTracking/LocationTrackingLibrary';
import libAutoSync from '../../../../SAPAssetManager/Rules/ApplicationEvents/AutoSync/AutoSyncLibrary';
import CacheMobileStatusTexts from '../../../../SAPAssetManager/Rules/Common/CacheMobileStatusTexts';
import CacheMobileStatusSequences from '../../../../SAPAssetManager/Rules/Common/CacheMobileStatusSeqs';
import SetInitialIsAnythingStartedFlag from '../../../../SAPAssetManager/Rules/Common/SetInitialIsAnythingStartedFlag';

export function DeltaSyncInit(pageProxy) {

    let appParamRead = pageProxy.read('/SAPAssetManager/Services/AssetManager.service', 'AppParameters', ['ParamGroup','ParamValue', 'ParameterName'], '').then(appParams => {
        let result = Object();
        for (let i = 0; i < appParams.length; i++) {
            let param = appParams.getItem(i);
            if (!result[param.ParamGroup]) {
                result[param.ParamGroup] = Object();
            }
            result[param.ParamGroup][param.ParameterName] = param.ParamValue;
        }
        GlobalClass.setAppParam(result);

        //set Sold-To-Party PartnerFunction
        let soldToPartnerType = GlobalClass.getAppParam().PARTNERFUNCTION.SoldToParty;
        pageProxy.read('/SAPAssetManager/Services/AssetManager.service', 'PartnerFunctions', [], `$filter=PartnerType eq '${soldToPartnerType}'`).then(PF => {
            if (PF && PF.getItem(0)) {
                PartnerFunction.setSoldToPartyPartnerFunction(PF.getItem(0).PartnerFunction);
            } else {
                PartnerFunction.setSoldToPartyPartnerFunction('');
            }
        });

        //set Personel Number PartnerFunction
        let personelPartnerType = GlobalClass.getAppParam().PARTNERFUNCTION.PersonelNumber;
        pageProxy.read('/SAPAssetManager/Services/AssetManager.service', 'PartnerFunctions', [], `$filter=PartnerType eq '${personelPartnerType}'`).then(PF => {
            if (PF && PF.getItem(0)) {
                PartnerFunction.setPersonnelPartnerFunction(PF.getItem(0).PartnerFunction);
            } else {
                PartnerFunction.setPersonnelPartnerFunction('');
            }
        });

        libLocationTracking.initService(pageProxy);
        libAutoSync.autoSyncOnConnectionChange(pageProxy);
        libAutoSync.autoSyncPeriodically(pageProxy);
    });

    let userSysRead = pageProxy.read('/SAPAssetManager/Services/AssetManager.service', 'UserSystemInfos', ['SystemSettingName', 'SystemSettingValue'], '')
        .then(userProfile => {
            let result = new Map(userProfile.map((i) => [i.SystemSettingName, i.SystemSettingValue]));
            common.setStateVariable(pageProxy, 'UserSystemInfos', result);
            GlobalClass.setUserSystemInfo(result);
        });

    let userGenRead = pageProxy.read('/SAPAssetManager/Services/AssetManager.service', 'UserGeneralInfos', [], '').then(userGeneralInfo => {
        if (userGeneralInfo && userGeneralInfo.length > 0) {
            let row = userGeneralInfo.getItem(0);
            GlobalClass.setUserGeneralInfo(row);
        }
    });

    let itemCategoryRead = pageProxy.read('/SAPAssetManager/Services/AssetManager.service', 'ItemCategories', [], '').then(itemCategoriesInfo => {
        let categories = Object();
        if (itemCategoriesInfo && itemCategoriesInfo.length > 0) {
            for (let i = 0; i < itemCategoriesInfo.length; i ++) {
                categories[itemCategoriesInfo.getItem(i).ItemCategory] = itemCategoriesInfo.getItem(i).ItemCategoryDesc;
            }
        }
        GlobalItemCategory.setItemCategories(categories);
    });

    let inspectionValuationsRead = pageProxy.read('/SAPAssetManager/Services/AssetManager.service', 'InspectionResultValuations', ['ShortText', 'Valuation'], '')
        .then(inspectionValuationsInfo => {
            let valuations = Object();
            if (inspectionValuationsInfo && inspectionValuationsInfo.length > 0) {
                for (let i = 0; i < inspectionValuationsInfo.length; i ++) {
                    valuations[inspectionValuationsInfo.getItem(i).ShortText] = inspectionValuationsInfo.getItem(i).Valuation;
                }
            }
            GlobalInspectionResults.setInspectionResultValuations(valuations);
        });

    return Promise.all([appParamRead, userSysRead, userGenRead, itemCategoryRead, inspectionValuationsRead])
        .then(() => CacheMobileStatusTexts(pageProxy))
        .then(() => CacheMobileStatusSequences(pageProxy))
        .then(() => SetInitialIsAnythingStartedFlag(pageProxy))
        .then(() => {
            let overviewPageName = libPersona.getPersonaOverviewStateVariablePage(pageProxy);
            let overviewPage = pageProxy.evaluateTargetPathForAPI('#Page:' + overviewPageName);
            if (overviewPage && overviewPage.getControls().length > 0) {
                overviewPage.getControls()[0].redraw();

                if (overviewPageName === 'InventoryOverview') {
                    let tabPageProxy;

                    try {
                        tabPageProxy = overviewPage.evaluateTargetPathForAPI('#Page:InboundOutboundListPage');
                    } catch (error) {
                        Logger.error('Inventory Overview', error);
                    }
                    let table = tabPageProxy ? tabPageProxy.getControl('SectionedTable') : null;
                    if (table) {
                        table.getSections()[0].redraw(true);
                    }
                }

                checkIsDemo(pageProxy, overviewPage);
            }
            return true;
        }).catch((err) => {
            Logger.error(pageProxy.getGlobalDefinition('/SAPAssetManager/Globals/Logs/CategoryCommon.global').getValue(), `Failed to initialize global states : ${err}`);
            return false;
        });
}

export default function InitializeGlobalStates(pageProxy) {


    /**** Instantiate global state variables *****/
    /* We will keep these small tables in memory for easy access, rather than reading from the offline store each time they are needed
    */

    return DeltaSyncInit(pageProxy).then(() => {
        // Remove User Switch Header if present
        removeHeader(pageProxy, 'UserSwitch');
        if (userFeaturesLib.isFeatureEnabled(pageProxy, pageProxy.getGlobalDefinition('/SAPAssetManager/Globals/Features/FOW.global').getValue())) {
            common.setStateVariable(pageProxy,'isFOWRouteEnabled', true);
        } else {
            common.setStateVariable(pageProxy,'isFOWRouteEnabled', false);
        }

        // Generate Workorder Control Defaults Table
        let WOAssnTypeTable = GenerateAssnTypeTable(pageProxy, 'WorkOrder');
        assignmentType.setWorkOrderAssignmentDefaults(WOAssnTypeTable);
        // Generate Notifications Control Defaults Table
        let NotifAssnTypeTable = GenerateAssnTypeTable(pageProxy, 'Notification');
        assignmentType.setNotificationAssignmentDefaults(NotifAssnTypeTable);
        if (libCrew.isCrewFeatureEnabled(pageProxy)) {
            libCrew.initializeCrewHeader(pageProxy);
        }
        //Initialized the overview rows promises
        let initOverviewRows =  InitDefaultOverviewRows(pageProxy);
        let initDemoOverviewRows = InitDemoOverviewRows(pageProxy);
        let initializeMeterReaderFlagPromise = userFeaturesLib.isFeatureEnabled(pageProxy, pageProxy.getGlobalDefinition('/SAPAssetManager/Globals/Features/Meter.global').getValue()) ? initializeMeterReaderFlag(pageProxy) : Promise.resolve(true);

        //let successMessage = pageProxy.executeAction('/SAPAssetManager/Actions/ApplicationStartupMessage.action');
        //create the 'Uninstalled" system status
        if (userFeaturesLib.isFeatureEnabled(pageProxy, pageProxy.getGlobalDefinition('/SAPAssetManager/Globals/Features/Meter.global').getValue())) {
            pageProxy.read('/SAPAssetManager/Services/AssetManager.service', 'SystemStatuses', [], "$filter=SystemStatus eq 'LOC01'").then(result => {
                if (result && result.length === 0) {
                    pageProxy.executeAction('/SAPAssetManager/Actions/Meters/CreateUpdate/SystemStatusUninstallCreate.action');
                }
            });
        }
        //Execute all promises and register for push afterwards
        return Promise.all([initOverviewRows, initDemoOverviewRows, initializeMeterReaderFlagPromise]).then(() => {
                return handleDigitalSignatureRegistration(pageProxy).then(() => {
                    return handlePush(pageProxy);
                }).catch(() => {
                    return handlePush(pageProxy);
                });
        }).catch(() => {
            return handleDigitalSignatureRegistration(pageProxy).then(() => {
                return handlePush(pageProxy);
            }).catch(() => {
                return handlePush(pageProxy);
            });
        });
    });
}

export function handlePush(context) {
    // Registering for push notifications caused an unhandled exception. The cause was not
    // explored because the Mirata demo environment is not configured to support pushes
    // (which may very well be the cause the issue). Just return "success" in all cases.
    context.dismissActivityIndicator();
    return Promise.resolve(true);
    // if (!context.isDemoMode()) {
    //     return context.executeAction('/SAPAssetManager/Actions/PushNotifications/PushNotificationRegister.action').catch(() => {
    //         Logger.error(context.getGlobalDefinition('/SAPAssetManager/Globals/Logs/CategoryPushNotification.global').getValue() , 'Failed to register for Push notifications');
    //         return Promise.resolve(false);
    //     }).finally(() => {
    //         context.dismissActivityIndicator();
    //         return Promise.resolve(true);
    //     });
    // } else {
    //     context.dismissActivityIndicator();
    //     return Promise.resolve(true);
    // }
}

export function handleDigitalSignatureRegistration(context) {
    if (!context.isDemoMode() && libDigSig.isDigitalSignatureEnabled(context) && common.isInitialSync(context)) {
        return deviceRegistration(context).finally(() => {
            context.dismissActivityIndicator();
            return Promise.resolve(true);
        });
    } else {
        context.dismissActivityIndicator();
        return Promise.resolve(true);
    }
}
/**
 * set if we are Meter Reader or not
 * @param {*} context
 */
 function initializeMeterReaderFlag(context) {
    return context.read('/SAPAssetManager/Services/AssetManager.service', 'StreetRoutes', [], '$top=1').then(result => {
        if (result && result.length > 0 ) {
            return context.read('/SAPAssetManager/Services/AssetManager.service', 'PeriodicMeterReadings', [], '$top=1').then(PMR => {
                if (PMR && PMR.length > 0) {
                    MeterLib.setMeterReaderFlag(true);
                    return true;
                }
                MeterLib.setMeterReaderFlag(false);
                return false;
            });
        }
        MeterLib.setMeterReaderFlag(false);
        return false;
    });
}

function checkIsDemo(pageProxy, overviewPage) {
    if (!pageProxy.isDemoMode()) {
        const mapSection = overviewPage.getControls()[0].getSection('MapExtensionSection');
        const mapExtension = mapSection ? mapSection.getExtension() : null;
        if (mapExtension && !mapExtension.isInitialized()) {
            mapExtension.fetchConfig();
        }
    }
}
