export type Priority = 'low' | 'medium' | 'high';
export type Status = 'open' | 'done';


export interface TasksFilterOptions {
    queries?: { key: string, value: string }[],
    sortBy?: "created_at" | "due_date"
}

export interface CreateTaskPayload {
    title: string;
    description: string;
    categoryId: string;
    priority: 'low' | 'medium' | 'high';
    dueDate: string;
    starred?: boolean;
    status?: Status
}

export interface UpdateTaskPayload extends CreateTaskPayload {
    id: string
}

export interface UpdateStatusPayload {
    id: string,
    newStatus: Status
}

export interface UpdateStarredPayload {
    id: string,
    starred: boolean
}

export interface Task {
    id: string;
    title: string;
    description: string;
    categoryId: string;
    favorite: boolean,
    status: Status;
    priority: Priority;
    dueDate: string;
    starred: boolean;
    createdAt: string;
}

export interface ICategory {
    id: string,
    name: string,
    isSynced: boolean,
    updatedAt: number,
    createdAt: number,
    deletePending: boolean,
}

export interface CategoryPayload {
    name: string,
}

