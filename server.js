// server.js
import express from "express";
import cors from "cors";
import axios from "axios";
import { parse } from "csv-parse/sync";

const app = express();
app.use(cors());
app.use(express.static("public")); // Servirá /public/index.html

// Función para consultar exoplanetas
async function queryExoplanets({ yearMin = 2015, limit = 20 }) {
  const fields = [
    "pl_name",
    "hostname",
    "disc_year",
    "discoverymethod",
    "pl_orbper",
    "pl_rade",
    "pl_bmasse",
    "pl_eqt",
    "sy_dist",
    "sy_snum",
    "sy_pnum",
    "ra",
    "dec",
  ].join(", ");

  const adql = `
    SELECT TOP ${Number(limit)} ${fields}
    FROM pscomppars
    WHERE disc_year > ${Number(yearMin)}
    ORDER BY disc_year ASC
  `;

  const url =
    "https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=" +
    encodeURIComponent(adql) +
    "&format=csv";

  const resp = await axios.get(url);
  const records = parse(resp.data, { columns: true, skip_empty_lines: true });

  return records.map((r) => ({
    ...r,
    disc_year: r.disc_year ? Number(r.disc_year) : null,
    pl_orbper: r.pl_orbper ? Number(r.pl_orbper) : null,
    pl_rade: r.pl_rade ? Number(r.pl_rade) : null,
    pl_bmasse: r.pl_bmasse ? Number(r.pl_bmasse) : null,
    pl_eqt: r.pl_eqt ? Number(r.pl_eqt) : null,
    sy_dist: r.sy_dist ? Number(r.sy_dist) : null,
    sy_snum: r.sy_snum ? Number(r.sy_snum) : null,
    sy_pnum: r.sy_pnum ? Number(r.sy_pnum) : null,
    ra: r.ra ? Number(r.ra) : null,
    dec: r.dec ? Number(r.dec) : null,
  }));
}

// Endpoint API
app.get("/api/exoplanets", async (req, res) => {
  try {
    const yearMin = req.query.yearMin ?? 2015;
    const limit = req.query.limit ?? 20;
    const data = await queryExoplanets({ yearMin, limit });
    res.json({ count: data.length, items: data });
  } catch (e) {
    console.error(e?.response?.data || e.message);
    res.status(500).json({ error: "Failed to fetch exoplanets" });
  }
});

// Servir la app
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor listo en http://localhost:${PORT}`);
  console.log(
    `Abre / en el navegador para ver la tabla (sirve public/index.html).`
  );
});
