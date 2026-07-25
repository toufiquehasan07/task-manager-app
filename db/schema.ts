import { appSchema, tableSchema } from '@nozbe/watermelondb'

export default appSchema({
    version: 2,
    tables: [
        tableSchema({
            name: 'tasks',
            columns: [
                { name: 'title', type: 'string' },
                { name: 'description', type: 'string', isOptional: true },
                { name: 'priority', type: 'string' },
                { name: 'status', type: 'string' },
                { name: 'due_date', type: 'string', isOptional: true },
                { name: 'category_id', type: 'string' },
                { name: 'starred', type: 'boolean' },
                { name: 'is_synced', type: 'boolean' },
                { name: 'delete_pending', type: 'boolean', },
                { name: 'created_at', type: 'number' },
                { name: 'updated_at', type: 'number' },
            ],
        }),

        tableSchema({
            name: 'categories',
            columns: [
                { name: 'name', type: 'string' },
                { name: 'is_synced', type: 'boolean' },
                { name: 'delete_pending', type: 'boolean' },
                { name: 'created_at', type: 'number' },
                { name: 'updated_at', type: 'number' },
            ],
        }),
    ]
})