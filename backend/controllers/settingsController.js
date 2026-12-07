/* =====================================================
   SETTINGS CONTROLLER
   Settings are one single document, not a list.
===================================================== */
import Setting from "../models/Setting.js";

// GET /api/settings
export const getSettings = async (req, res) => {
  try {
    const settings = await Setting.findOne({ key: "main" });
    if (!settings) return res.json({});

    const { key, createdOn, updatedOn, ...rest } = settings.toJSON();
    res.json(rest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/settings
export const saveSettings = async (req, res) => {
  try {
    const settings = await Setting.findOneAndUpdate(
      { key: "main" },
      { ...req.body, key: "main" },
      { new: true, upsert: true },
    );
    res.json(settings);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
