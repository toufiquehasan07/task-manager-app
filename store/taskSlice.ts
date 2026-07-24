import { Task } from '@/types';
import { createSlice } from '@reduxjs/toolkit';

interface TaskState {
    items: Task[];
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
    error: string | null;
}

const initialState: TaskState = {
    items: [],
    status: 'idle',
    error: null,
};

const taskSlice = createSlice({
    name: 'tasks',
    initialState,
    reducers: {
    },
    extraReducers: (builder) => {

    },
});

export default taskSlice.reducer;
