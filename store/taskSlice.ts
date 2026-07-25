import { TasksFilterOptions, Task, CreateTaskPayload, UpdateStatusPayload, Status, UpdateStarredPayload, UpdateTaskPayload } from '@/types';
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { task } from '@/repositories/task';

interface TaskState {
    items: Task[];
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
    error: string | null;
    pending: Task[],
    pendingCount: number
}

const initialState: TaskState = {
    items: [],
    status: 'idle',
    error: null,
    pending: [],
    pendingCount: 0
};


export const getAllTasks = createAsyncThunk(
    "tasks/getAllTasks",
    async (payload: TasksFilterOptions, { rejectWithValue }) => {
        try {
            return await task.get(payload);
        } catch (err) {
            console.error('error in getting tasks: ', err);
            rejectWithValue("error in getting tasks");
        }
    });

export const createTask = createAsyncThunk(
    "tasks/createTask",
    async (payload: CreateTaskPayload, { rejectWithValue }) => {
        try {
            const newTask = await task.create(payload);
            // console.log("info new task: ", newTask)
            return newTask;
        } catch (err) {
            console.error('error in creating tasks: ', err);
            rejectWithValue("error in creating tasks");
        }
    });

export const toggleStatus = createAsyncThunk(
    "tasks/toggleStatus",
    async (payload: UpdateStatusPayload, { rejectWithValue }) => {
        try {
            return await task.updateStatus(payload);
        } catch (err) {
            console.error('error to toggle tasks status: ', err);
            rejectWithValue("error to toggle tasks status");
        }
    });

export const toggleStarred = createAsyncThunk(
    "tasks/toggleStarred",
    async (payload: UpdateStarredPayload, { rejectWithValue }) => {
        try {
            return await task.toggleStarred(payload);
        } catch (err) {
            console.error('error to toggle starred status: ', err);
            rejectWithValue("error to toggle starred status");
        }
    });

export const deleteTask = createAsyncThunk(
    "tasks/deleteTask",
    async (id: string, { rejectWithValue }) => {
        try {
            await task.softDelete(id);
            return {
                id
            }
        } catch (err) {
            console.error('error to delete task: ', err);
            rejectWithValue("error to delete task");
        }
    });

export const getPendingTasks = createAsyncThunk(
    "tasks/getPendingTasks",
    async (_, { rejectWithValue }) => {
        try {
            return await task.pending();
        } catch (err) {
            console.error('error in getting pending tasks: ', err);
            rejectWithValue("error in getting pending tasks");
        }
    });

export const updateTask = createAsyncThunk(
    "tasks/updateTask",
    async (payload: UpdateTaskPayload, { rejectWithValue }) => {
        try {
            return await task.update(payload);
        } catch (err) {
            console.error('error in updating tasks: ', err);
            rejectWithValue("error in updating tasks");
        }
    });


const taskSlice = createSlice({
    name: 'tasks',
    initialState,
    reducers: {
    },
    extraReducers: (builder) => {
        builder
            .addCase(getAllTasks.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(getAllTasks.fulfilled, (state, action: PayloadAction<Task[]>) => {
                state.items = action.payload;
                state.status = 'succeeded';
            })
            .addCase(getAllTasks.rejected, (state, action) => {
                state.error = action.payload as string;
                state.status = 'failed';
            })

        builder
            .addCase(createTask.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(createTask.fulfilled, (state, action: PayloadAction<Task>) => {
                // console.log("info updated: ", [action.payload, ...state.items]);
                state.items = [action.payload, ...state.items];
                state.status = 'succeeded';
            })
            .addCase(createTask.rejected, (state, action) => {
                state.error = action.payload as string;
                state.status = 'failed';
            })

        builder
            .addCase(toggleStatus.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(toggleStatus.fulfilled, (state, action: PayloadAction<{ id: string, status: Status }>) => {
                const task = state.items.find(item => item.id === action.payload.id);
                if (task) {
                    task.status = action.payload.status;
                }
                state.status = 'succeeded';
            })
            .addCase(toggleStatus.rejected, (state, action) => {
                state.error = action.payload as string;
                state.status = 'failed';
            })

        builder
            .addCase(toggleStarred.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(toggleStarred.fulfilled, (state, action: PayloadAction<{ id: string, starred: boolean }>) => {
                const task = state.items.find(item => item.id === action.payload.id);
                if (task) {
                    task.starred = action.payload.starred;
                }
                state.status = 'succeeded';
            })
            .addCase(toggleStarred.rejected, (state, action) => {
                state.error = action.payload as string;
                state.status = 'failed';
            })

        builder
            .addCase(deleteTask.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(deleteTask.fulfilled, (state, action: PayloadAction<{ id: string }>) => {
                state.items = state.items.filter(item => item.id !== action.payload.id);
                state.status = 'succeeded';
            })
            .addCase(deleteTask.rejected, (state, action) => {
                state.error = action.payload as string;
                state.status = 'failed';
            })

        builder
            .addCase(getPendingTasks.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(getPendingTasks.fulfilled, (state, action: PayloadAction<Task[]>) => {
                state.pending = action.payload;
                state.pendingCount = action.payload.length;
                state.status = 'succeeded';
            })
            .addCase(getPendingTasks.rejected, (state, action) => {
                state.error = action.payload as string;
                state.status = 'failed';
            })

        builder
            .addCase(updateTask.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(updateTask.fulfilled, (state, action: PayloadAction<UpdateTaskPayload>) => {
                const task = state.items.find(item => item.id === action.payload.id);
                if (task) {
                    Object.assign(task, action.payload);
                }
            })
            .addCase(updateTask.rejected, (state, action) => {
                state.error = action.payload as string;
                state.status = 'failed';
            })
    },


});

export const selectTasks = ((store: any): Task[] => store.tasks.items);
export const selectError = ((store: any) => store.tasks.error);
export const selectStatus = ((store: any) => store.tasks.status);
export const selectPendingTasks = ((store: any) => store.tasks.pending);
export const selectPendingCount = ((store: any) => store.tasks.pendingCount);

export default taskSlice.reducer;
