  import mongoose from "mongoose";

  const messageSchema = new mongoose.Schema(
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
      content: { type: String, required: true },
      conversationId: String,
      isAI: { type: Boolean, required: true },
    },
    { timestamps: true }
  );

  messageSchema.index({ userId: 1, createdAt: 1 });

  const Message = mongoose.model("messages", messageSchema);

  export default Message;