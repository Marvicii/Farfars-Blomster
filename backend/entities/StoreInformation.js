import { EntitySchema } from "typeorm";

export const StoreInformationSchema = new EntitySchema({
  name: "StoreInformation",
  tableName: "store_info",
  columns: {
    id: { primary: true, type: "int", generated: true },
    store_name: {
      type: "varchar",
      length: 255,
      nullable: false,
      default: "Farfars Blomster",
    },
    phone: { type: "varchar", length: 50, nullable: true },
    email: { type: "varchar", length: 255, nullable: true },
    address: { type: "text", nullable: true },
    city: { type: "varchar", length: 100, nullable: true },
    postal_code: { type: "varchar", length: 20, nullable: true },
    country: {
      type: "varchar",
      length: 100,
      nullable: true,
      default: "Danmark",
    },
    cvr: { type: "varchar", length: 50, nullable: true },
    opening_hours: { type: "jsonb", nullable: true, default: "'{}'" },
    facebook_url: { type: "text", nullable: true },
    instagram_url: { type: "text", nullable: true },
    description: { type: "text", nullable: true },
    store_image_url: { type: "text", nullable: true },
    updated_at: { type: "timestamp", default: "CURRENT_TIMESTAMP" },
  },
});
