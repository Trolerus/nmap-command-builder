# Nmap Command Builder

**Nmap Command Builder** es una herramienta web interactiva para generar comandos de Nmap de forma guiada, clara y orientada a un uso defensivo.

En lugar de memorizar flags, copiar comandos genéricos o probar opciones a ciegas, la aplicación acompaña al usuario paso a paso: objetivo, finalidad del análisis, alcance de puertos, detección de servicios, detección de sistema operativo, velocidad, entorno y formato de salida. Con esas respuestas construye un comando adaptado al contexto, muestra una vista previa en tiempo real y explica el impacto de cada opción.

El proyecto está pensado para aprender Nmap de forma práctica, preparar auditorías internas autorizadas y reducir errores al construir comandos de escaneo.

## Para Qué Sirve

- Crear comandos Nmap sin memorizar flags.
- Aprender qué hace cada opción y qué impacto tiene.
- Preparar análisis para laboratorios de ciberseguridad.
- Validar exposición de servicios en entornos propios.
- Hacer inventario básico de activos autorizados.
- Generar comandos más trazables para equipos defensivos.

## Características

- Asistente paso a paso con vista previa dinámica del comando.
- Perfiles de análisis útiles: puertos, servicios, inventario, exposición y controles defensivos.
- Validación de IPs, dominios, rangos CIDR, listas de objetivos, puertos y nombres de archivo.
- Explicación de cada flag generado.
- Evaluación de riesgo según entorno, alcance, velocidad y detecciones activadas.
- Advertencias para combinaciones sensibles o de alto impacto.
- Restricciones para evitar flags peligrosos, evasivos o poco adecuados.
- Modo claro/oscuro y diseño responsive.
- Funcionamiento local en el navegador, sin backend obligatorio.

## Enfoque De Seguridad

La herramienta está diseñada con una filosofía defensiva. No genera opciones orientadas a ocultación, evasión, spoofing, decoys, fragmentación de paquetes, scripts NSE intrusivos ni técnicas ofensivas.

El generador trabaja con una lista controlada de flags permitidos y bloquea combinaciones que pueden ser demasiado agresivas para entornos sensibles. Además, el flujo incluye advertencias y confirmaciones cuando el riesgo estimado aumenta.

## Aviso Legal

Utiliza esta herramienta únicamente sobre sistemas propios o sistemas para los que tengas autorización explícita.

El escaneo de redes o servicios ajenos sin permiso puede ser ilegal y puede generar alertas, bloqueos o interrupciones. Esta aplicación no verifica la autorización del usuario y no se hace responsable del uso indebido.

## Versiones Incluidas

El proyecto incluye dos formas de uso:

- `index.html`: versión estática, lista para abrir en el navegador o publicar en hosting estático.
- `src/`: aplicación Next.js/React, pensada para desarrollo y evolución del proyecto.

## Ejecución Local

### Opción rápida

Abre `index.html` directamente en el navegador.

### Opción Next.js

Requisitos:

- Node.js 18 o superior.
- npm 9 o superior.

```bash
npm install
npm run dev
```

Después abre:

```text
http://localhost:3000
```

## Scripts Disponibles

```bash
npm run dev
npm run build
npm start
npm test
npm run type-check
```

## Estructura Principal

```text
src/
├── app/                 # Entrada de la app Next.js
├── components/          # UI, wizard y vistas de resultado
├── hooks/               # Hooks reutilizables
├── lib/                 # Validación, generación de comandos y riesgo
└── types/               # Tipos del dominio
```

## Ejemplos

```bash
# Descubrir hosts activos
nmap -sn -T2 --reason 192.0.2.10

# Escaneo básico de puertos comunes
nmap -sT --top-ports 100 -T2 --reason 192.0.2.10

# Servicios y versiones
nmap -sT --top-ports 1000 -sV -T3 --reason 192.0.2.10

# Inventario autorizado en laboratorio
nmap -sT --top-ports 100 -sV -O -T3 --reason 192.0.2.10
```

Los ejemplos usan rangos reservados para documentación.

## Estado Del Proyecto

Proyecto en evolución, enfocado en seguridad defensiva, claridad de uso y aprendizaje práctico de Nmap.

