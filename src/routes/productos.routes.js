import express from "express";
import { db } from "../db.js";
import { verificarToken, soloAdmin } from "../middlewares/auth.middleware.js";
import { nombreValido, numeroValido } from "../validaciones.js";

export const productosRouter = express.Router();

// GET /productos  (opcional: ?max=50000)
productosRouter.get("/", async function (req, res) {
    try {
        const max = req.query.max;

        if (max === undefined) {
            const resultado = await db.query("SELECT * FROM productos");
            return res.status(200).json(resultado[0]);
        }

        if (isNaN(Number(max))) {
            return res.status(400).json({ error: "max debe ser un número" });
        }

        const resultado = await db.query(
            "SELECT * FROM productos WHERE precio <= ?",
            [Number(max)]
        );
        res.status(200).json(resultado[0]);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// GET /productos/:id
productosRouter.get("/:id", async function (req, res) {
    try {
        const id = Number(req.params.id);

        const resultado = await db.query(
            "SELECT * FROM productos WHERE id = ?",
            [id]
        );
        const filas = resultado[0];

        if (filas.length === 0) {
            return res.status(404).json({ error: "No existe" });
        }
        res.status(200).json(filas[0]);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// POST /productos  (requiere token)
productosRouter.post("/", verificarToken, async function (req, res) {
    try {
        const nombre = req.body.nombre;
        const precio = req.body.precio;

        if (!nombreValido(nombre) || !numeroValido(precio)) {
            return res.status(400).json({ error: "Faltan datos o no son válidos" });
        }

        const resultado = await db.query(
            "INSERT INTO productos (nombre, precio, stock) VALUES (?, ?, 0)",
            [nombre, precio]
        );

        const nuevo = {
            id: resultado[0].insertId,
            nombre: nombre,
            precio: precio,
            stock: 0
        };
        res.status(201).json(nuevo);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// PUT /productos/:id  (requiere token, reemplaza todo el producto)
productosRouter.put("/:id", verificarToken, async function (req, res) {
    try {
        const id = Number(req.params.id);
        const nombre = req.body.nombre;
        const precio = req.body.precio;
        const stock = req.body.stock;

        const existe = await db.query(
            "SELECT * FROM productos WHERE id = ?",
            [id]
        );
        if (existe[0].length === 0) {
            return res.status(404).json({ error: "No existe" });
        }

        if (!nombreValido(nombre) || !numeroValido(precio) || !numeroValido(stock)) {
            return res.status(400).json({ error: "Faltan datos o no son válidos" });
        }

        await db.query(
            "UPDATE productos SET nombre = ?, precio = ?, stock = ? WHERE id = ?",
            [nombre, precio, stock, id]
        );

        res.status(200).json({ id: id, nombre: nombre, precio: precio, stock: stock });
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// PATCH /productos/:id  (requiere token, cambia solo los campos enviados)
productosRouter.patch("/:id", verificarToken, async function (req, res) {
    try {
        const id = Number(req.params.id);
        const nombre = req.body.nombre;
        const precio = req.body.precio;
        const stock = req.body.stock;

        const existe = await db.query(
            "SELECT * FROM productos WHERE id = ?",
            [id]
        );
        if (existe[0].length === 0) {
            return res.status(404).json({ error: "No existe" });
        }

        if (nombre === undefined && precio === undefined && stock === undefined) {
            return res.status(400).json({ error: "No enviaste ningún campo" });
        }
        if (nombre !== undefined && !nombreValido(nombre)) {
            return res.status(400).json({ error: "Nombre no válido" });
        }
        if (precio !== undefined && !numeroValido(precio)) {
            return res.status(400).json({ error: "Precio no válido" });
        }
        if (stock !== undefined && !numeroValido(stock)) {
            return res.status(400).json({ error: "Stock no válido" });
        }

        // Partimos del producto que ya existe y cambiamos lo que llegó
        const producto = existe[0][0];
        if (nombre !== undefined) {
            producto.nombre = nombre;
        }
        if (precio !== undefined) {
            producto.precio = precio;
        }
        if (stock !== undefined) {
            producto.stock = stock;
        }

        await db.query(
            "UPDATE productos SET nombre = ?, precio = ?, stock = ? WHERE id = ?",
            [producto.nombre, producto.precio, producto.stock, id]
        );

        res.status(200).json(producto);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// DELETE /productos/:id  (requiere token y rol admin)
productosRouter.delete("/:id", verificarToken, soloAdmin, async function (req, res) {
    try {
        const id = Number(req.params.id);

        const resultado = await db.query(
            "DELETE FROM productos WHERE id = ?",
            [id]
        );

        if (resultado[0].affectedRows === 0) {
            return res.status(404).json({ error: "No existe" });
        }
        res.status(204).end();
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error en el servidor" });
    }
});
