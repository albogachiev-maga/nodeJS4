import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Укажите название проекта!"],
        trim: true
    },
    description: {
        type: String,
        required: [true, "Укажите описание проекта!"],
        trim: true
    },
    images: {
        type: [String],
        default: []
    },
    city: {
        type: String,
        required: [true, "Укажите город проекта!"],
        trim: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Укажите автора проекта!"]
    }
}, {
    timestamps: true
});

export default mongoose.model("Project", projectSchema);
