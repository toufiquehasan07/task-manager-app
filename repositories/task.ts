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
            createdAt: task.created_at.getTime(),
            updatedAt: task.updated_at.getTime(),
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
        return tasks.map(this._parseTask);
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
            });
        });

        return {
            id: payload.id,
            status: payload.newStatus
        }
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
            Q.where('is_synced', false),
            Q.where('delete_pending', true)
        ).fetch();

        return pendingTasks.map(this._parseTask);
    }

}

export const task = new Task();

