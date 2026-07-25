import db from '@/db';
import { CreateTaskPayload, TasksFilterOptions } from '@/types';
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

        clauses.push(Q.where('delete_pending', false));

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
        console.log("info new task inside repo: ", newTask);
        return this._parseTask(newTask);
    }

    done = async (taskId: string) => {
        await db.write(async () => {
            const task = await db.get('tasks').find(taskId);
            await task.update(() => {
                task.status = 'done';
            });
        })
    }

}

export const task = new Task();

