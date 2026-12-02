import type { Comida, Nutricion, UserProfile } from "./types.ts";

export const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

const MIN_KCAL = { mujer: 1200, hombre: 1500, otro: 1400 } as const;
export const DEFICIT_MAX = 0.2;

const RE_TCA = /anorexi|bulimi|atracon|vomit|purga|laxante|\btca\b|trastorno (de la conducta )?aliment|no quiero comer|dejar de comer/;
const RE_EMBARAZO = /embaraz|gestante|gestacion|lactancia/;
const RE_MEDICO = /diabet|insulin|renal|rinon|cardia|cardio(pat|vasc)|corazon|hipertens|tiroid|cancer|oncolog|crohn|higado|hepat|epilep|anemia|bariatric/;
const VACIO = /^(no|ningun[oa]?|nada|n\/a|-|sin .*)?\.?$/;

const imc = (u: UserProfile) => u.peso / (u.altura / 100) ** 2;

/** Si devuelve algún motivo, no se genera ningún número: se deriva a un profesional. */
export function motivosBloqueo(u: UserProfile): string[] {
  const texto = norm([u.lesiones, u.preferencias, u.otrasAlergias, u.condicionMedica].join(" | "));
  const m: string[] = [];
  if (u.edad < 18) m.push("Eres menor de 18 años.");
  if (u.embarazo || RE_EMBARAZO.test(texto)) m.push("Embarazo o lactancia.");
  if (!VACIO.test(norm(u.condicionMedica).trim()) || RE_MEDICO.test(texto)) m.push("Has indicado una condición médica.");
  if (u.relacionComida || RE_TCA.test(texto)) m.push("Tu relación con la comida merece un acompañamiento profesional.");
  if (imc(u) < 17.5 || imc(u) >= 40 || (imc(u) < 18.5 && u.objetivo === "perder grasa")) m.push("Tu peso y altura requieren una valoración individual.");
  return m;
}

/** Los números salen de aquí, nunca del modelo. */
export function objetivosNutricion(u: UserProfile) {
  const bmr = 10 * u.peso + 6.25 * u.altura - 5 * u.edad + { hombre: 5, mujer: -161, otro: -78 }[u.sexo];
  const mantenimiento = Math.round(bmr * (1.35 + 0.05 * u.dias));
  const factor = u.objetivo === "perder grasa" ? (imc(u) < 20 ? 1 : 0.85) : u.objetivo === "ganar músculo" ? 1.08 : 1;
  const suelo = Math.max(MIN_KCAL[u.sexo], bmr, mantenimiento * (1 - DEFICIT_MAX));
  const kcal = Math.ceil(Math.max(mantenimiento * factor, suelo) / 10) * 10;
  const pesoRef = Math.min(u.peso, 27 * (u.altura / 100) ** 2);
  const proteina = Math.round(pesoRef * (u.objetivo === "salud general" ? 1.4 : 1.8));
  const grasa = Math.round((kcal * 0.28) / 9);
  return { kcal, mantenimiento, proteina, grasa, carbos: Math.round((kcal - proteina * 4 - grasa * 9) / 4) };
}

const PALABRAS: Record<string, RegExp> = {
  gluten: /\b(pan|panes|panecillo|pasta|macarron|espagueti|trigo|avena|cebada|centeno|cuscus|seitan|harina|tostada|galleta|bulgur|cerveza|granola|muesli|wrap|fajita|espelta)/,
  "lácteos": /leche|yogur|queso|mantequilla|\bnata\b|kefir|requeson|skyr|\bwhey\b|suero|cuajada|mozzarella|parmesano|feta|lacte|ricotta|\bburrata|ghee/,
  huevo: /huevo|\bclaras?\b|mayonesa|merengue|tortilla (francesa|de (patata|huevo|claras|verdura|espinaca|calabacin))/,
  "frutos secos": /nuez|nueces|almendra|avellana|pistacho|anacardo|cacahuete|pinon|frutos secos|praline|macadamia|granola|muesli/,
  pescado: /salmon|atun|merluza|bacalao|sardina|trucha|lubina|dorada|caballa|boqueron|anchoa|pescado|rape\b|bonito/,
  marisco: /gamba|langostino|mejillon|calamar|pulpo|marisco|almeja|sepia|cangrejo|surimi/,
  soja: /soja|tofu|tempeh|edamame|\bmiso\b|texturizada/,
  legumbres: /lenteja|garbanzo|alubia|judia|hummus|guisante|\bhabas?\b|soja|tofu|tempeh|edamame|cacahuete|legumbre/,
};
const RE_CARNE = /pollo|pavo|ternera|cerdo|jamon|lomo|cordero|conejo|bacon|chorizo|carne|salchicha|gelatina/;

/** true si el texto contiene algo incompatible con las alergias o la dieta. */
export function incompatible(u: UserProfile, texto: string): boolean {
  const t = norm(texto);
  const choca = (a: string) => PALABRAS[a].test(a === "gluten" ? t.replace(/[^,|]*sin gluten[^,|]*/g, "") : t);
  if (u.alergias.some(choca)) return true;
  const otras = norm(u.otrasAlergias).split(/[,;/]| y /).map((x) => x.trim().replace(/(es|s)$/, "")).filter((x) => x.length >= 3);
  if (otras.some((o) => t.includes(o))) return true;
  if (u.dieta === "omnívora") return false;
  if (RE_CARNE.test(t) || choca("pescado") || choca("marisco")) return true;
  return u.dieta === "vegana" && (choca("lácteos") || choca("huevo") || /\bmiel\b/.test(t));
}

