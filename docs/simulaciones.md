# Simulaciones: niveles de validación

La sección **Simulaciones** del portafolio muestra, para cada simulación, qué modelo usa, qué
pruebas pasa y hasta dónde se le puede creer. La idea es separar con honestidad una
**visualización ilustrativa** de una **simulación validada**.

## Los cuatro niveles

| Nivel | Nombre | Qué hace falta para subir a este nivel |
|---|---|---|
| 1 | Ilustrativa | Muestra el fenómeno, pero no hay pruebas automáticas que comprueben los números. |
| 2 | Con pruebas de coherencia | Hay pruebas automáticas que pasan: casos límite, tendencias físicas (por ejemplo, la corriente sube con la irradiancia) y ajuste a una hoja técnica. |
| 3 | Comparada con referencia | Los resultados se comparan, caso por caso, con una fuente publicada (un libro, un artículo, un software de referencia) y se reporta el error. |
| 4 | Validada con mediciones | Los resultados se comparan con datos medidos en un sistema real, con el error y sus condiciones. |

Un nivel no es una nota de calidad del código: dice **cuánta evidencia** hay de que los números
se parecen a la realidad. Subir de nivel siempre requiere pruebas que alguien más pueda volver a
correr.

## Cómo se declara en `data/portafolio.json`

Dentro de un proyecto, agrega el campo opcional `"validacion"`:

```json
"validacion": {
  "nivel": 2,
  "modelo": "Qué ecuaciones o qué modelo usa, con sus autores si los hay.",
  "pruebas": "Qué pruebas pasa y con qué resultado.",
  "limites": "Qué NO cubre: hipótesis, rangos, lo que falta medir.",
  "enlacePruebas": "https://github.com/.../tests/archivo-de-pruebas.js"
}
```

- Solo los proyectos con `"validacion"` aparecen en la sección Simulaciones.
- Desde el nivel 2, `"enlacePruebas"` es obligatorio: el validador no deja publicar sin él.
- Escribe `"limites"` siempre, aunque sea corto. Es lo que más confianza da a quien lo lee.

## Estado actual

- **Simulador de Sistemas Fotovoltaicos**: nivel 2. Modelo de un diodo (Villalva 2009) con
  ruptura en inversa (Bishop 1988) y resistencia paralela que depende de la irradiancia
  (De Soto 2006). Sus 30 pruebas pasan; una compara con el ejemplo 8 de FAO-56 y el resto son
  pruebas de coherencia. Para llegar al nivel 3 hace falta comparar curvas I-V completas con una
  fuente publicada (por ejemplo, las curvas del fabricante a varias irradiancias) y reportar el error.
- **Simulaciones 3D (cardiovascular)**: nivel 1. Modelo Windkessel de 2 y 3 elementos resuelto con
  Euler explícito. No tiene pruebas automáticas. Para subir al nivel 2 hace falta, por lo menos,
  comprobar que la presión se mantiene en un rango fisiológico y que el resultado no cambia al
  reducir el paso de tiempo.

## Qué estudiar para subir de nivel

- Métodos numéricos: error de truncamiento, estabilidad de Euler frente a Runge-Kutta.
- Cómo escribir pruebas con tolerancias (comparar números con un margen, no con `===`).
- Para el simulador fotovoltaico: la norma IEC 60891 (corrección de curvas I-V por temperatura e
  irradiancia) y el modelo de De Soto completo.
