import axios from "axios";
import { parse } from "csv-parse/sync";
import fs from "fs";

async function getExoplanets() {
  try {
    const query = `
      select top 20 
        pl_name, hostname, disc_year, discoverymethod,
        pl_orbper, pl_rade, pl_bmasse, pl_eqt,
        sy_dist, sy_snum, sy_pnum
      from pscomppars
      where disc_year > 2015
      order by disc_year asc
    `;

    const url =
      "https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=" +
      encodeURIComponent(query) +
      "&format=csv";

    const response = await axios.get(url);

    const records = parse(response.data, {
      columns: true,
      skip_empty_lines: true,
    });

    console.log("20 Exoplanetas descubiertos después de 2015:");
    console.log(records);

    // Opcional: guardarlos en un archivo JSON
    fs.writeFileSync(
      "exoplanets_2015plus.json",
      JSON.stringify(records, null, 2)
    );
    console.log("Archivo exoplanets_2015plus.json guardado!");
  } catch (error) {
    console.error("Error:", error.message);
    if (error.response) {
      console.error("Respuesta del servidor:", error.response.data);
    }
  }
}

getExoplanets();
