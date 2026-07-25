import { Model } from "@nozbe/watermelondb";
import { date, field, readonly, relation } from '@nozbe/watermelondb/decorators';

class Task extends Model {
    static table = "tasks";

    static associations = {
        categories: {
            type: "belongs_to",
            key: "category_id"
        }
    }

    @field("title") title!: string;
    @field('description') description!: string;
    @field('priority') priority!: 'low' | 'medium' | 'high';
    @field('status') status!: 'open' | 'done';
    @field('due_date') due_date!: string;
    @field('category_id') category_id!: string;
    @field("starred") starred!: boolean;
    @field('is_synced') is_synced!: boolean;
    @field('delete_pending') delete_pending!: boolean;
    @field("created_at") created_at!: number;
    @field("updated_at") updated_at!: number;

    @relation("categories", "category_id") category: any

    async getCategoryName(): Promise<string | null> {
        const categoryRecord = await this.category.fetch();
        return categoryRecord ? categoryRecord.name : null;
    }
}

export default Task;