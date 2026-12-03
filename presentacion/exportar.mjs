// Genera pitch_gimnastia.pptx a partir de index.html: una captura 1920×1080 por diapositiva + notas del orador.
// Uso: npm run exportar (necesita Edge o Chrome; define CHROME=ruta si no lo encuentra).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import JSZip from "jszip";
import PptxGenJS from "pptxgenjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
const navegador = [process.env.CHROME, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => p && fs.existsSync(p));
if (!navegador) throw new Error("No encuentro Edge ni Chrome: define la variable CHROME con su ruta.");

const texto = (s) => s.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const slides = [...html.matchAll(/<section class="slide[^"]*" data-titulo="([^"]+)"[\s\S]*?<aside class="notas">([\s\S]*?)<\/aside>/g)]
  .map(([, titulo, notas]) => ({ titulo, notas: texto(notas) }));
if (!slides.length) throw new Error("No se han encontrado diapositivas en index.html");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pitch-"));
const url = pathToFileURL(path.join(dir, "index.html")).href;
const pres = new PptxGenJS();
pres.layout = "LAYOUT_16x9";
pres.title = "GimnastIA · Pitch AI Boost";
const video = path.join(dir, "demo.mp4");

slides.forEach(({ titulo, notas }, i) => {
  const png = path.join(tmp, `s${i + 1}.png`);
  execFileSync(navegador, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--window-size=1920,1080", "--virtual-time-budget=6000", `--screenshot=${png}`, `${url}?estatico#${i + 1}`], { stdio: "ignore" });
  if (!fs.existsSync(png)) throw new Error(`No se pudo capturar la diapositiva ${i + 1}`);
  const s = pres.addSlide();
  s.addImage({ path: png, x: 0, y: 0, w: 10, h: 5.625, altText: titulo });
  if (titulo === "Así funciona" && fs.existsSync(video)) {
    // mismo hueco que el marco del vídeo en el HTML (1280×720 centrado, a 337 px del borde superior)
    s.addMedia({ type: "video", path: video, x: 320 / 192, y: 337 / 192, w: 1280 / 192, h: 720 / 192 });
  }
  s.addNotes(notas);
});

const salida = path.join(dir, "pitch_gimnastia.pptx");
// sin entradas de carpeta en el ZIP: algunos servicios en la nube no abren el archivo con ellas
const origen = await JSZip.loadAsync(await pres.write({ outputType: "nodebuffer" }));
const zip = new JSZip(); // zip.remove() de una carpeta borra también su contenido: se copian solo los archivos
for (const f of Object.values(origen.files)) if (!f.dir) zip.file(f.name, await f.async("nodebuffer"), { createFolders: false });
fs.writeFileSync(salida, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${slides.length} diapositivas → ${salida}`);
