import { EntitySchema } from "typeorm";

export const ProductSchema = new EntitySchema({
  name: "Product",
  tableName: "products",
  columns: {
    id: {
      primary: true,
      type: "int",
      generated: true,
    },
    name: {
      type: "varchar",
      length: 255,
      nullable: false,
    },
    description: {
      type: "text",
      nullable: true,
    },
    price_points: {
      type: "int",
      array: true,
      default: "'{}'",
      nullable: true,
    },
    events: {
      type: "int",
      array: true,
      default: "'{}'",
      nullable: true,
    },
    added_product: {
      type: "int",
      array: true,
      default: "'{}'",
      nullable: true,
    },
    created_at: {
      type: "timestamp",
      createDate: true,
      default: "CURRENT_TIMESTAMP",
    },
    thumbnail_url: {
      type: "int",
      array: true,
      default: "'{}'",
      nullable: false,
    },
    image_urls: {
      type: "int",
      array: true,
      default: "'{}'",
      nullable: true,
    },
  },
});