/** Menú de la IA: suficientes comidas (nada de ayunos), kcal dentro del objetivo y sin alérgenos. */
export function menuValido(u: UserProfile, menu: Comida[], kcal: number): boolean {
  const total = menu.reduce((s, c) => s + c.kcal, 0);
  return menu.length >= 3 && menu.length <= 6 && menu.every((c) => c.kcal >= 100 && !incompatible(u, `${c.plato} | ${c.ingredientes.join(" | ")}`))
    && Math.abs(total - kcal) <= kcal * 0.12;
}

type Ingrediente = [nombre: string, gramos: number, kcal100: number];
type Opcion = [plato: string, ingredientes: Ingrediente[]];
const MENUS: [comida: string, parte: number, opciones: Opcion[]][] = [
  ["Desayuno", 0.25, [
    ["Avena con yogur, plátano y nueces", [["copos de avena", 50, 370], ["yogur natural", 150, 60], ["plátano", 100, 89], ["nueces", 15, 650]]],
    ["Tostadas con huevo y tomate", [["pan integral", 80, 250], ["huevo", 110, 145], ["tomate", 100, 18], ["aceite de oliva", 8, 884]]],
    ["Tostadas con aguacate y tomate", [["pan integral", 90, 250], ["aguacate", 80, 160], ["tomate", 100, 18], ["fresas", 100, 32]]],
    ["Crema de arroz con plátano y fresas", [["copos de arroz", 60, 360], ["bebida de arroz", 250, 50], ["plátano", 100, 89], ["fresas", 100, 32]]],
  ]],
  ["Comida", 0.35, [
    ["Pollo con arroz y brócoli", [["pechuga de pollo", 180, 110], ["arroz", 80, 360], ["brócoli", 200, 34], ["aceite de oliva", 10, 884]]],
    ["Lentejas con arroz y verduras", [["lentejas secas", 80, 340], ["arroz", 40, 360], ["zanahoria y pimiento", 200, 35], ["aceite de oliva", 10, 884]]],
    ["Quinoa con verduras asadas", [["quinoa", 90, 368], ["calabacín y pimiento", 250, 22], ["patata", 150, 77], ["aceite de oliva", 10, 884]]],
  ]],
  ["Merienda", 0.15, [
    ["Yogur natural con fruta", [["yogur natural", 200, 60], ["manzana", 150, 52], ["plátano", 60, 89]]],
    ["Fruta y almendras", [["manzana", 180, 52], ["almendras", 25, 580]]],
    ["Fruta con tortitas de maíz", [["plátano", 120, 89], ["tortitas de maíz", 25, 385]]],
  ]],
  ["Cena", 0.25, [
    ["Salmón con patata y ensalada", [["salmón", 140, 200], ["patata", 180, 77], ["ensalada", 150, 18], ["aceite de oliva", 6, 884]]],
    ["Pavo con verduras y patata", [["pechuga de pavo", 170, 108], ["patata", 200, 77], ["calabacín", 200, 17], ["aceite de oliva", 10, 884]]],
    ["Tortilla de huevo con ensalada y patata", [["huevo", 165, 145], ["patata", 150, 77], ["ensalada", 150, 18]]],
    ["Garbanzos salteados con espinacas", [["garbanzos cocidos", 220, 130], ["espinacas", 200, 23], ["aceite de oliva", 10, 884]]],
    ["Quinoa con calabacín y aguacate", [["quinoa", 70, 368], ["calabacín", 200, 17], ["aguacate", 80, 160]]],
  ]],
];

export function nutricionLocal(u: UserProfile): Nutricion {
  const motivos = motivosBloqueo(u);
  if (motivos.length) return { bloqueado: true, motivos };
  const obj = objetivosNutricion(u);
  const menu: Comida[] = [];
  const compra = new Map<string, number>();
  for (const [nombre, parte, opciones] of MENUS) {
    const op = opciones.find(([plato, ing]) => !incompatible(u, `${plato} | ${ing.map((i) => i[0]).join(" | ")}`));
    if (!op) return { bloqueado: false, ...obj, menu: [], compra: [] }; // mejor sin menú que uno inseguro
    const base = op[1].reduce((s, [, g, k]) => s + (g * k) / 100, 0);
    const escala = (obj.kcal * parte) / base;
    const cantidades = op[1].map(([n, g]): [string, number] => [n, Math.round((g * escala) / 5) * 5]);
    menu.push({ nombre, plato: op[0], ingredientes: cantidades.map(([n, g]) => `${n} (${g} g)`), kcal: Math.round(obj.kcal * parte) });
    for (const [n, g] of cantidades) compra.set(n, (compra.get(n) ?? 0) + g);
  }
  return { bloqueado: false, ...obj, menu, compra: [...compra].map(([n, g]) => `${n} (${g} g)`) };
}
