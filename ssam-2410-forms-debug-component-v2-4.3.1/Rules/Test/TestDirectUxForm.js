import NavToUxForm from "../../../MirataFormsUxComponents/Rules/Forms/Navigation/NavToUxForm";

/**
 * Checks if a string is a valid identifier
 * @param {string} str - The string to check
 * @returns {boolean} True if valid identifier, false otherwise
 */
function isValidIdentifier(str) {
    // Valid identifier pattern: starts with letter, and can only include letters, digits, underscores and dashes
    const identifierPattern = /^[a-zA-Z][a-zA-Z0-9_-]*$/;
    return identifierPattern.test(str);
}

/**
 * Parses and validates a parameter name to ensure it's a valid JavaScript object key
 * @param {string} nameRaw - The raw parameter name
 * @returns {string|null} The parsed name or null if invalid
 */
function parseParameterName(nameRaw) {
    if (!nameRaw || nameRaw.trim() === "") {
        return null;
    }

    let name = nameRaw.trim();

    // Check if the name is quoted (including smart/curly quotes)
    const isQuoted = (name.startsWith('"') && name.endsWith('"')) ||
                     (name.startsWith("'") && name.endsWith("'")) ||
                     (name.startsWith('\u201C') && name.endsWith('\u201D')) || // Smart double quotes: " and "
                     (name.startsWith('\u2018') && name.endsWith('\u2019')); // Smart single quotes: ' and '

    if (isQuoted) {
        // Remove quotes
        name = name.slice(1, -1);
    }

    // All parameter names must follow our identifier rules, whether quoted or not
    if (!isValidIdentifier(name)) {
        return null;
    }

    return name;
}

/**
 * Parses a string value into the appropriate JavaScript type
 * @param {string} value - The raw string value to parse
 * @returns {*} The parsed value in the appropriate type
 */
function parseValue(value) {
    // Rule 1: If blank, return undefined
    if (!value || value.trim() === "") {
        return undefined;
    }

    const trimmedValue = value.trim();

    // Rule 2: Check if the value is quoted (single or double quotes, including smart/curly quotes)
    // Standard quotes: " and '
    // Smart double quotes: " (U+201C) and " (U+201D)
    // Smart single quotes: ' (U+2018) and ' (U+2019)
    if ((trimmedValue.startsWith('"') && trimmedValue.endsWith('"')) ||
        (trimmedValue.startsWith("'") && trimmedValue.endsWith("'")) ||
        (trimmedValue.startsWith('\u201C') && trimmedValue.endsWith('\u201D')) || // Smart double quotes
        (trimmedValue.startsWith('\u2018') && trimmedValue.endsWith('\u2019'))) { // Smart single quotes
        // Remove the quotes and return as string
        // This preserves the value exactly as entered (e.g., "0010" becomes string "0010" with leading zeros)
        return trimmedValue.slice(1, -1);
    }

    // Rule 3: Check for unquoted "null"
    if (trimmedValue === "null") {
        return null;
    }

    // Rule 4: Check for unquoted "undefined"
    if (trimmedValue === "undefined") {
        return undefined;
    }

    // Rule 5 & 6: Try to parse as JSON (handles both objects and arrays)
    try {
        const parsed = JSON.parse(trimmedValue);
        // Check if it's an object or array
        if (typeof parsed === "object") {
            return parsed; // This handles both objects and arrays
        }
    } catch (e) {
        // Not valid JSON, continue to other checks
    }

    // Rule 7: Other appropriate conversions

    // Check for boolean values
    if (trimmedValue === "true") {
        return true;
    }
    if (trimmedValue === "false") {
        return false;
    }

    // Check for numbers
    if (!isNaN(trimmedValue) && trimmedValue !== "") {
        // Check if it contains a decimal point to determine float vs int
        if (trimmedValue.includes(".")) {
            return parseFloat(trimmedValue);
        }
        return parseInt(trimmedValue, 10);
    }

    // If none of the above, return as string
    return trimmedValue;
}

/**
 * Tests the "Direct UX Form" display feature by providing a UX Key (from the
 * "SSAM UX Configuration" data table) and the input parameters required (if any)
 * by the associated "Evaluation" Integration Action.
 * @param {IClientAPI} clientAPI - The MDK client API object
 * @returns {Promise<Object>} Promise that resolves to the navigation action result
 * @throws {Error} If navigation fails
 * @note
 * The "Direct UX Form" display feature is a convenience feature that allows a
 * Mirata form to be displayed by providing a UX Key (from the "SSAM UX
 * Configuration" data table) and the input parameters required (if any) by the
 * associated "Evaluation" Integration Action. The UX Key and the input parameters
 * are used to determine the UX form to be displayed
 */
export default async function TestDirectUxForm(clientAPI) {
    try {
        // Get the page proxy
        const pageProxy = clientAPI.getPageProxy();

        // Get the form cell container control
        const formCellContainer = pageProxy.getControl("FormCellContainer");
        if (!formCellContainer) {
            throw new Error("FormCellContainer control not found");
        }

        // In MDK, form controls within a FormCellContainer are accessed directly by name
        // Get the UX Key value
        const uxKeyControl = formCellContainer.getControl("uxKey");
        const uxKey = uxKeyControl ? uxKeyControl.getValue() : "";

        // Validate UX Key
        if (!uxKey || uxKey.trim() === "") {
            return clientAPI.executeAction({
                "Message": "UX Key is required",
                "Duration": 3,
                "Animated": true,
                "IsIconHidden": false,
                "_Type": "Action.Type.ToastMessage"
            });
        }

        // Build parameters object from name/value pairs
        const parameters = {};
        const errors = [];

        for (let i = 1; i <= 5; i++) {
            const nameControl = formCellContainer.getControl(`inputName${i}`);
            const valueControl = formCellContainer.getControl(`inputValue${i}`);

            const nameRaw = nameControl ? nameControl.getValue() : "";
            const valueRaw = valueControl ? valueControl.getValue() : "";

            // Skip if both name and value are empty
            if ((!nameRaw || nameRaw.trim() === "") && (!valueRaw || valueRaw.trim() === "")) {
                continue;
            }

            // If name is empty but value is populated, add error
            if ((!nameRaw || nameRaw.trim() === "") && valueRaw && valueRaw.trim() !== "") {
                errors.push(`Parameter ${i}: Name is required when value is provided`);
                continue;
            }

            // Parse and validate the parameter name
            const parsedName = parseParameterName(nameRaw);
            if (!parsedName) {
                errors.push(`Parameter ${i}: Invalid parameter name '${nameRaw}'. Must start with a letter and contain only letters, digits, underscores, and dashes`);
                continue;
            }

            // Parse the value using our parsing function
            const parsedValue = parseValue(valueRaw);
            parameters[parsedName] = parsedValue;
        }

        // Check for validation errors
        if (errors.length > 0) {
            return clientAPI.executeAction({
                "Message": errors.join("\n"),
                "Duration": 5,
                "Animated": true,
                "IsIconHidden": false,
                "_Type": "Action.Type.ToastMessage"
            });
        }

        // Log the collected data for debugging
        console.log("Testing Direct UX Form Display");
        console.log("UX Key:", uxKey);
        console.log("Parameters:", parameters);

        // Call NavToUxForm with the collected parameters
        return await NavToUxForm(clientAPI, uxKey, parameters);

    } catch (error) {
        console.error("Error in TestDirectUxForm:", error);
        return clientAPI.executeAction({
            "Message": `Error: ${error.message || error}`,
            "Duration": 5,
            "Animated": true,
            "IsIconHidden": false,
            "_Type": "Action.Type.ToastMessage"
        });
    }
}