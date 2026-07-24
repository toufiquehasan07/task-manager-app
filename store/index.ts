import { configureStore } from '@reduxjs/toolkit';
import taskReducer from '@/store/taskSlice';
import categoryReducer from '@/store/categorySlice';


export const store = configureStore({
    reducer: {
        tasks: taskReducer,
        categories: categoryReducer
    }
});
