import { Model } from "@nozbe/watermelondb";
import { field, readonly } from "@nozbe/watermelondb/decorators";

class Category extends Model {
    static table = "categories";
    static associations = {
        tasks: {
            type: "has_many",
            foreignKey: "category_id"
        }
    };

    @field("name") name!: string;
    @field("is_synced") is_synced!: boolean;
    @field("delete_pending") delete_pending!: boolean;

    @readonly @field("created_at") created_at!: number;
    @readonly @field("updated_at") updated_at!: number;
}

export default Category;