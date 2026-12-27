# La tierra que cambia

**Abrir el visor: <https://faiberquintero.github.io/la-tierra-que-cambia/>**

Visor de cobertura y uso del suelo de Colombia, 1985–2025. Elaborado por **Faiber Quintero Garzon** con datos de MapBiomas Colombia, Colección 4.

Es una página estática. No necesita servidor, base de datos ni claves, y no guarda datos personales.

## Qué hace

- **Lo que hay que saber.** Busca lo particular de cada territorio con reglas fijas, las mismas para los 1.496: el cambio principal y su puesto, si es reciente o se acelera, si un solo año atípico lo explica, la minería, el páramo, los manglares y otras clases, y el movimiento que esconde el saldo.
- **Dónde actuar primero.** Prioridad alta, media o de vigilancia para cada municipio, con una regla visible.
- **El cambio año por año dentro del mapa**, con los cien cuadros y la franja de los cuarenta años. Se guarda como video para compartir por celular.
- **Preguntas en español**, escritas o habladas. No usa inteligencia artificial generativa: reconoce lugar, tema y años, y calcula la respuesta. Si no entiende, lo dice.
- **Seis documentos por territorio**: ficha de una página, informe para la comunidad, informe técnico, insumo para el plan de desarrollo, formato de verificación en campo y comparativo. También se descargan juntos en un expediente (ZIP).
- **Cifras comprobables.** Cada documento lleva un código y un cuadro QR que abre las cifras originales.
- **Uso sin internet** después de guardarlo una vez en el aparato.

## Verlo en el computador

Abrir `index.html` con doble clic no funciona, porque el navegador bloquea la lectura de los datos. Desde esta carpeta:

```
python -m http.server 8000
```

Luego se abre `http://localhost:8000`. No necesita internet: las librerías y las letras están incluidas.

## Contenido

| Carpeta o archivo | Qué contiene |
|---|---|
| `index.html`, `css/` | Estructura, estilos y pie de página |
| `compartir.png`, `icono.svg`, `icono-*.png`, `manifest.webmanifest` | Vista previa al compartir, iconos e instalación en el celular |
| `sw.js` | Uso sin internet |
| `js/nucleo.js` | Datos, indicadores y reglas de solidez. Aquí se cambian el autor, el contacto y la colección |
| `js/textos.js` | Explicaciones, límites, normas, licencias y referencias |
| `js/hallazgos.js` | Hallazgos, prioridad y código de comprobación |
| `js/graficas.js`, `js/mapas.js` | Gráficas y mapas |
| `js/tiempo.js` | Cambio año por año y video |
| `js/preguntas.js` | Preguntas en español |
| `js/ficha.js`, `js/informe.js` | Ficha de una página y demás documentos, en PDF, Word, imagen, CSV y ZIP |
| `js/app.js` | Páginas y navegación |
| `lib/`, `letras/` | Librerías y letras de terceros, con sus licencias en `lib/LICENCIAS.txt` |
| `datos/` | Áreas y transiciones de 1.496 unidades territoriales, límites y tipografía de los PDF |
| `proceso/` | Código que genera los datos a partir de los archivos de MapBiomas |
| `CAMBIOS.md`, `CITATION.cff` | Historial de versiones y datos para citar el visor |

El correo y el WhatsApp también aparecen en el pie de página, dentro de `index.html`.

## Rehacer los datos

Los archivos originales se descargan en la sección de estadísticas de <https://colombia.mapbiomas.org/>: cobertura y transiciones, Colección 4.

```
pip install pandas python-calamine
python proceso/preparar_datos.py COBERTURA.xlsx TRANSICIONES.xlsx salida/ --comparar datos/
```

La última opción contrasta el resultado con los datos incluidos. Se compararon 1.053.725 valores. Las áreas de municipios, departamentos, cuencas, biomas y regiones son idénticas. En las transiciones, la mayor diferencia es de 1 ha y se debe al redondeo de cambios muy pequeños.

`proceso/cruce_territorios.csv` relaciona los nombres de MapBiomas con los códigos DANE. `proceso/preparar_limites.py` prepara el mapa.

