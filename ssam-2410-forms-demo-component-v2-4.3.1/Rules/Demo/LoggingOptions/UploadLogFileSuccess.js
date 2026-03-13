import ToastMessage from '../../UserInterface/ToastMessage';

export default async function UploadLogFileSuccess(context) {
  try {
    await ToastMessage(context, "Log File upload was successful");
  } catch (error) {
    console.error(`An unexpected error occurred in UploadLogFileSuccess: ${error.message}`)
    throw error
  }
}
