
## Tecnologias Utilizadas

- **HTML5**: Estructura semantica accesible.
- **CSS3**: Estilos modernos, variables CSS y animaciones.
- **Tailwind CSS (CDN)**: Framework de utilidades para diseno responsivo.
- **JavaScript (ES6+)**: Logica de aplicacion y simulacion de modelos.
- **Chart.js**: Visualizacion de datos interactivos (Dona, Barras, Radar).
- **Google Fonts**: Tipografias academicas (Crimson Pro e Inter).

## Funcionalidades Principales

### 1. Dashboard Principal
- **KPIs Dinamicos**: Visualizacion inmediata de metricas clave (Accuracy, F1, Silhouette).
- **Matriz de Confusion**: Desglose detallado de aciertos y errores por clase.
- **Importancia de Variables**: Grafico que muestra el peso de cada factor educativo.
- **Tabla de Datos**: Muestra de estudiantes con filtros por nivel de riesgo.

### 2. Modulo de Prediccion Individual
- Formulario interactivo para evaluar un nuevo estudiante.
- Algoritmo de prediccion basado en reglas extraidas del modelo Random Forest.
- Identificacion de factores de riesgo especificos.
- Generacion automatica de recomendaciones pedagogicas.

### 3. Perfiles de Aprendizaje (Clustering)
- Visualizacion de los 3 clusters identificados por K-Means.
- Grafico Radar comparativo de caracteristicas entre perfiles.
- Interpretacion pedagogica de cada grupo (Avanzado, Intermedio, En Riesgo).

### 4. Seccion de Tesis Academica
- Documento completo integrado en la web.
- Secciones: Resumen, Introduccion, Metodologia, Resultados, Conclusiones.
- Referencias bibliograficas en formato APA.

## Despliegue

### Opcion A: Netlify (Recomendado)

1. Crear un nuevo repositorio en GitHub y subir los archivos.
2. Iniciar sesion en [Netlify](https://app.netlify.com).
3. Seleccionar "Add new site" > "Import an existing project".
4. Conectar la cuenta de GitHub y seleccionar el repositorio.
5. Dejar los valores por defecto (Netlify detectara el archivo `netlify.toml`).
6. Click en "Deploy site".

### Opcion B: Local

Simplemente abrir el archivo `index.html` en un navegador moderno. Para mejor rendimiento, usar un servidor local:

```bash
# Con Python instalado
python -m http.server 8000

# O con Node.js
npx serve