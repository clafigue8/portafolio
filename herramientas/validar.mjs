// Revisa data/portafolio.json antes de publicar.
// Uso:  node herramientas/validar.mjs
// Si algo está mal, explica qué y dónde, y termina con error (así GitHub Actions no publica).
//
// Las reglas siguen el formato que ya usa el archivo (y la rutina diaria que lo actualiza).
// Si agregas un campo nuevo, no hace falta tocar este archivo: solo se revisan los campos conocidos.

import { readFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const esTexto = v => typeof v === 'string' && v.trim() !== '';
const esHttps = v => typeof v === 'string' && /^https:\/\/[^\s"'<>]+$/.test(v);
const esRutaLocal = v => typeof v === 'string' && /^[a-z0-9][a-z0-9/_.-]*$/i.test(v) && !v.includes('..');
const esListaDeTextos = v => Array.isArray(v) && v.every(esTexto);
const esColor = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);

async function existe(rel) {
  try { await access(path.join(RAIZ, rel)); return true; } catch { return false; }
}

/**
 * Valida los datos y devuelve la lista de errores (vacía si todo está bien).
 * @param {object} d contenido de data/portafolio.json
 * @param {{ revisarArchivos?: boolean }} opciones
 */
export async function validarDatos(d, { revisarArchivos = true } = {}) {
  const errores = [];
  const error = (donde, que) => errores.push(`${donde}: ${que}`);

  if (!d || typeof d !== 'object') return ['El archivo no contiene un objeto JSON.'];

  // ---------- perfil ----------
  const perfil = d.perfil;
  if (!perfil) error('perfil', 'falta la sección perfil');
  else {
    for (const campo of ['nombre', 'titulo', 'presentacion']) {
      if (!esTexto(perfil[campo])) error(`perfil.${campo}`, 'debe ser un texto no vacío');
    }
    if (perfil.correo && !/^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(perfil.correo)) error('perfil.correo', `"${perfil.correo}" no parece un correo válido`);
    if (perfil.telefono && !/^\+?[0-9 ()-]{7,20}$/.test(String(perfil.telefono).trim())) error('perfil.telefono', `"${perfil.telefono}" solo puede llevar números, espacios, guiones y un + al inicio`);
    (perfil.enlaces || []).forEach((e, i) => {
      if (!esTexto(e.nombre)) error(`perfil.enlaces[${i}].nombre`, 'falta el nombre');
      if (!esHttps(e.url)) error(`perfil.enlaces[${i}].url`, `"${e.url}" debe empezar con https://`);
    });
    (perfil.estudios || []).forEach((e, i) => {
      if (!esTexto(e.titulo)) error(`perfil.estudios[${i}].titulo`, 'falta el título');
    });
    if (perfil.propuesta !== undefined && !esTexto(perfil.propuesta)) error('perfil.propuesta', 'debe ser un texto no vacío (o quita el campo)');
    if (perfil.intereses !== undefined && !esListaDeTextos(perfil.intereses)) error('perfil.intereses', 'debe ser una lista de textos');
  }
  if (d.fundamentos !== undefined && !esListaDeTextos(d.fundamentos)) error('fundamentos', 'debe ser una lista de textos');

  // ---------- categorías y estados ----------
  const categorias = Array.isArray(d.categorias) ? d.categorias : [];
  if (!Array.isArray(d.categorias)) error('categorias', 'debe ser una lista de textos');
  const estados = d.estados && typeof d.estados === 'object' ? d.estados : {};
  if (!d.estados) error('estados', 'falta la sección estados');

  // ---------- proyectos ----------
  const proyectos = Array.isArray(d.proyectos) ? d.proyectos : [];
  if (!Array.isArray(d.proyectos)) error('proyectos', 'debe ser una lista');
  const ids = new Set();
  for (const [i, p] of proyectos.entries()) {
    const donde = `proyectos[${i}]${p && p.id ? ` (${p.id})` : ''}`;
    if (!p || typeof p !== 'object') { error(donde, 'no es un objeto'); continue; }
    if (!esTexto(p.id) || !/^[a-z0-9-]+$/.test(p.id)) error(`${donde}.id`, 'usa solo minúsculas, números y guiones (ej. "mi-proyecto")');
    else if (ids.has(p.id)) error(`${donde}.id`, `el id "${p.id}" está repetido`);
    else ids.add(p.id);
    for (const campo of ['nombre', 'categoria', 'resumen']) {
      if (!esTexto(p[campo])) error(`${donde}.${campo}`, 'debe ser un texto no vacío');
    }
    if (esTexto(p.categoria) && !categorias.includes(p.categoria)) error(`${donde}.categoria`, `"${p.categoria}" no está en la lista "categorias"; agrégala allí`);
    if (p.color !== undefined && !esColor(p.color)) error(`${donde}.color`, `"${p.color}" debe ser un color como "#8B3FD9"`);
    for (const campo of ['demo', 'repo']) {
      if (p[campo] && !esHttps(p[campo])) error(`${donde}.${campo}`, `"${p[campo]}" debe empezar con https://`);
    }
    if (p.interactivo && !p.demo) error(`${donde}.interactivo`, 'un proyecto interactivo necesita un enlace "demo"');
    if (p.anio !== undefined && !(Number.isInteger(p.anio) && p.anio >= 2000 && p.anio <= 2100)) error(`${donde}.anio`, 'debe ser un año como 2026');
    for (const campo of ['detalles', 'tecnologias']) {
      if (p[campo] !== undefined && !esListaDeTextos(p[campo])) error(`${donde}.${campo}`, 'debe ser una lista de textos');
    }
    if (p.grupo !== undefined && p.grupo !== 'otros') error(`${donde}.grupo`, 'el único valor posible es "otros" (o quita el campo)');
    if (p.nota !== undefined && !esTexto(p.nota)) error(`${donde}.nota`, 'debe ser un texto no vacío (o quita el campo)');
    if (p.validacion !== undefined) {
      const v = p.validacion;
      if (!v || typeof v !== 'object') error(`${donde}.validacion`, 'debe ser un objeto con nivel, modelo y pruebas');
      else {
        if (![1, 2, 3, 4].includes(v.nivel)) error(`${donde}.validacion.nivel`, 'debe ser 1, 2, 3 o 4 (ver docs/simulaciones.md)');
        for (const campo of ['modelo', 'pruebas']) {
          if (!esTexto(v[campo])) error(`${donde}.validacion.${campo}`, 'debe ser un texto no vacío');
        }
        if (v.limites !== undefined && !esTexto(v.limites)) error(`${donde}.validacion.limites`, 'debe ser un texto no vacío');
        if (v.enlacePruebas !== undefined && !esHttps(v.enlacePruebas)) error(`${donde}.validacion.enlacePruebas`, `"${v.enlacePruebas}" debe empezar con https://`);
        // Del nivel 2 en adelante tiene que haber pruebas que se puedan revisar.
        if (v.nivel >= 2 && !v.enlacePruebas) error(`${donde}.validacion.enlacePruebas`, `el nivel ${v.nivel} necesita el enlace a las pruebas`);
      }
    }
    for (const campo of ['interactivo', 'destacado']) {
      if (p[campo] !== undefined && typeof p[campo] !== 'boolean') error(`${donde}.${campo}`, 'debe ser true o false');
    }
    if (p.imagen) {
      if (!esRutaLocal(p.imagen)) error(`${donde}.imagen`, `"${p.imagen}" debe ser una ruta dentro del repositorio, como "assets/proyectos/x.jpg"`);
      else if (revisarArchivos && !(await existe(p.imagen))) error(`${donde}.imagen`, `no existe el archivo ${p.imagen}`);
    }
    if (p.portada) {
      if (!esRutaLocal(p.portada)) error(`${donde}.portada`, `"${p.portada}" debe ser una ruta sin extensión, como "assets/portadas/x"`);
      else if (revisarArchivos) {
        // La portada son dos archivos: el póster .jpg y el video .mp4.
        for (const ext of ['.jpg', '.mp4']) {
          if (!(await existe(p.portada + ext))) error(`${donde}.portada`, `no existe el archivo ${p.portada}${ext}`);
        }
      }
    }
  }

  // ---------- habilidades ----------
  const grupos = Array.isArray(d.habilidades) ? d.habilidades : [];
  if (!Array.isArray(d.habilidades)) error('habilidades', 'debe ser una lista de grupos');
  grupos.forEach((g, i) => {
    if (!esTexto(g.grupo)) error(`habilidades[${i}].grupo`, 'falta el nombre del grupo');
    if (g.tipo !== undefined && g.tipo !== 'idiomas') error(`habilidades[${i}].tipo`, 'el único valor posible es "idiomas" (o quita el campo)');
    if (!Array.isArray(g.items)) { error(`habilidades[${i}].items`, 'debe ser una lista'); return; }
    g.items.forEach((h, j) => {
      const donde = `habilidades[${i}] (${g.grupo}).items[${j}]`;
      if (!esTexto(h.nombre)) error(`${donde}.nombre`, 'falta el nombre');
      if (!(h.estado in estados)) error(`${donde}.estado`, `"${h.estado}" no es un estado conocido (${Object.keys(estados).join(', ')})`);
    });
  });

  return errores;
}

export async function leerDatos() {
  const texto = await readFile(path.join(RAIZ, 'data/portafolio.json'), 'utf8');
  try { return JSON.parse(texto); }
  catch (e) { throw new Error(`data/portafolio.json no es JSON válido: ${e.message}. Revisa comas y comillas cerca de esa posición.`); }
}

// Ejecución directa: node herramientas/validar.mjs
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const errores = await validarDatos(await leerDatos());
    if (errores.length) {
      console.error(`✗ data/portafolio.json tiene ${errores.length} problema(s):`);
      errores.forEach(e => console.error('  - ' + e));
      process.exit(1);
    }
    console.log('✓ data/portafolio.json está bien.');
  } catch (e) {
    console.error('✗ ' + e.message);
    process.exit(1);
  }
}
