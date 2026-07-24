import { CategoryPayload, ICategory } from '@/types';
import { category } from '@/repositories/category';
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

interface CategoryState {
    items: ICategory[];
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
    error: string | null;
}

const initialState: CategoryState = {
    items: [],
    status: 'idle',
    error: null,
};


export const getAllCategories = createAsyncThunk("categories/getAllCategories", async (_, { rejectWithValue }) => {
    try {
        return await category.get();
    } catch (err) {
        console.error('error in getting categories: ', err);
        rejectWithValue("error in getting categories");
    }
});

export const createCategory = createAsyncThunk("categories/createCategory", async (payload: CategoryPayload, { rejectWithValue }) => {
    try {
        return await category.create(payload);
    } catch (err) {
        console.error('error in creating category: ', err);
        rejectWithValue("error in creating category");
    }
});

export const renameCategory = createAsyncThunk(
    "categories/renameCategory",
    async (
        payload: { id: string, newName: string },
        { rejectWithValue }
    ) => {
        try {
            const updated = await category.rename(payload);
            // console.log("info updated: ", updated);
            return updated;
        } catch (err) {
            console.error('error in renaming category: ', err);
            rejectWithValue("error in renaming category");
        }
    });

export const deleteCategory = createAsyncThunk(
    "categories/deleteCategory",
    async (payload: { id: string }, { rejectWithValue }) => {
        try {
            await category.softDelete(payload);
            // console.log("info updated: ", updated);
            return payload;
        } catch (err) {
            console.error('error in delete category: ', err);
            rejectWithValue("error in delete category");
        }
    });

const categorySlice = createSlice({
    name: 'categories',
    initialState,
    reducers: {
    },
    extraReducers: (builder) => {
        builder
            .addCase(getAllCategories.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(getAllCategories.fulfilled, (state, action: PayloadAction<ICategory[]>) => {
                state.items = action.payload;
                state.status = 'succeeded';
            })
            .addCase(getAllCategories.rejected, (state, action) => {
                state.error = action.payload as string;
                state.status = 'failed';
            })

        builder
            .addCase(createCategory.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(createCategory.fulfilled, (state, action: PayloadAction<ICategory>) => {
                state.items = [action.payload, ...state.items];
                state.status = 'succeeded';
            })
            .addCase(createCategory.rejected, (state, action) => {
                state.error = action.payload as string;
                state.status = 'failed';
            })

        builder
            .addCase(renameCategory.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(renameCategory.fulfilled, (state, action: PayloadAction<ICategory>) => {
                let category = state.items.find(item => item.id === action.payload.id);
                if (category) {
                    category.name = action.payload.name;
                }
                state.status = 'succeeded';
            })
            .addCase(renameCategory.rejected, (state, action) => {
                state.error = action.payload as string;
                state.status = 'failed';
            })

        builder
            .addCase(deleteCategory.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(deleteCategory.fulfilled, (state, action: PayloadAction<{ id: string }>) => {
                state.items = state.items.filter(item => item.id !== action.payload.id);
                state.status = 'succeeded';
            })
            .addCase(deleteCategory.rejected, (state, action) => {
                state.error = action.payload as string;
                state.status = 'failed';
            })
    },

});

export const selectCategories = (store: any): ICategory[] => store.categories.items;
export const selectCategoriesError = (store: any) => store.categories.error;
export const selectCategoriesStatus = (store: any) => store.categories.status;

export default categorySlice.reducer;
