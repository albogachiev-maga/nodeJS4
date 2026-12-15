import mongoose from "mongoose";

export default async () => {
    try {
        await mongoose.connect("mongodb://localhost:27017/volunteer_platform");
        console.log("Успешное подключение к MongoDB (Платформа для волонтёров)");
    } catch (err) {
        console.log("Ошибка при подключении к MongoDB", err.message);
        process.exit(1);
    }
}