## Método

| Indicador | Cálculo |
|---|---|
| Cambio neto | A₂ − A₁, en hectáreas |
| Cambio relativo | (A₂ − A₁) / A₁ × 100 |
| Puntos porcentuales | A₂ / total₂ − A₁ / total₁, por 100 |
| Tasa anual | ln(A₂ / A₁) / años × 100 (Puyravaud, 2003) |
| Ruido de la serie (σ) | 1,4826 × mediana de \|xₜ − media móvil de 5 años\| (Rousseeuw y Croux, 1993) |
| Solidez | Sólido: \|Δ\| ≥ 3σ y al menos 0,5 % del área inicial. Indicativo: \|Δ\| ≥ 1,5σ. No concluyente: menos de 1,5σ. No evaluable: promedio menor de 50 ha. Si el signo se invierte en la prueba de años vecinos, baja un nivel. Un cambio de menos de cuatro años que termina en 2025 llega, como máximo, a indicativo |
| Prueba de años vecinos | El cambio se recalcula corriendo un año el inicio y el final |
| Hallazgos | Cada regla da un peso según el tamaño del cambio, su solidez, su tendencia, el puesto entre territorios similares y la cobertura. Se muestran los de mayor peso |
| Año atípico | Un año que concentra al menos el 40 % del cambio de la década y supera 3σ. Se señala para verificarlo |
| Prioridad alta | Pérdida sólida que empezó o se aceleró más de 25 % frente a la década anterior, y que es de al menos 1 % o 500 ha; o pérdida sólida del 10 % o más |
| Código de comprobación | Resumen de seis caracteres de las áreas de las cinco coberturas en 1985, 2015, 2020 y 2025 |

La solidez, los hallazgos y la prioridad son criterios propios del visor, no de MapBiomas. La solidez mide si el cambio supera el vaivén de la serie, no la exactitud del mapa.

## Alcance

El visor describe cambios de cobertura a escala municipal o mayor. No señala causas ni responsables, no define linderos ni propiedad, no reemplaza las cifras oficiales del Ideam y no constituye un dictamen pericial. La página «Acerca de» detalla los usos admisibles.

## Licencias

Ver `LICENSE` y `LICENCIAS.md`. En resumen: el código y el diseño tienen **derechos reservados** desde la versión 3.0; están a la vista para comprobar los cálculos y evaluarlos. Los informes, las gráficas y las tablas que genera el visor son CC BY-SA 4.0. Los datos de MapBiomas Colombia y los límites del DANE exigen citar la fuente.

Para usar el código en otro sitio o adaptarlo hay que pedir autorización escrita: faquingar18@gmail.com.

## Cómo citar

Quintero Garzon, F. (2026). *La tierra que cambia: visor de cobertura y uso del suelo de Colombia* (Versión 3.0) [Aplicación web]. https://faiberquintero.github.io/la-tierra-que-cambia/

## Contacto

**Faiber Quintero Garzon**

- Correo personal: faquingar18@gmail.com
- Correo académico: fquinteroga@unadvirtual.edu.co
- WhatsApp: [+57 320 297 9629](https://wa.me/573202979629)
- ORCID: [0009-0009-9304-8954](https://orcid.org/0009-0009-9304-8954)
- CvLAC: [hoja de vida en Minciencias](https://scienti.minciencias.gov.co/cvlac/visualizador/generarCurriculoCv.do?cod_rh=0002077504)
- Google Académico: [publicaciones](https://scholar.google.com/citations?user=Al1AtO4AAAAJ&hl=es)
- LinkedIn: [faiber-quintero-garzon](https://www.linkedin.com/in/faiber-quintero-garzon-46a350180)

## Referencias

Puyravaud, J.-P. (2003). Standardizing the calculation of the annual rate of deforestation. *Forest Ecology and Management, 177*(1–3), 593–596. https://doi.org/10.1016/S0378-1127(02)00335-3

Rousseeuw, P. J., y Croux, C. (1993). Alternatives to the median absolute deviation. *Journal of the American Statistical Association, 88*(424), 1273–1283. https://doi.org/10.2307/2291267
