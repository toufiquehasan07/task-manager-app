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
            deletePending: row.delete_pending
        }
    }

    create = async (payload: CategoryPayload) => {
        const newCategory = await db.write(async () => {
            return await db.get('categories').create((category: any) => {
                category.name = payload.name;
                category.is_synced = false;
                category.delete_pending = false;

                const now = Date.now();
                category.created_at = now;
                category.updated_at = now;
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

                const now = Date.now();
                // category.created_at = now;
                category.updated_at = now;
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

                const now = Date.now();
                // category.created_at = now;
                category.updated_at = now;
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
        const categories = await db.get('categories').query(
            Q.where('is_synced', false),
        ).fetch();
        return categories.map(this._parseCategory);
    }

    markSynced = async (id: string) => {
        await db.write(async () => {
            const category = await db.get('categories').find(id);
            return await category.update(() => {
                category.is_synced = true;

                const now = Date.now();
                // category.created_at = now;
                category.updated_at = now;
            });
        });
    }

    findById = async (id: string) => {
        try {
            // console.log("info id: ", id);
            const category = await db.get('categories').find(id);
            // console.log("info category: ", category);
            return this._parseCategory(category);
        } catch (err) {
            return null;
        }
    }

    overwriteFromServer = async (id: string, row: any) => {
        await db.write(async () => {
            const category = await db.get('categories').find(id);
            await category.update((c: any) => {
                c.name = row.name;
                c.created_at = row.created_at;
                c.updated_at = row.updated_at;
            });
        });
    }

    insertFromServer = async (payload: any) => {
        await db.write(async () => {
            return await db.get('categories').create((category: any) => {
                category.name = payload.name;
                category.is_synced = true;
                category.delete_pending = false;
                category.created_at = payload.createdAt;
                category.updated_at = payload.updatedAt;
            })
        });
    }

}

export const category = new Category();