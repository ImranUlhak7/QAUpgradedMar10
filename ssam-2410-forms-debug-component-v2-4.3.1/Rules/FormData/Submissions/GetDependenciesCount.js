export default function GetDependenciesCount(clientAPI) {
  return JSON.parse(clientAPI.binding?.dependencies ?? "[]").length
}