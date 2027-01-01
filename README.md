# Ruth, mi mejor comienzo de 2027

Proyecto React + Vite. La fecha de desbloqueo se configura en `src/App.jsx`, en la constante `UNLOCK_AT`.

## Fecha inicial
Está configurada para el 31/12/2026 a las 18:00, hora de Perú:

```js
const UNLOCK_AT = '2026-12-31T18:00:00-05:00';
```

## Cambiar a mediodía del 4 de enero de 2027
Reemplaza esa línea por:

```js
const UNLOCK_AT = '2027-01-04T12:00:00-05:00';
```

El `-05:00` corresponde a la zona horaria de Perú. El contador se actualiza cada segundo y la experiencia se habilita automáticamente al llegar la fecha.

## Ejecutar
Necesitas Node.js instalado. En la carpeta del proyecto:

```bash
npm install
npm run dev
```

Abre la dirección local que Vite muestre en la terminal. Para generar la versión de publicación:

```bash
npm run build
```

La carpeta `dist` contiene el sitio listo para desplegar en Render como Static Site. Build command: `npm install && npm run build`. Publish directory: `dist`.


La escena espacial usa Three.js. En la sección Universo, arrastra con el mouse o desliza con un dedo para mirar alrededor; usa la rueda del mouse o pellizca con dos dedos para acercar/alejar. Ejecuta `npm install` después de actualizar para instalar Three.js.
