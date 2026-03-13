import ToastMessage from '../../UserInterface/ToastMessage';

export default async function UploadLogFileFailure(context) {
  try {
    await ToastMessage(context, "Log File upload failed");
  } catch (error) {
    console.error(`An unexpected error occurred in UploadLogFileFailure: ${error.message}`)
    throw error
  }
}
