import { addColumns, schemaMigrations } from '@nozbe/watermelondb/Schema/migrations'

export default schemaMigrations({
    migrations: [
        {
            toVersion: 2,
            steps: [
                addColumns({
                    table: 'tasks',
                    columns: [
                        {
                            name: 'delete_pending',
                            type: 'boolean',
                        },
                    ],
                }),

                addColumns({
                    table: 'categories',
                    columns: [
                        {
                            name: 'delete_pending',
                            type: 'boolean',
                        },
                    ],
                }),
            ],
        },
    ],
})