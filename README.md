# La tierra que cambia

**Abrir el visor: <https://faiberquintero.github.io/la-tierra-que-cambia/>**

Visor de cobertura y uso del suelo de Colombia, 1985–2025. Elaborado por **Faiber Quintero Garzon** con datos de MapBiomas Colombia, Colección 4.

Es una página estática. No necesita servidor, base de datos ni claves, y no guarda datos personales.

## Publicar una copia propia

1. Copiar el repositorio con **Fork**, o subir todos los archivos a un repositorio público propio. `index.html` debe quedar en la raíz.
2. Ir a **Settings > Pages**, elegir **Deploy from a branch**, la rama `main` y la carpeta `/ (root)`, y guardar.
3. En unos minutos la página queda en `https://USUARIO.github.io/la-tierra-que-cambia/`. Los informes y las citas toman esa dirección de forma automática.
4. Cambiar la dirección que aparece en las etiquetas `og:url` y `og:image` de `index.html`. Son las que arman la vista previa al compartir el enlace.

## Verlo en el computador

Abrir `index.html` con doble clic no funciona, porque el navegador bloquea la lectura de los datos. Desde esta carpeta:

```
python -m http.server 8000
```

Luego se abre `http://localhost:8000`. Se necesita internet para cargar las librerías y las tipografías.

## Contenido

| Carpeta o archivo | Qué contiene |
|---|---|
| `index.html`, `css/` | Estructura, estilos y pie de página |
| `compartir.png`, `icono.svg` | Vista previa al compartir e icono de la pestaña |
| `js/nucleo.js` | Datos, indicadores y reglas de solidez. Aquí se cambian el autor, el contacto y la colección |
| `js/textos.js` | Explicaciones, límites, normas, licencias y referencias |
| `js/graficas.js`, `js/mapas.js` | Gráficas y mapas |
| `js/informe.js` | Informes para la comunidad, técnico y comparativo, en PDF, Word y CSV |
| `js/app.js` | Páginas y navegación |
| `datos/` | Áreas y transiciones de 1.496 unidades territoriales, límites y tipografía de los PDF |
| `proceso/` | Código que genera los datos a partir de los archivos de MapBiomas |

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

La clasificación de solidez es un criterio propio del visor, no de MapBiomas. Mide si el cambio supera el vaivén de la serie. No mide la exactitud del mapa.

## Alcance

El visor describe cambios de cobertura a escala municipal o mayor. No señala causas ni responsables, no define linderos ni propiedad, no reemplaza las cifras oficiales del Ideam y no constituye un dictamen pericial. La página «Acerca de» detalla los usos admisibles.

## Licencias

Ver `LICENCIAS.md`. En resumen: código MIT, textos y gráficas CC BY-SA 4.0, datos de MapBiomas Colombia y límites del DANE con cita obligatoria de la fuente.

## Cómo citar

Quintero Garzon, F. (2026). *La tierra que cambia: visor de cobertura y uso del suelo de Colombia* (Versión 2.1) [Aplicación web]. https://faiberquintero.github.io/la-tierra-que-cambia/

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
