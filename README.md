# Admisión Inteligente 360° — Frontend

Frontend React + Vite adaptado al backend Spring Boot del proyecto `ASE245_03_GianmarcoCastillo_Hackaton`.

## 1. Requisitos

- Node.js 20.19+ o 22.12+ (requerido por Vite 8).
- npm.
- Backend Spring Boot iniciado en `http://127.0.0.1:8080`.
- Backend compilado con sus módulos Spark y dependencias runtime (para ejecutar los jobs).

## 2. Ejecutar localmente

1. Descomprime este frontend fuera de carpetas sincronizadas como OneDrive.
2. Instala dependencias:

   ```bash
   npm ci
   ```

3. Copia `.env.example` a `.env` si necesitas cambiar el destino del backend. Por defecto, Vite usa el proxy `http://127.0.0.1:8080`.
4. En otra terminal, desde la raíz del proyecto backend, ejecuta el backend según su README. La API debe escuchar en el puerto 8080.
5. Inicia el frontend:

   ```bash
   npm run dev
   ```

6. Abre `http://localhost:5173`.

Vite reenvía `/api`, `/v3` y `/swagger-ui` al backend. No se necesita habilitar CORS para este modo de desarrollo.

## 3. Endpoints utilizados

| Método | Endpoint | Uso en el frontend |
|---|---|---|
| GET | `/v3/api-docs` | Comprobar disponibilidad de la API |
| GET | `/api/analisis?dataset=con-errores` | Ejecutar perfilado |
| POST | `/api/jobs/transformacion?dataset=con-errores&umbral=0.10` | Transformar Bronze → Silver → Gold |
| POST | `/api/jobs/carga-oracle` | Cargar Silver y Gold a Oracle |
| GET | `/api/jobs/lectura-oracle` | Leer y verificar Oracle |
| POST | `/api/pipeline?dataset=con-errores&umbral=0.10` | Ejecutar el flujo completo |
| GET | `/api/resumen` | Consultar resumen de publicación Gold |
| GET | `/api/gold/COLEGIOS_POR_PROVINCIA` | Consultar indicador agregado por provincia |

El frontend no consume rutas antiguas como `/api/dashboard/*`, `/api/executions` o `/api/jobs` (catálogo): esas rutas no existen en el backend entregado.

**Importante sobre el backend adjunto:** su `README.md` declara 16 errores sembrados para corregir y los fuentes todavía contienen comentarios `TODO Error` en validación, puerta de calidad, Gold, carga y lectura Oracle. El frontend puede conectarse y enviar las llamadas, pero la exactitud de los resultados y la ejecución completa dependen de corregir/compilar esos jobs y disponer de la conexión Oracle. Esta entrega no modifica esas reglas del backend.

## 4. Alcance real de los datos conectados

El ZIP del backend está configurado para procesar el dataset **D3 · Colegios de procedencia** (`03_DIM_COLEGIOS_SINTETICOS.csv`). Por ello, la versión actual presenta indicadores geográficos y de gestión de colegios. No muestra métricas inventadas de postulantes, ingresantes, carreras, vacantes, colegios de origen de candidatos ni campañas.

El backend expone el resumen y la tabla Gold por provincia. No expone todavía:

- Las filas de detalle Gold `GOLD_COLEGIOS_UBICACION` (el endpoint `/api/gold/{tabla}` valida únicamente `COLEGIOS_POR_PROVINCIA`).
- El archivo de cuarentena y las filas rechazadas.
- Un endpoint para consultar el perfil columnar completo.
- Un servicio/modelo de IA generativa o endpoint de chat.
- Las otras cinco fuentes del reto ni dimensiones de carreras, postulantes, vacantes o campañas.

La sección **Analista de datos** utiliza respuestas determinísticas calculadas a partir de la API. No se presenta como un LLM ni como un agente generativo conectado.

## 5. Construcción para producción

```bash
npm run build
npm run preview
```

Para una API en otro host, configura `VITE_API_URL` antes de construir, por ejemplo `VITE_API_URL=https://api.midominio.edu`. En despliegue cross-origin, el backend o el reverse proxy debe permitir el origen del frontend. La opción recomendada es publicar frontend y `/api` bajo el mismo dominio mediante reverse proxy.

## 6. Solución de problemas

- **API desconectada:** valida `http://localhost:8080/v3/api-docs` y el valor `VITE_DEV_API_PROXY`.
- **No hay resultados Gold:** entra a **Procesamiento**, ejecuta el perfilado y luego la transformación. El dashboard aparecerá cuando existan `runtime/jobs/transformacion-01/gold/resumen.json` y `colegios_por_provincia.csv`.
- **Error al cargar Oracle:** valida las variables de entorno y la conectividad Oracle del backend. El frontend no contiene ni necesita las credenciales de base de datos.
- **Error al ejecutar Spark:** comprueba que los JAR de `spark/*/target` y sus dependencias `lib/` se hayan generado como indica el README del backend.

## 7. Arquitectura frontend

- `features/dashboard`: resumen ejecutivo y consumo de resultados Gold.
- `features/explorer`: búsqueda, ordenamiento y exportación CSV del indicador por provincia.
- `features/analyst`: consultas guiadas con reglas transparentes sobre datos reales de Gold.
- `features/jobs`: llamadas a los endpoints de perfilado, transformación, Oracle y pipeline.
- `features/quality`: visualización de contadores de calidad devueltos por la transformación.
- `shared/api`: cliente HTTP común y configurable.
