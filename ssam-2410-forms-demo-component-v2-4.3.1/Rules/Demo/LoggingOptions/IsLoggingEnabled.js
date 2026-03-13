/**
* Describe this function...
* @param {IClientAPI} context
*/
export default function IsLoggingEnabled(context) {
  return context.getLogger().isTurnedOn()
}
