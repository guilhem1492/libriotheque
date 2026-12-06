import { execFile } from "node:child_process";
import { readFile, rename, unlink, writeFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { join } from "node:path";

const execFileAsync = promisify(execFile);
const catalogUrl =
  "https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv.gz";
const outputPath = fileURLToPath(
  new URL("../public/books-fr.json", import.meta.url),
);
const temporaryPath = join(tmpdir(), `libriotheque-catalog-${process.pid}.gz`);
const curlCommand = process.platform === "win32" ? "curl.exe" : "curl";

function parseCsv(csvText) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  const text = csvText.replace(/^\uFEFF/, "");

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];

    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"') {
      quoted = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && text[index + 1] === "\n") {
        index += 1;
      }
      row.push(field);
      field = "";
      if (row.some((value) => value.length)) {
        rows.push(row);
      }
      row = [];
    } else {
      field += character;
    }
  }

  if (quoted) {
    throw new Error("The Gutenberg CSV contains an unclosed quoted field");
  }

  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

function parseAuthor(author) {
  let name = author.trim();
  let birth_year = null;
  let death_year = null;
  const dates = name.match(/,\s*(-?\d{1,4})?\s*-\s*(-?\d{1,4})?\s*$/);

  if (dates) {
    birth_year = dates[1] ? Number(dates[1]) : null;
    death_year = dates[2] ? Number(dates[2]) : null;
    name = name.slice(0, dates.index).trim();
  }

  const nameParts = name.split(",").map((part) => part.trim());
  if (nameParts.length === 2) {
    name = `${nameParts[1]} ${nameParts[0]}`;
  }

  return { name, birth_year, death_year };
}

function createBook(record, columns) {
  const id = Number(record[columns.id]);
  const authors = record[columns.authors]
    .split(";")
    .map((author) => author.trim())
    .filter(Boolean)
    .map(parseAuthor);
  const baseUrl = `https://www.gutenberg.org/ebooks/${id}`;

  return {
    id,
    title: record[columns.title].replace(/\s+/g, " ").trim(),
    authors,
    translators: [],
    formats: {
      "text/html": `${baseUrl}.html.images`,
      "application/epub+zip": `${baseUrl}.epub.images`,
      "application/x-mobipocket-ebook": `${baseUrl}.kindle.images`,
      "image/jpeg": `https://www.gutenberg.org/cache/epub/${id}/pg${id}.cover.medium.jpg`,
    },
  };
}

async function downloadCatalogCsv() {
  try {
    await execFileAsync(
      curlCommand,
      [
        "--silent",
        "--show-error",
        "--fail",
        "--location",
        "--connect-timeout",
        "20",
        "--max-time",
        "180",
        "--output",
        temporaryPath,
        catalogUrl,
      ],
      { timeout: 190000 },
    );

    const compressedCsv = await readFile(temporaryPath);
    return gunzipSync(compressedCsv).toString("utf8");
  } finally {
    await unlink(temporaryPath).catch((error) => {
      if (error.code !== "ENOENT") {
        throw error;
      }
    });
  }
}

async function updateCatalog() {
  const rows = parseCsv(await downloadCatalogCsv());
  const headers = rows.shift();
  const columns = {
    id: headers.indexOf("Text#"),
    type: headers.indexOf("Type"),
    title: headers.indexOf("Title"),
    language: headers.indexOf("Language"),
    authors: headers.indexOf("Authors"),
  };

  if (Object.values(columns).some((index) => index < 0)) {
    throw new Error("The Gutenberg CSV is missing required columns");
  }

  const books = rows
    .filter(
      (record) =>
        record[columns.type] === "Text" &&
        record[columns.language].split(/[;, ]+/).includes("fr") &&
        /^\d+$/.test(record[columns.id]) &&
        record[columns.title].trim(),
    )
    .map((record) => createBook(record, columns));

  if (!books.length) {
    throw new Error("The Gutenberg CSV contains no French text books");
  }

  const temporaryOutputPath = `${outputPath}.tmp`;
  await writeFile(
    temporaryOutputPath,
    `${JSON.stringify({ books }, null, 2)}\n`,
    "utf8",
  );
  await rename(temporaryOutputPath, outputPath);

  console.log(`Updated the catalog with ${books.length} French books.`);
}

updateCatalog().catch((error) => {
  console.error("Could not update the French book catalog:", error);
  process.exitCode = 1;
});
