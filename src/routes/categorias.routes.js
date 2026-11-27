import express from "express";
import { db } from "../db.js";
import { verificarToken } from "../middlewares/auth.middleware.js";
import { nombreValido } from "../validaciones.js";

export const categoriasRouter = express.Router();

// GET /categorias
categoriasRouter.get("/", async function (req, res) {
    try {
        const resultado = await db.query("SELECT * FROM categorias");
        res.status(200).json(resultado[0]);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// POST /categorias  (requiere token)
categoriasRouter.post("/", verificarToken, async function (req, res) {
    try {
        const nombre = req.body.nombre;

        if (!nombreValido(nombre)) {
            return res.status(400).json({ error: "Nombre no válido" });
        }

        const resultado = await db.query(
            "INSERT INTO categorias (nombre) VALUES (?)",
            [nombre]
        );

        res.status(201).json({ id: resultado[0].insertId, nombre: nombre });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ error: "Esa categoría ya existe" });
        }
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});
