/* =====================================================
   Options shared by every model.

   - strict: false   -> extra fields sent by the website are also saved
   - timestamps      -> adds createdOn / updatedOn automatically
   - toJSON          -> hides MongoDB's own _id and __v fields, so the
                        website only sees its own "id" field
===================================================== */
export const baseOptions = {
  strict: false,
  timestamps: { createdAt: "createdOn", updatedAt: "updatedOn" },
  toJSON: {
    transform: (doc, ret) => {
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
};
