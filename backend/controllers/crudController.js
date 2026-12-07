/* =====================================================
   CRUD CONTROLLER
   The same 5 actions work for every collection
   (campaigns, events, donations, volunteers, users,
   messages, activity). Each route file passes in its
   own Mongoose model.

   GET    /api/<name>        -> getAll      (list everything)
   PUT    /api/<name>        -> replaceAll  (save the whole list - only used
                                             to fill an empty database)
   POST   /api/<name>        -> createOne   (add one record)
   PUT    /api/<name>/:id    -> updateOne   (change one record)
   DELETE /api/<name>/:id    -> deleteOne   (remove one record)
===================================================== */

// List every record (newest first).
export const getAll = (Model) => async (req, res) => {
  try {
    const items = await Model.find().sort({ createdOn: -1, _id: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Replace the whole collection with the list sent by the website.
// The website keeps its data in the browser and sends the full list
// after every change, so this keeps MongoDB the same as the browser.
export const replaceAll = (Model) => async (req, res) => {
  try {
    const list = Array.isArray(req.body) ? req.body : [];

    await Model.deleteMany({});
    if (list.length > 0) {
      // remove fields MongoDB creates itself, then insert
      const clean = list.map(({ _id, __v, ...item }) => ({ ...item, id: String(item.id) }));
      // insert from last to first, so "newest first" gives back the same order
      await Model.insertMany(clean.reverse(), { ordered: false });
    }

    res.json({ saved: list.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add one record. (If a record with the same id already exists, it is updated instead.)
export const createOne = (Model) => async (req, res) => {
  try {
    const { _id, __v, ...data } = req.body || {};
    const id = String(data.id || Date.now());
    const existing = await Model.findOne({ id });
    const item = existing
      ? await Model.findOneAndUpdate({ id }, { ...data, id }, { new: true, runValidators: true })
      : await Model.create({ ...data, id }); // create() checks required fields
    res.status(201).json(item);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Change one record (found by its "id" field). Creates it if it is missing.
export const updateOne = (Model) => async (req, res) => {
  try {
    const { _id, __v, ...data } = req.body;
    const item = await Model.findOneAndUpdate(
      { id: req.params.id },
      { ...data, id: req.params.id },
      { new: true, upsert: true, runValidators: true },
    );
    res.json(item);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Remove one record.
export const deleteOne = (Model) => async (req, res) => {
  try {
    const item = await Model.findOneAndDelete({ id: req.params.id });
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json({ deleted: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
