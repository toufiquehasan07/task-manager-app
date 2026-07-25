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
    @readonly @date("created_at") created_at!: Date;
    @readonly @date("updated_at") updated_at!: Date;

    @relation("categories", "category_id") category: any
}

export default Task;