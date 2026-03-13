import {NoteLibrary as libNote} from '../../../../SAPAssetManager/Rules/Notes/NoteLibrary';

/*
 * This function obtains the contents of the long text field of the business
 * object in context and searches for occurrences of name/value pairs that
 * meet the following criteria:
 * - the 'name' and 'value' are delimited with the characters ::
 * - the 'name' contains no whitespace characters
 * - the 'name' begins at the start of a line
 * - no whitespace characters are present between the 'name' and the :: characters
 * - the 'value' contains at least one non-whitespace character
 * 
 * If this search criteria is met, the 'value' will be composed of all 
 * characters on the line starting with the first non-whitespace character
 * after the :: characters, but will not include the end-of-line character(s).
 * 
 * Each name/value pair parsed from the long text field will be added to 
 * current "binding" object obtained from the context passed a parameter. 
 * 
 * The purpose of the functionality implemented by this function is to support
 * demonstrating the capabilities of Mirata Forms embedded within the SAP
 * Asset Manager MDK mobile application.  It provides a means to easily mimic
 * specific business object data present in a customer's SAP ECC or S4/HANA
 * system that would be difficult and time consuming to define within the 
 * demonstration SAP ECC or S4/HANA system, only to support a one-time demo
 * presentation.  This easily defined "demo data" can then be mapped to Mirata 
 * Form fields using the Import Data Mapping facility - just as it would be 
 * done in a production environment.
 */
export default async function ProcessDemoDataFromNotes(context) {
  let pageProxy;
  if (typeof context.getPageProxy === 'function') {
      pageProxy = context.getPageProxy();
  } else {
      pageProxy = context;
  }

  const bindingObject = pageProxy.binding;
  const notes = await libNote.noteDownloadValue(context.getPageProxy());

  let match = [];
  const regExp = new RegExp(/^(\S+)::[ \t]*([^\n\r]*)$/, "gm");
  while ((match = regExp.exec(notes)) !== null) {
    bindingObject[match[1]] = match[2];
  }

  pageProxy.setActionBinding(bindingObject);
}