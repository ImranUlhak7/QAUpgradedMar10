import AllSynchronizationGroupsForms from "../../../../MirataFormsCoreComponents/Rules/OData/DefiningRequests/AllSynchronizationGroupsForms"
import LogError from "../../../../MirataFormsCoreComponents/Rules/Forms/LogError"


export default async function UndoPendingEntitySetChanges(context, entitySet) {
  let totalUndone = 0
  const component = "Undo pending entity set changes"
  const dialogAction = "/SAPAssetManager/Actions/Common/GenericErrorDialog.action"
  const mirataODataClearAction = "/MirataFormsDemoComponents/Actions/Demo/Sync/OData/OfflineODataClear-Forms.action"
  const mirataODataInitializeAction = "/MirataFormsCoreComponents/Actions/OData/InitializeOfflineOData-Forms.action"
  const undoPendingChangesAction = "/MirataFormsDemoComponents/Actions/Demo/Sync/OData/UndoPendingChanges.action"
  const mirataEntitySets = ["Submissions", "SubmissionImages", "SubmissionImagesClient", "LogInfos"]

  let service = "/SAPAssetManager/Services/AssetManager.service"
  if (mirataEntitySets.includes(entitySet)) {
    // Currently "Submissions", "SubmissionImages", "SubmissionImagesClient"
    // and "LogInfos" are the only Mirata entity sets that may contain
    // modifications. For these entity sets, the Mirata service must be
    // specified.
    service = "/MirataFormsCoreComponents/Services/MirataAPI.service"
  }

  let errorEntities
  try {
    // A modified entity that is in the "error state" due to a failed sync
    // request cannot be "undone". Determine if any entities are in this state.
    errorEntities = await context.read(service, entitySet, [], "$filter=sap.inerrorstate()")
  } catch (error) {
    // If the error was thrown because the entity set does not exist, we can't
    // undo what doesn't exist and this is a judgement-free zone regarding if
    // the entity *should* exist, so simply return without throwing the error.
    if (error instanceof Error && error.message.match(/Undefined entity set:/)) {
      console.log(`Undo Pending Changes: entity set '${entitySet}' does not exist`)
      return totalUndone
    }
    const errorInfo = `Exception querying entity set ${entitySet} for entities in error state`
    await LogError(context, error, { component, mdkInfo: { errorInfo } } )
    throw error
  }

  if (errorEntities && errorEntities.length > 0) {
    const entity = errorEntities.getItem(0)
    if (mirataEntitySets.includes(entitySet)) {
      // The entity set has one or more entities in the error state. If the
      // errored entity is in the Mirata Submissions entity set, then most
      // likely an error occurred attempting to sync the entity with the
      // Mirata backend.  In this case, it is safe to attempt to delete the
      // entity because it originated on the mobile device.
      let message = `A Mirata ${entitySet.slice(0, -1)} entity was found to be in an error state and cannot be undone.`
      if (entitySet === "Submissions") {
        message += `\n\nForm ID: ${entity.definitionId}\nHeader Info: ${entity.headerInfo}\n\n` +
        "Previous versions of this Submission may have been successfully sync'd to the Mirata backend. " +
        "This user's Mirata Inbox should be checked for the presence of unexpected Submissions."
      }
      message += "\n\nThe Mirata OData data stores will now be reset and downloaded."

      const dialogActionData = {
        Name: dialogAction,
        Properties: {
          Title: "Undo Pending Changes",
          Message: message,
          OKCaption: "OK"
        }
      }

      await context.executeAction(dialogActionData)

      let actionData = {
        Name: mirataODataClearAction,
        Properties: {
          Service: service,
          Force: true
        }
      }

      try {
        await context.executeAction(actionData)
      } catch (error) {
        const errorInfo = "Exception attempting to clear the Mirata OData data stores"
        await LogError(context, error, { component, mdkInfo: { errorInfo } } )
        throw error
      }

      actionData = {
        Name: mirataODataInitializeAction,
        Properties: {
          Service: service,
          DefiningRequests: AllSynchronizationGroupsForms(context)
        }
      }
      try {
        await context.executeAction(actionData)
      } catch (error) {
        const errorInfo = "Exception attempting to reinitialize the Mirata OData data stores."
        await LogError(context, error, { component, mdkInfo: { errorInfo } } )
        throw error
      }
    } else {
      const errorInfo = "An SAP entity was found to in an error state and cannot be undone.\n\n" +
        `Entity Set: ${entitySet}\nEntity ID: ${entity["@odata.id"]}\n\n` +
        "Please reset the application immediately to clear this condition."

      const dialogActionData = {
        Name: dialogAction,
        Properties: {
          Title: "Undo Pending Changes Error",
          Message: errorInfo,
          OKCaption: "OK"
        }
      }
      await context.executeAction(dialogActionData)
      try {
        // Do this to get a stack trace for the LogInfo
        throw new Error("SAP entity in error state and cannot be undone")
      } catch (error) {
        await LogError(context, error, { component, mdkInfo: { errorInfo } } )
        throw error
      }
    }
  }

  let entities = undefined
  try {
    // @sap.isLocal: true when the entity was created locally but has yet to be synchronized
    // @sap.hasPendingChanges: true when the entity has been modified locally but has yet to be synchronized
    entities = await context.read(service, entitySet, [], "$filter=not sap.inerrorstate() and (sap.hasPendingChanges() or sap.islocal())")
  } catch (error) {
    const errorInfo = `Exception querying entity set ${entitySet} for entities with changes`
    await LogError(context, error, { component, mdkInfo: { errorInfo } } )
    throw error
  }

  let sapLocalEntity // See the catch block below regarding this variable
  try {
    if (entities && entities.length > 0) {
      const promiseList = []
      entities.forEach((entity) => {
        sapLocalEntity = entity["@sap.isLocal"]
        const actionData = {
          Name: undoPendingChangesAction,
          Properties: {
            Target: {
              Service: service,
              EntitySet: entitySet,
              EditLink: entity["@odata.editLink"]
            }
          }
        }
        const undoPromise = context.executeAction(actionData)
        promiseList.push(undoPromise)
        totalUndone++
      })

      await Promise.all(promiseList)
      const entityOrEntities = totalUndone === 1 ? "entity" : "entities"
      console.log(`Undo Pending Changes: entity set '${entitySet}'; changes to ${totalUndone} ${entityOrEntities} were undone`)
    } else {
      console.log(`Undo Pending Changes: entity set '${entitySet}' has no pending changes`)
    }
  } catch (error) {
    const errorInfo = `Exception undoing changes to entity set '${entitySet}'`
    await LogError(context, error, { component, mdkInfo: { errorInfo } } )
    // A specific error scenario arose where an exception was thrown attempting
    // to delete an entity ("UserGeneralInfos") that had property "@sap.isLocal"
    // set to (boolean) "true" and property "@sap.hasPendingChanges" not defined
    // in an entity set that had the following definition attributes in the SSAM
    // EDM (.AssetManager.xml):
    //     sap:creatable="false" [sap:updatable="true"] sap:deletable="false"
    // This scenario is clearly the result of a defect because SSAM should not be
    // able to create an entity in an entity set that has the "sap:creatable"
    // attribute set to (boolean) "false". The message of the caught error object
    // was...
    //     "Error: [-10355] Nothing can be undone for the given entity."
    // So if the same excpetion condition occurs again, generate a LogInfo but
    // do not throw an error which will terminate the "undo all pending changes"
    // process.
    if (sapLocalEntity && !error.message.match(/Nothing can be undone/)) {
      throw error
    }
  }

  return totalUndone
}
