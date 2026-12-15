import express from "express";

const PORT = 4000;

const app = express();
app.use(express.json());

app.listen(PORT, () => {
    console.log("Сервер успешно запущен на порту: " + PORT);
})