import { Database } from '@nozbe/watermelondb'
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite'

import schema from '@/db/schema'
import migrations from '@/db/migrations'
import Task from '@/db/models/task'
import Category from '@/db/models/category'


const adapter = new SQLiteAdapter({
    schema,
    migrations,
    onSetUpError: error => {
        console.error("error on db setup: ", error)
    }
})

const db = new Database({
    adapter,
    modelClasses: [
        Task,
        Category
    ],
})

export default db;