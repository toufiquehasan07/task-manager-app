import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "@/utils/supabase";

import { category as categoryRepo } from "@/repositories/category";
import { task as taskRepo } from "@/repositories/task";

export const LAST_SYNC_KEY = 'last_synced_at';

const resolveConflict = (remoteUpdatedAt: number, localUpdatedAt: number) => {
    if (localUpdatedAt > remoteUpdatedAt) {
        return "local"
    };
    return "remote"
}

export const getLastSyncedAt = async (): Promise<number> => {
    const value = await AsyncStorage.getItem(LAST_SYNC_KEY);
    return value ? parseInt(value, 10) : 0;
}

const setLastSyncedAt = async (timestampMs: number): Promise<void> => {
    await AsyncStorage.setItem(LAST_SYNC_KEY, String(timestampMs));
}

const parseRemoteCategoryResponse = (remoteRow: any) => {
    return {
        id: remoteRow.id,
        createdAt: new Date(remoteRow.created_at).getTime(),
        updatedAt: new Date(remoteRow.updated_at).getTime(),
        name: remoteRow.name
    }
}

const parseRemoteTaskResponse = (remoteRow: any) => {
    return {
        id: remoteRow.id,
        createdAt: new Date(remoteRow.created_at).getTime(),
        updatedAt: new Date(remoteRow.updated_at).getTime(),
        title: remoteRow.title,
        description: remoteRow.description,
        categoryId: remoteRow.category_id,
        status: remoteRow.status,
        priority: remoteRow.priority,
        dueDate: remoteRow.due_date,
    }
}

const pushCategories = async () => {
    const categories = await categoryRepo.getUnsynced();
    // console.log("info categoreies: ", categories);

    for (let category of categories) {
        if (category.deletePending) {
            const { error } = await supabase
                .from('categories')
                .delete()
                .eq('id', category.id);

            console.log("info error: ", error);

            if (!error) {
                await categoryRepo.delete({ id: category.id });
            }
            continue;
        }

        const { data: remoteCategoryRow } = await supabase.from("categories").select("*").eq('id', category.id).maybeSingle();
        // console.log("info data: ", remoteCategoryRow);

        if (remoteCategoryRow) {
            const parsedRow = parseRemoteCategoryResponse(remoteCategoryRow);
            const winner = resolveConflict(parsedRow.updatedAt, category.updatedAt);

            if (winner == 'remote') {
                await categoryRepo.overwriteFromServer(category.id, parsedRow);
                continue;
            }
        }

        const { error } = await supabase.from('categories').upsert({
            id: category.id,
            name: category.name,
            created_at: new Date(category.createdAt).toISOString(),
            updated_at: new Date(category.updatedAt).toISOString(),
        });

        // console.error("info error: ", error);

        if (!error) {
            await categoryRepo.markSynced(category.id);
        }

    }
}

const pushTasks = async () => {
    const tasks = await taskRepo.pending();
    // console.log("info tasks: ", tasks);

    for (let task of tasks) {
        if (task.pendingDelete) {
            const { error } = await supabase
                .from('tasks')
                .delete()
                .eq('id', task.id);

            if (!error) {
                await taskRepo.delete(task.id);
            }
            continue;
        }


        const { data: remoteTaskRow } = await supabase.from("tasks").select("*").eq('id', task.id).maybeSingle();
        // console.log("info remote task row: ", remoteTaskRow);

        if (remoteTaskRow) {
            const parsedRow = parseRemoteTaskResponse(remoteTaskRow);
            const winner = resolveConflict(parsedRow.updatedAt, task.updatedAt);

            if (winner == 'remote') {
                await taskRepo.overwriteFromServer(task.id, parsedRow);
                continue;
            }
        }

        const { error } = await supabase.from('tasks').upsert({
            id: task.id,
            title: task.title,
            created_at: new Date(task.createdAt).toISOString(),
            updated_at: new Date(task.updatedAt).toISOString(),
            status: task.status,
            due_date: task.dueDate,
            description: task.description,
            priority: task.priority,
            category_id: task.categoryId
        });
        // console.error("task supabase error: ", error);

        if (!error) {
            await taskRepo.markSynced(task.id);
        }
    }
}

const fetchRemoteTasks = async (lastSyncedAt: number) => {
    const { data: remoteRows, error } = await supabase
        .from('tasks')
        .select('*')
        .gt('updated_at', new Date(lastSyncedAt).toISOString());
    // console.log("info remote rows: ", remoteRows);

    if (error || !remoteRows) return;

    for (let remoteRow of remoteRows) {
        const localTask = await taskRepo.taskById(remoteRow.id);

        if (!localTask) {
            await taskRepo.insertFromServer(parseRemoteTaskResponse(remoteRow));
            continue;
        }

        if (!localTask.isSynced) {
            await taskRepo.overwriteFromServer(remoteRow.id, parseRemoteTaskResponse(remoteRow));
            continue;
        }

        const winner = resolveConflict(parseRemoteTaskResponse(remoteRow).updatedAt, localTask.updatedAt);

        if (winner === "remote") {
            await taskRepo.overwriteFromServer(remoteRow.id, parseRemoteTaskResponse(remoteRow));
        }
    }
}

const fetchRemoteCategory = async (lastSyncedAt: number) => {
    const { data: remoteRows, error } = await supabase
        .from('categories')
        .select('*')
        .gt('updated_at', new Date(lastSyncedAt).toISOString());

    if (error || !remoteRows) return;

    for (let remoteRow of remoteRows) {
        const local = await categoryRepo.findById(remoteRow.id);
        const parsedRow = parseRemoteCategoryResponse(remoteRow);
        if (!local) {
            await categoryRepo.insertFromServer(parsedRow);
        } else if (!local.isSynced) {
            await categoryRepo.overwriteFromServer(parsedRow.id, parsedRow);
        }
    }
}

export const runSync = async () => {
    let lastSyncedAt = await getLastSyncedAt();

    await pushCategories();
    await pushTasks();

    await fetchRemoteCategory(lastSyncedAt);
    await fetchRemoteTasks(lastSyncedAt);

    await setLastSyncedAt(Date.now());
}