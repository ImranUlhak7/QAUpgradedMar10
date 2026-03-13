import * as fs from '@nativescript/core/file-system'
// NOTE: the functionality intented by this function (to display the binary
// image data of an entity in the "SubmissionImages" entity set did not work.
// However, only the final presentation step did not work as expected. The
// logic implemented to create a binary image file on the local file system
// using data associated with the a "SubmissionImages" entity set record did
// work. Therefore, this rule definition will be kept in the code base until
// a suitable image presentation solution is can be implemented.
export default async function ViewBinaryImage(context) {
  // Get the binary image data from the OData Image data store
  try {
    const actionData = {
      Name: "/MirataFormsCoreComponents/Actions/Forms/GetFormImageData.action",
      Properties: {
        Target: {
          EntitySet: "SubmissionImages",
          ReadLink: context.binding["@odata.readLink"]
        }
      }
    }
    const image = await context.executeAction(actionData)
    if (!(image?.length)) {
      throw new error(`Cannot query SubmissionImages entity with read link '${context.binding["@odata.readLink"]}'`)
    }
    const contentType = context.binding.contentType
    if (!(contentType && contentType.includes("/") && contentType.split("/")[0] === "image")) {
      throw new error (`Unknown image type '${contentType}'`)
    }
    const imageType = context.binding.contentType.split("/")[1]
    const tmpDir = fs.knownFolders.temp().path
    const imageFilePath = `${tmpDir}/${context.binding.submissionId}-${context.binding.imageId}.${imageType}`
    const imageFile = fs.File.fromPath(imageFilePath)
    imageFile.writeSync(image.data)
    console.log(`file://${imageFilePath}`)
    // Unfortunately on the iOS simulator, submitting the file URI to the iOS
    // operating system dir not cause an application to be invoked to display
    // the referenced image file. This functionality was not tried on an
    // iOS device, nor on the Android platform (simulator or device).
    // However, if the file URI is copied and provided to a browser application
    // (running on either the iOS simulator or on the hosting Mac), the image
    // is presented by the browser.
    //
    // TODO: defined an additional debug page that contains a {N} webivew control
    // that can be used to display the image file created here.
    const result = context.nativescript.utilsModule.openUrl(`file://${imageFilePath}`)
  } catch (error) {
    console.error(error)
  }
}
