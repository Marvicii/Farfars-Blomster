import { EntitySchema } from "typeorm";

export const ProductSchema = new EntitySchema({
  name: "Product",
  tableName: "products",
  columns: {
    id: {
      primary: true,
      type: "int",
      generated: true
    },
    name: {
      type: "varchar",
      length: 255,
      nullable: false
    },
    description: {
      type: "text",
      nullable: true
    },
    max_price: {
      type: "numeric",
      precision: 10,
      scale: 2,
      nullable: false
    },
    min_price: {
      type: "numeric",
      precision: 10,
      scale: 2,
      nullable: false
    },
    added_product: {
      type: "int",
      array: true,
      default: "'{}'",
      nullable: true
    },
    created_at: {
      type: "timestamp",
      createDate: true,
      default: "CURRENT_TIMESTAMP"
    }
  }
});
