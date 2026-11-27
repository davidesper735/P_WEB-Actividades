import express from "express";
import { authRouter } from "./routes/auth.routes.js";
import { productosRouter } from "./routes/productos.routes.js";
import { categoriasRouter } from "./routes/categorias.routes.js";

const app = express();
app.set("json spaces", 2);
app.use(express.json());

// Solo se entrega la carpeta public (el .env y el servidor quedan fuera)
app.use(express.static("public"));

// server.js solo conecta las piezas
app.use(authRouter);
app.use("/productos", productosRouter);
app.use("/categorias", categoriasRouter);

app.listen(3000, function () {
    console.log("Servidor listo en http://localhost:3000");
});
