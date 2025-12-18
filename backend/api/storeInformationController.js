import express from "express";
import { AppDataSource } from "../db/typeorm.js";

const router = express.Router();

// get opening hours and store information
router.get("/basic", async (req, res) => {
  try {
    const storeInfo = await AppDataSource.getRepository(
      "StoreInformation"
    ).find({
      select: [
        "store_name",
        "description",
        "address",
        "city",
        "postal_code",
        "country",
      ],
    });
    res.json(storeInfo);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch store information" });
  }
});

// get opening hours and store information
router.get("/contact-and-opening-hours", async (req, res) => {
  try {
    const storeInfo = await AppDataSource.getRepository(
      "StoreInformation"
    ).find({
      select: ["phone", "email", "address", "opening_hours"],
    });
    res.json(storeInfo);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch store information" });
  }
});

// social medias
router.get("/social-medias", async (req, res) => {
  try {
    const socialMedias = await AppDataSource.getRepository(
      "StoreInformation"
    ).find({
      select: ["facebook_url", "instagram_url"],
    });
    res.json(socialMedias);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch social medias" });
  }
});

export default router;
