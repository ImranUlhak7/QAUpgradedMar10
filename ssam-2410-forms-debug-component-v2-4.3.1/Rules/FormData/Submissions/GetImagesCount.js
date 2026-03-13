export default function GetImagesCount(clientAPI) {
  return JSON.parse(clientAPI.binding?.images ?? "[]").length
}