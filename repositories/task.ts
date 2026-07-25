import db from '@/db';
import { CreateTaskPayload, Status, TasksFilterOptions, UpdateStarredPayload, UpdateStatusPayload, UpdateTaskPayload } from '@/types';
import { Q } from '@nozbe/watermelondb';

class Task {
    _parseTask = (task: any) => {
        return {
            id: task.id,
            title: task.title,
            description: task.description,
            categoryId: task.category_id,
            status: task.status,
            priority: task.priority,
            dueDate: task.due_date,
            starred: task.starred,
            isSynced: task.is_synced,
            pendingDelete: task.delete_pending,
            createdAt: task.created_at,
            updatedAt: task.updated_at,
        };
    }

    get = async (options: TasksFilterOptions) => {

        let clauses: Q.Clause[] = options.queries?.map(option => Q.where(option.key, option.value)) ?? [];

        clauses.push(Q.where('delete_pending', false)); // tasks drafted to delete

        if (options.sortBy && ['']) {
            clauses.push(
                Q.sortBy(options.sortBy, Q.asc)
            )
        }

        const tasks = await db.get('tasks').query(...clauses).fetch();

        return await Promise.all(
            tasks.map(async (task) => ({
                ...this._parseTask(task),
                categoryName: await task.getCategoryName(),
            }))
        );
    }

    create = async (payload: CreateTaskPayload) => {
        const newTask = await db.write(async () => {
            return await db.get("tasks").create((task: any) => {
                task.title = payload.title;
                task.description = payload.description;
                task.category_id = payload.categoryId;
                task.status = payload.starred ?? 'open';
                task.priority = payload.priority;
                task.due_date = payload.dueDate;
                task.starred = payload.starred ?? false;
                task.is_synced = false;
                task.delete_pending = false;

                const now = Date.now();
                task.created_at = now;
                task.updated_at = now;
            })
        });
        // console.log("info new task inside repo: ", newTask);
        return this._parseTask(newTask);
    }

    updateStatus = async (payload: UpdateStatusPayload): Promise<{
        id: string,
        status: Status
    }> => {
        await db.write(async () => {
            const task = await db.get('tasks').find(payload.id);
            await task.update(() => {
                task.status = payload.newStatus;

                const now = Date.now();
                // task.created_at = now;
                task.updated_at = now;
            });
        });

        return {
            id: payload.id,
            status: payload.newStatus
        }
    }

    markSynced = async (id: string) => {
        await db.write(async () => {
            const tasks = await db.get('tasks').find(id);
            return await tasks.update((record) => {
                record.is_synced = true;
                const now = Date.now();
                // category.created_at = now;
                record.updated_at = now;
            });
        });
    }

    update = async (payload: UpdateTaskPayload): Promise<UpdateTaskPayload> => {
        await db.write(async () => {
            const task = await db.get('tasks').find(payload.id);
            await task.update((record: any) => {
                record.title = payload.title;
                record.description = payload.description;
                record.priority = payload.priority;
                record.status = payload.status;
                record.due_date = payload.dueDate;
                record.category_id = payload.categoryId;
                record.starred = payload.starred;
                record.is_synced = false;

                const now = Date.now();
                // task.created_at = now;
                task.updated_at = now;
            });
        });

        return payload;
    };

    toggleStarred = async (payload: UpdateStarredPayload): Promise<{
        id: string,
        starred: boolean
    }> => {
        await db.write(async () => {
            const task = await db.get('tasks').find(payload.id);
            await task.update(() => {
                task.starred = payload.starred;

                const now = Date.now();
                // task.created_at = now;
                task.updated_at = now;
            });
        });

        return {
            id: payload.id,
            starred: payload.starred
        }
    }

    softDelete = async (id: string) => {
        await db.write(async () => {
            const task = await db.get('tasks').find(id);
            await task.update(() => {
                task.delete_pending = true;

                const now = Date.now();
                // task.created_at = now;
                task.updated_at = now;
            });
        });
    }

    delete = async (id: string) => {
        await db.write(async () => {
            const task = await db.get('tasks').find(id);
            await task.destroyPermanently();
        });
    }

    pending = async () => {
        const pendingTasks = await db.get('tasks').query(
            Q.where('is_synced', false)
        ).fetch();

        return pendingTasks.map(this._parseTask);
    }

    taskById = async (id: string) => {
        try {
            console.log("info id 2: ", id);
            const task = await db.get('tasks').find(id);
            return this._parseTask(task);
        } catch (err) {
            return null;
        }
    }

    overwriteFromServer = async (id: string, row: any) => {
        await db.write(async () => {
            const task = await db.get('tasks').find(id);
            await task.update((t: any) => {
                t.title = row.title;
                t.description = row.description;
                t.created_at = row.createdAt;
                t.updated_at = row.updatedAt;
                t.category_id = row.categoryId;
                t.status = row.status;
                t.priority = row.priority;
                t.due_date = row.dueDate;
            });
        });
    }

    insertFromServer = async (payload: any) => {
        await db.write(async () => {
            return await db.get("tasks").create((task: any) => {
                task.title = payload.title;
                task.description = payload.description;
                task.category_id = payload.categoryId;
                task.status = payload.status ?? 'open';
                task.priority = payload.priority;
                task.due_date = payload.dueDate;
                task.starred = false;
                task.is_synced = true;
                task.delete_pending = false;
                task.created_at = payload.createdAt;
                task.updated_at = payload.updatedAt;
            })
        });
    }

}

export const task = new Task();

