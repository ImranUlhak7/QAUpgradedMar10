import WorkOrderTypesPickerItems from '../../../../SAPAssetManager/Rules/WorkOrders/ListView/WorkOrderTypesPickerItems';

export default function WorkOrderTypesPickerItemsModified(context) {
    // 1. Call the rule and wait for the Promise to resolve the query string
    return WorkOrderTypesPickerItems(context).then(query => {
        
        // 2. Now 'query' is the actual string: "$filter=...&$orderby=OrderType"
        return context.read(
            '/SAPAssetManager/Services/AssetManager.service',
            'OrderTypes',
            [],
            query
        ).then(result => {
            const seen = new Set();
            const items = [];

            result.forEach(item => {
                const key = item.OrderType;
                if (key && !seen.has(key)) {
                    seen.add(key);
                    items.push({
                        DisplayValue: `${item.OrderType} - ${item.OrderTypeDesc}`,
                        ReturnValue: item.OrderType,
                    });
                }
            });

            // The OData result is now sorted by the backend, 
            // and your loop preserves that order.
            return items;
        });
    });
}