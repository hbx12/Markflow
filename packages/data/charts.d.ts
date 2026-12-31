import type { Row } from './index.js'
export type ChartKind = 'column'|'bar'|'line'|'step'|'area'|'scatter'|'pie'|'donut'|'funnel'|'radial'|'treemap'
export function chartOptions(rows: readonly Row[], field: string, kind: ChartKind): Record<string,unknown> | null
export function chartRegistry(): {kind:string, fields:string[]}[]
export function projectChart(input:readonly Row[], kind:string, mapName?:string): Record<string,unknown> | null
