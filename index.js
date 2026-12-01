
const express = require('express');
const mysql = require('mysql2');

const app = express();

app.use("/css", express.static(__dirname + "/css"));
app.use("/img", express.static(__dirname + "/img"));
app.use("/js", express.static(__dirname + "/js"));

app.set("view engine", "ejs");
app.set("views", __dirname + "/views");

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// CONEXIÓN MYSQL RAILWAY
const conexion = mysql.createConnection({
    host: process.env.MYSQLHOST,
    port: Number(process.env.MYSQLPORT),
    database: process.env.MYSQLDATABASE,
    user: process.env.MYSQLUSER,
    password: process.env.MYSQLPASSWORD
});

conexion.connect((error) => {
    if (error) {
        console.error("Error de conexión MySQL:", error.message);
    } else {
        console.log("Conexión MySQL establecida correctamente");
    }
});

// PÁGINA PRINCIPAL
app.get('/', function(req, res) {
    res.sendFile(__dirname + '/index.html');
});

// MOSTRAR ALUMNOS
app.get('/usuarios', function(req, res) {

    conexion.query("SELECT * FROM info", function(error, resultados) {

        if (error) {
            console.error("Error consultando alumnos:", error.message);
            return res.status(500).send("Error al consultar alumnos");
        }

        res.render("alumnos", {
            usuarios: resultados
        });
    });
});

// REGISTRAR MENSAJES
app.post('/validar', function(req, res) {

    const { nombres, celular, correo, mensaje } = req.body;

    const sql = `
        INSERT INTO mensaje (nombres, celular, correo, mensaje)
        VALUES (?, ?, ?, ?)
    `;

    conexion.query(sql, [nombres, celular, correo, mensaje], function(error) {

        if (error) {
            console.error("Error al registrar mensaje:", error.message);
            return res.status(500).send("Error al registrar mensaje");
        }

        res.send(`
            <script>
                alert("Datos enviados correctamente");
                window.location.href="/";
            </script>
        `);
    });
});

// REGISTRAR ALUMNOS
app.post('/valores', function(req, res) {

    const { dni, nombres, correo, celular } = req.body;

    const sql = `
        INSERT INTO info (dni, nombres, correo, celular)
        VALUES (?, ?, ?, ?)
    `;

    conexion.query(sql, [dni, nombres, correo, celular], function(error) {

        if (error) {
            console.error("Error al registrar alumno:", error.message);
            return res.status(500).send("Error al registrar alumno");
        }

        res.redirect("/usuarios");
    });
});

// INICIAR SERVIDOR
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor Node.js ejecutándose en puerto ${PORT}`);
});
