import db from '@/db/index';
import { ICategory, CategoryPayload } from '@/types';
import { Q } from '@nozbe/watermelondb';

class Category {
    _parseCategory = (row: any): ICategory => {
        return {
            id: row.id,
            name: row.name,
            isSynced: row.is_synced,
            updatedAt: row.updated_at,
            createdAt: row.created_at,
        }
    }

    create = async (payload: CategoryPayload) => {
        const newCategory = await db.write(async () => {
            return await db.get('categories').create((category: any) => {
                category.name = payload.name;
                category.is_synced = false;
                category.delete_pending = false;
            })
        });

        return this._parseCategory(newCategory);
    }

    rename = async (payload: {
        id: string,
        newName: string
    }) => {
        const updatedCategory = await db.write(async () => {
            const category = await db.get('categories').find(payload.id);
            return await category.update(() => {
                category.name = payload.newName;
            });

        });

        return this._parseCategory(updatedCategory);
    }

    softDelete = async (payload: {
        id: string
    }) => {
        await db.write(async () => {
            const category = await db.get('categories').find(payload.id);
            return await category.update(() => {
                category.delete_pending = true;
            });
        });

    }

    delete = async (payload: {
        id: string
    }) => {
        await db.write(async () => {
            const category = await db.get('categories').find(payload.id);
            await category.destroyPermanently();
        });
    }

    get = async (): Promise<ICategory[]> => {
        const categories = await db.get('categories').query(Q.where('delete_pending', false)).fetch();
        return categories.map(this._parseCategory);
    }

    getUnsynced = async (): Promise<ICategory[]> => {
        const categories = await db.get('categories').query(Q.where('is_synced', false)).fetch();
        return categories.map(this._parseCategory);
    }

    markSynced = async (id: string) => {
        await db.write(async () => {
            const category = await db.get('categories').find(id);
            return await category.update(() => {
                category.is_synced = true;
            });
        });
    }
}

export const category = new Category();