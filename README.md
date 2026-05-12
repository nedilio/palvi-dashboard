# Palvi Executive Report

Dashboard de métricas construido con React y Vite para explorar datasets de negocio, con gráficos de funnels, tráfico y resúmenes temporales.

## Tecnologias

- React 19
- TypeScript
- Vite 8
- Tailwind CSS v4
- shadcn/ui
- Recharts
- Zustand
- TanStack React Query
- Radix UI
- Lucide React

## Como correrlo

### Requisitos

- Node.js 20 o superior
- `pnpm`

### Instalacion

```bash
pnpm install
```

### Desarrollo

```bash
pnpm dev
```

### Build de produccion

```bash
pnpm build
```

### Vista previa del build

```bash
pnpm preview
```

### Lint

```bash
pnpm lint
```

## Arquitectura del proyecto

La app esta organizada por capas para que la data cambie sin obligar a tocar toda la UI.

### 1. `types`

Define los contratos del dominio y del dashboard.

- `src/types/metrics.ts`: shape de los datos que vienen desde `src/services/metrics.json`
- `src/types/time-series.ts`: rangos, buckets y series visibles
- `src/types/metrics-view.ts`: modelos listos para pintar los graficos y summary cards
- `src/types/dashboard.ts`: estado global del dashboard

La idea es que los tipos sean la fuente de verdad para el resto del flujo.

### 2. `services`

Aqui se traen los datos.

- `src/services/metricsService.ts` expone `fetchMetrics()`
- `src/services/metrics.json` contiene los datasets A, B, C y D

Si cambia el origen de datos, el impacto deberia quedar contenido en esta capa. El resto de la app consume tipos y modelos, no el JSON directamente.

### 3. `store`

Guarda el estado global de navegacion del dashboard. Usando Zustand ya que es un manejador de estado liviano y sin boilerplate complejo.

- dataset activo
- rango de datos seleccionado
- bloque temporal visible
- acciones para cambiar dataset, cambiar rango y moverme al bloque anterior o siguiente

Esta capa vive en `src/store/dashboard.ts`.

### 4. `hooks`

La logica del feature de metrics esta separada en hooks reutilizables.

#### 4.1 `useMetrics`

Ubicado en `src/features/metrics/hooks/use-metrics.ts`.

Responsabilidades:

- leer el estado global del store
- cargar los datos con React Query ya que permite cachear data, invalidar y mutar en posibles mejoras
- resolver el dataset activo
- construir la serie visible general segun rango y ventana
- exponer acciones para cambiar dataset, rango y navegar por la ventana temporal

Este hook concentra estado + datos base + acciones.

#### 4.2 `useMetricsViewModel`

Ubicado en `src/features/metrics/hooks/use-metrics-view-model.ts`.

Responsabilidades:

- tomar la serie visible construida por `useMetrics`
- transformar y preparar la data para cada grafico
- construir summary cards
- armar funnel, trafico y resumenes listos para render

Este hook transforma la data en modelos especificos de UI. Si cambia la forma de mostrar un grafico, normalmente se ajusta aqui y no en toda la app.

### 5. `components`

Se encargan de renderizar. Se usa shadcn ya que es una biblioteca que nos permite armar un prototipo rapido y puede ser modificado con tailwind para personalizar con la identidad visual de la marca

- `src/components/metrics.tsx` arma la pantalla completa
- `src/components/metrics/metrics-page-controls.tsx` renderiza los controles
- `src/components/metrics/metrics-summary-card.tsx` renderiza las cards de resumen
- `src/components/metrics/metrics-funnel-chart-card.tsx` renderiza el funnel
- `src/components/metrics/metrics-traffic-chart-card.tsx` renderiza el trafico

La regla general es que los componentes no deberian preocuparse por transformar data, solo por pintarla.

## Flujo de datos

1. `metrics.json` se carga desde `services`
2. `useMetrics` resuelve dataset, rango y ventana visible
3. `useMetricsViewModel` prepara la data especifica para cada grafico
4. `metrics.tsx` y sus componentes hijos renderizan la vista

## Notas

- El dashboard usa datos locales, asi que el comportamiento de navegacion y agrupacion depende del estado y de los helpers de series temporales.
- El funnel y los resumenes se adaptan al rango seleccionado, pero la transformacion queda aislada en hooks y helpers.

# Mejoras

- Implementar test para la manipulacion de datos.
- Optimizar bundle con lazy loading
- Mejora de layout y visualizacion del dashboard
