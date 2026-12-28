import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { geoMercator, geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import type { Feature, FeatureCollection, Geometry } from 'geojson'
import worldAtlas from 'world-atlas/countries-110m.json'
import {
  ArrowUpRight,
  Calendar,
  Camera,
  Compass,
  Expand,
  Globe2,
  MapPin,
  Music,
  Sparkles,
} from 'lucide-react'
import type { LifeMoment, TravelPhoto, TravelSpot } from '../data/siteData'
import { resolveAssetUrl } from '../hooks/useSiteContent'
import { SpotlightCard } from './SpotlightCard'
import { PhotoLightbox } from './PhotoLightbox'

interface PersonalLifeSectionProps {
  travels: TravelSpot[]
  moments: LifeMoment[]
  theme: 'dark' | 'light'
}

type MapScope = 'china' | 'world'
const MOMENT_FILTERS = ['全部', '摄影', '音乐', '日常'] as const

type RegionFeature = Feature<Geometry, { name?: string; adcode?: string | number }>
type ChinaFeatureCollection = FeatureCollection<
  Geometry,
  { name?: string; adcode?: string | number }
>
type WorldFeatureCollection = FeatureCollection<Geometry, { name?: string }>

const WORLD_GEO: WorldFeatureCollection = feature(
  worldAtlas as unknown as Topology<{ countries: GeometryCollection<{ name?: string }> }>,
  (worldAtlas as unknown as Topology<{ countries: GeometryCollection<{ name?: string }> }>)
    .objects.countries,
) as unknown as WorldFeatureCollection

function formatCoord(lng: number, lat: number): string {
  const latStr = `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}`
  const lngStr = `${Math.abs(lng).toFixed(2)}°${lng >= 0 ? 'E' : 'W'}`
  return `${latStr}, ${lngStr}`
}

/* ==================== MAGNIFIED SINGLE-REGION SILHOUETTE ==================== */
function RegionSilhouetteStage({
  regionFeature,
  regionLabel,
  scope,
  regionSpots,
  activeSpotId,
  theme,
  onSelectSpot,
}: {
  regionFeature: RegionFeature | null
  regionLabel: string
  scope: MapScope
  regionSpots: TravelSpot[]
  activeSpotId: string | null
  theme: 'dark' | 'light'
  onSelectSpot: (spotId: string) => void
}) {
  const { pathD, projection } = useMemo(() => {
    if (!regionFeature) return { pathD: '', projection: null }
    const proj =
      scope === 'china'
        ? geoMercator().fitExtent(
            [
              [28, 22],
              [332, 198],
            ],
            regionFeature,
          )
        : geoNaturalEarth1().fitExtent(
            [
              [28, 22],
              [332, 198],
            ],
            regionFeature,
          )
    const gen = geoPath(proj)
    return { pathD: gen(regionFeature) || '', projection: proj }
  }, [regionFeature, scope])

  const visited = regionSpots.length > 0
  const fill = visited
    ? theme === 'dark'
      ? 'rgba(45, 212, 191, 0.22)'
      : 'rgba(15, 118, 110, 0.16)'
    : theme === 'dark'
      ? 'rgba(161, 161, 170, 0.10)'
      : 'rgba(120, 113, 108, 0.10)'
  const stroke = visited
    ? theme === 'dark'
      ? 'rgba(45, 212, 191, 0.85)'
      : 'rgba(15, 118, 110, 0.85)'
    : theme === 'dark'
      ? 'rgba(161, 161, 170, 0.45)'
      : 'rgba(120, 113, 108, 0.45)'
  const pinColor = theme === 'dark' ? '#2dd4bf' : '#0f766e'
  const pinActiveColor = theme === 'dark' ? '#f59e0b' : '#b45309'

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line/80 bg-surface bg-dot-grid">
      {/* Subtle blueprint grid lines */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgb(var(--line) / 0.45) 1px, transparent 1px), linear-gradient(to bottom, rgb(var(--line) / 0.45) 1px, transparent 1px)',
          backgroundSize: '45px 45px',
        }}
      />

      {/* Top corner labels */}
      <div className="pointer-events-none absolute inset-x-3 top-2.5 z-10 flex items-center justify-between font-mono text-[10px] text-ink-muted">
        <span className="rounded-full border border-line/80 bg-surface/85 px-2.5 py-0.5 backdrop-blur">
          {scope === 'china' ? 'PROVINCE SILHOUETTE' : 'COUNTRY SILHOUETTE'}
        </span>
        <span className="rounded-full border border-line/80 bg-surface/85 px-2.5 py-0.5 text-ink backdrop-blur">
          {regionLabel}
        </span>
      </div>

      {/* Magnified silhouette SVG */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${scope}-${regionLabel}`}
          initial={{ opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 280, damping: 26 }}
          className="relative z-0"
        >
          {pathD ? (
            <svg
              viewBox="0 0 360 220"
              className="h-[205px] w-full select-none sm:h-[220px]"
              role="img"
              aria-label={`${regionLabel} 区域轮廓`}
            >
              <defs>
                <filter id="regionGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow
                    dx="0"
                    dy="6"
                    stdDeviation="7"
                    floodColor={visited ? pinColor : '#000000'}
                    floodOpacity={theme === 'dark' ? '0.28' : '0.16'}
                  />
                </filter>
              </defs>

              {/* Magnified region silhouette with soft elevation glow */}
              <motion.path
                d={pathD}
                fill={fill}
                stroke={stroke}
                strokeWidth={1.6}
                strokeLinejoin="round"
                filter="url(#regionGlow)"
                initial={{ opacity: 0.35 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />

              {/* City pins projected directly onto the magnified silhouette */}
              {projection &&
                regionSpots.map((spot) => {
                  const pt = projection([spot.lng, spot.lat])
                  if (!pt) return null
                  const [cx, cy] = pt
                  const active = spot.id === activeSpotId
                  const color = active ? pinActiveColor : pinColor
                  return (
                    <g
                      key={spot.id}
                      transform={`translate(${cx}, ${cy})`}
                      onClick={() => onSelectSpot(spot.id)}
                      className="cursor-pointer"
                    >
                      {active && (
                        <circle
                          r={14}
                          fill={color}
                          opacity={0.22}
                          className="animate-ping"
                        />
                      )}
                      <circle r={active ? 9 : 6.5} fill={color} opacity={0.22} />
                      <circle
                        r={active ? 4.8 : 3.6}
                        fill={color}
                        stroke={theme === 'dark' ? '#0b0b0d' : '#ffffff'}
                        strokeWidth={1.8}
                      />
                      <text
                        x={9}
                        y={4}
                        fontSize={12}
                        fontWeight={600}
                        fill={
                          theme === 'dark'
                            ? active
                              ? '#fde68a'
                              : '#f4f4f5'
                            : active
                              ? '#92400e'
                              : '#1c1917'
                        }
                        className="pointer-events-none select-none font-sans"
                      >
                        {spot.city}
                      </text>
                    </g>
                  )
                })}
            </svg>
          ) : (
            <div className="flex h-[205px] items-center justify-center font-mono text-xs text-ink-muted">
              轮廓加载中...
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export function PersonalLifeSection({
  travels,
  moments,
  theme,
}: PersonalLifeSectionProps) {
  const [scope, setScope] = useState<MapScope>('china')
  const [chinaGeo, setChinaGeo] = useState<ChinaFeatureCollection | null>(null)
  const [selectedId, setSelectedId] = useState<string>(travels[0]?.id ?? '')
  const [selectedRegionName, setSelectedRegionName] = useState<string>(
    travels[0]?.province || '天津市',
  )
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null)
  const [momentFilter, setMomentFilter] =
    useState<(typeof MOMENT_FILTERS)[number]>('全部')

  const [lightbox, setLightbox] = useState<{
    photos: TravelPhoto[]
    index: number
    title: string
  }>({ photos: [], index: 0, title: '' })

  useEffect(() => {
    let active = true
    fetch(`${resolveAssetUrl('data/china-provinces.json')}?v=2`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ChinaFeatureCollection | null) => {
        if (active && data) setChinaGeo(data)
      })
      .catch(() => {
        // ignore
      })
    return () => {
      active = false
    }
  }, [])

  const chinaSpots = useMemo(
    () => travels.filter((t) => t.country === 'China'),
    [travels],
  )
  const visibleSpots = scope === 'china' ? chinaSpots : travels

  // Sync default region when switching between China and World scope
  useEffect(() => {
    if (visibleSpots.length === 0) return
    const current = visibleSpots.find((s) => s.id === selectedId) ?? visibleSpots[0]
    setSelectedId(current.id)
    setSelectedRegionName(scope === 'china' ? current.province : current.country)
  }, [scope, visibleSpots])

  const visitedProvinces = useMemo(
    () => new Set(chinaSpots.map((s) => s.province).filter(Boolean)),
    [chinaSpots],
  )
  const visitedCountries = useMemo(
    () => new Set(travels.map((s) => s.country).filter(Boolean)),
    [travels],
  )

  const regionSpots = useMemo(
    () =>
      visibleSpots.filter((s) =>
        scope === 'china'
          ? s.province === selectedRegionName
          : s.country === selectedRegionName,
      ),
    [visibleSpots, selectedRegionName, scope],
  )

  const selectedSpot = useMemo(() => {
    if (regionSpots.length === 0) return null
    return regionSpots.find((s) => s.id === selectedId) ?? regionSpots[0]
  }, [regionSpots, selectedId])

  const activeRegionFeature = useMemo<RegionFeature | null>(() => {
    if (scope === 'china') {
      if (!chinaGeo) return null
      return (
        chinaGeo.features.find((f) => f.properties?.name === selectedRegionName) ?? null
      )
    }
    return (
      (WORLD_GEO.features.find(
        (f) => f.properties?.name === selectedRegionName,
      ) as RegionFeature | undefined) ?? null
    )
  }, [scope, chinaGeo, selectedRegionName])

  const handleSelectSpot = (spot: TravelSpot) => {
    setSelectedId(spot.id)
    setSelectedRegionName(scope === 'china' ? spot.province : spot.country)
  }

  const handleClickRegion = (regionName: string) => {
    if (!regionName) return
    setSelectedRegionName(regionName)
    const match = visibleSpots.find((s) =>
      scope === 'china' ? s.province === regionName : s.country === regionName,
    )
    if (match) {
      setSelectedId(match.id)
    }
  }

  // Main map projections
  const chinaProjection = useMemo(() => {
    if (!chinaGeo) return null
    return geoMercator().fitExtent(
      [
        [20, 18],
        [780, 562],
      ],
      chinaGeo,
    )
  }, [chinaGeo])

  const chinaPathGen = useMemo(
    () => (chinaProjection ? geoPath(chinaProjection) : null),
    [chinaProjection],
  )

  const worldProjection = useMemo(
    () =>
      geoNaturalEarth1().fitExtent(
        [
          [14, 24],
          [786, 516],
        ],
        WORLD_GEO,
      ),
    [],
  )
  const worldPathGen = useMemo(() => geoPath(worldProjection), [worldProjection])

  const mapColors = useMemo(() => {
    if (theme === 'dark') {
      return {
        land: '#16161c',
        landHover: '#23232e',
        visited: 'rgba(45, 212, 191, 0.24)',
        visitedHover: 'rgba(45, 212, 191, 0.36)',
        selected: 'rgba(45, 212, 191, 0.45)',
        unvisitedSelected: 'rgba(245, 158, 11, 0.22)',
        stroke: '#2c2c38',
        visitedStroke: 'rgba(45, 212, 191, 0.72)',
        pin: '#2dd4bf',
        pinActive: '#f59e0b',
      }
    }
    return {
      land: '#f2efe8',
      landHover: '#e8e3d8',
      visited: 'rgba(15, 118, 110, 0.22)',
      visitedHover: 'rgba(15, 118, 110, 0.34)',
      selected: 'rgba(15, 118, 110, 0.44)',
      unvisitedSelected: 'rgba(180, 83, 9, 0.16)',
      stroke: '#d9d3c6',
      visitedStroke: 'rgba(15, 118, 110, 0.72)',
      pin: '#0f766e',
      pinActive: '#b45309',
    }
  }, [theme])

  const filteredMoments = useMemo(
    () =>
      momentFilter === '全部'
        ? moments
        : moments.filter((m) => m.kind === momentFilter),
    [moments, momentFilter],
  )

  const openPhotoLightbox = (photos: TravelPhoto[], index: number, title: string) => {
    if (photos.length === 0) return
    setLightbox({ photos, index, title })
  }

  return (
    <div className="space-y-14">
      <PhotoLightbox
        photos={lightbox.photos}
        index={lightbox.index}
        title={lightbox.title}
        onClose={() => setLightbox({ photos: [], index: 0, title: '' })}
        onChangeIndex={(nextIdx) => setLightbox((prev) => ({ ...prev, index: nextIdx }))}
      />

      {/* ==================== PART A: INTERACTIVE TRAVEL MAP ==================== */}
      <div className="rounded-3xl border border-line/80 bg-surface/90 p-5 shadow-sm sm:p-7">
        {/* Top bar */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex w-fit items-center gap-1 rounded-full border border-line bg-surface-elevated p-1">
            {(
              [
                { id: 'china', label: '中国足迹', icon: Compass },
                { id: 'world', label: '世界足迹', icon: Globe2 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon
              const active = scope === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScope(tab.id)}
                  className={`relative flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                    active ? 'text-paper dark:text-obsidian' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="map-scope-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="absolute inset-0 -z-0 rounded-full bg-accent"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-ink-muted">
            <span className="rounded-full border border-line bg-surface-elevated/80 px-3 py-1">
              点亮 <strong className="text-accent">{visitedProvinces.size}</strong> 省/市
            </span>
            <span className="rounded-full border border-line bg-surface-elevated/80 px-3 py-1">
              走过 <strong className="text-ink">{travels.length}</strong> 座城市
            </span>
            <span className="rounded-full border border-line bg-surface-elevated/80 px-3 py-1">
              <strong className="text-accent-warm">{visitedCountries.size}</strong> 个国家
            </span>
          </div>
        </div>

        {/* Split Layout: Left Main Map + Right Magnified Silhouette & Floating Photos */}
        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
          {/* Left: Vector Map Canvas */}
          <div className="flex flex-col justify-between gap-4">
            <div className="relative overflow-hidden rounded-2xl border border-line/80 bg-surface-elevated/45 bg-dot-grid">
              <div className="pointer-events-none absolute left-3.5 top-3.5 z-10 flex items-center gap-2 rounded-full border border-line/80 bg-surface/85 px-3 py-1 font-mono text-[11px] text-ink-muted backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-accent" />
                <span>
                  {hoveredRegion
                    ? hoveredRegion
                    : scope === 'china'
                      ? '点击任意省份查看放大轮廓与旅行照片'
                      : '点击任意国家查看放大轮廓与旅行照片'}
                </span>
              </div>

              {scope === 'china' ? (
                chinaGeo && chinaPathGen && chinaProjection ? (
                  <svg
                    viewBox="0 0 800 580"
                    className="h-auto w-full select-none"
                    role="img"
                    aria-label="中国足迹地图"
                  >
                    <g>
                      {chinaGeo.features.map((feat, idx) => {
                        const name = feat.properties?.name || ''
                        const d = chinaPathGen(feat) || ''
                        if (!d) return null
                        const isLineFeature = !name
                        const isVisited = Boolean(name && visitedProvinces.has(name))
                        const isSelected = Boolean(name && selectedRegionName === name)
                        const isHovered = Boolean(name && hoveredRegion?.startsWith(name))

                        const fill = isLineFeature
                          ? 'none'
                          : isSelected
                            ? isVisited
                              ? mapColors.selected
                              : mapColors.unvisitedSelected
                            : isVisited
                              ? isHovered
                                ? mapColors.visitedHover
                                : mapColors.visited
                              : isHovered
                                ? mapColors.landHover
                                : mapColors.land

                        return (
                          <path
                            key={`${name || 'border'}-${idx}`}
                            d={d}
                            fill={fill}
                            stroke={
                              isSelected || isVisited
                                ? mapColors.visitedStroke
                                : mapColors.stroke
                            }
                            strokeWidth={isSelected ? 1.5 : isVisited ? 1 : 0.7}
                            className={
                              isLineFeature
                                ? ''
                                : 'cursor-pointer transition-colors duration-200'
                            }
                            onMouseEnter={() => {
                              if (!name) return
                              const count = chinaSpots.filter(
                                (s) => s.province === name,
                              ).length
                              setHoveredRegion(
                                count > 0 ? `${name} · 已点亮 ${count} 城` : `${name} · 点击预览轮廓`,
                              )
                            }}
                            onMouseLeave={() => setHoveredRegion(null)}
                            onClick={() => handleClickRegion(name)}
                          />
                        )
                      })}
                    </g>

                    {/* City glowing pins */}
                    <g>
                      {chinaSpots.map((spot) => {
                        const projected = chinaProjection([spot.lng, spot.lat])
                        if (!projected) return null
                        const [cx, cy] = projected
                        const active = selectedSpot?.id === spot.id
                        const pinColor = active ? mapColors.pinActive : mapColors.pin
                        return (
                          <g
                            key={spot.id}
                            transform={`translate(${cx}, ${cy})`}
                            onClick={() => handleSelectSpot(spot)}
                            onMouseEnter={() =>
                              setHoveredRegion(`${spot.city} · ${spot.province}`)
                            }
                            onMouseLeave={() => setHoveredRegion(null)}
                            className="cursor-pointer"
                          >
                            {active && (
                              <circle
                                r={14}
                                fill={pinColor}
                                opacity={0.22}
                                className="animate-ping"
                              />
                            )}
                            <circle r={active ? 9 : 6.5} fill={pinColor} opacity={0.22} />
                            <circle
                              r={active ? 4.8 : 3.6}
                              fill={pinColor}
                              stroke={theme === 'dark' ? '#0b0b0d' : '#faf9f6'}
                              strokeWidth={1.6}
                            />
                            <text
                              x={8}
                              y={4}
                              fontSize={active ? 12 : 10.5}
                              fontWeight={active ? 600 : 500}
                              fill={
                                theme === 'dark'
                                  ? active
                                    ? '#fde68a'
                                    : '#e4e4e7'
                                  : active
                                    ? '#92400e'
                                    : '#292524'
                              }
                              className="pointer-events-none select-none font-sans"
                            >
                              {spot.city}
                            </text>
                          </g>
                        )
                      })}
                    </g>
                  </svg>
                ) : (
                  <div className="flex h-[360px] items-center justify-center font-mono text-xs text-ink-muted">
                    正在加载中国矢量地图...
                  </div>
                )
              ) : (
                <svg
                  viewBox="0 0 800 540"
                  className="h-auto w-full select-none"
                  role="img"
                  aria-label="世界足迹地图"
                >
                  <g>
                    {WORLD_GEO.features.map((feat, idx) => {
                      const name = feat.properties?.name || ''
                      const d = worldPathGen(feat) || ''
                      if (!d || name === 'Antarctica') return null
                      const isVisited = Boolean(name && visitedCountries.has(name))
                      const isSelected = Boolean(name && selectedRegionName === name)
                      const isHovered = Boolean(name && hoveredRegion?.includes(name))

                      const fill = isSelected
                        ? isVisited
                          ? mapColors.selected
                          : mapColors.unvisitedSelected
                        : isVisited
                          ? isHovered
                            ? mapColors.visitedHover
                            : mapColors.visited
                          : isHovered
                            ? mapColors.landHover
                            : mapColors.land

                      return (
                        <path
                          key={`${name}-${idx}`}
                          d={d}
                          fill={fill}
                          stroke={
                            isSelected || isVisited
                              ? mapColors.visitedStroke
                              : mapColors.stroke
                          }
                          strokeWidth={isSelected ? 1.3 : 0.6}
                          className="cursor-pointer transition-colors duration-200"
                          onMouseEnter={() => {
                            if (!name) return
                            const count = travels.filter((s) => s.country === name).length
                            setHoveredRegion(
                              count > 0 ? `${name} · 已点亮 ${count} 城` : `${name} · 点击预览轮廓`,
                            )
                          }}
                          onMouseLeave={() => setHoveredRegion(null)}
                          onClick={() => handleClickRegion(name)}
                        />
                      )
                    })}
                  </g>

                  <g>
                    {travels.map((spot) => {
                      const projected = worldProjection([spot.lng, spot.lat])
                      if (!projected) return null
                      const [cx, cy] = projected
                      const active = selectedSpot?.id === spot.id
                      const pinColor = active ? mapColors.pinActive : mapColors.pin
                      return (
                        <g
                          key={spot.id}
                          transform={`translate(${cx}, ${cy})`}
                          onClick={() => handleSelectSpot(spot)}
                          onMouseEnter={() =>
                            setHoveredRegion(`${spot.city} · ${spot.countryLabel}`)
                          }
                          onMouseLeave={() => setHoveredRegion(null)}
                          className="cursor-pointer"
                        >
                          {active && (
                            <circle
                              r={13}
                              fill={pinColor}
                              opacity={0.24}
                              className="animate-ping"
                            />
                          )}
                          <circle r={active ? 8 : 5.5} fill={pinColor} opacity={0.24} />
                          <circle
                            r={active ? 4.5 : 3.2}
                            fill={pinColor}
                            stroke={theme === 'dark' ? '#0b0b0d' : '#faf9f6'}
                            strokeWidth={1.5}
                          />
                          {active && (
                            <text
                              x={8}
                              y={4}
                              fontSize={11.5}
                              fontWeight={600}
                              fill={theme === 'dark' ? '#fde68a' : '#92400e'}
                              className="pointer-events-none select-none font-sans"
                            >
                              {spot.city}
                            </text>
                          )}
                        </g>
                      )
                    })}
                  </g>
                </svg>
              )}
            </div>

            {/* Quick visited city pills */}
            <div className="flex flex-wrap items-center gap-2">
              {visibleSpots.map((spot) => {
                const active = selectedSpot?.id === spot.id
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => handleSelectSpot(spot)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs transition ${
                      active
                        ? 'bg-accent font-semibold text-paper dark:text-obsidian shadow-sm'
                        : 'border border-line bg-surface text-ink-muted hover:border-accent/60 hover:text-ink'
                    }`}
                  >
                    <MapPin className="h-3 w-3" />
                    {spot.city}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Right: Magnified Single-Region Silhouette + Floating Polaroid Photos */}
          <div className="flex flex-col gap-4 rounded-2xl border border-line/80 bg-surface-elevated/45 p-4 sm:p-5">
            {/* 1. Extracted Single-Region Silhouette Stage */}
            <RegionSilhouetteStage
              regionFeature={activeRegionFeature}
              regionLabel={selectedRegionName || '请选择地区'}
              scope={scope}
              regionSpots={regionSpots}
              activeSpotId={selectedSpot?.id ?? null}
              theme={theme}
              onSelectSpot={(id) => setSelectedId(id)}
            />

            {/* 2. Floating Photo Cards & Journal Details */}
            {selectedSpot ? (
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedSpot.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.26 }}
                  className="flex flex-1 flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5 px-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-accent">
                        {selectedSpot.tag || '已点亮'}
                      </span>
                      <span className="flex items-center gap-1 text-ink-muted">
                        <Calendar className="h-3 w-3" />
                        {selectedSpot.date}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <h3 className="font-serif text-2xl font-semibold text-ink">
                          {selectedSpot.city}
                        </h3>
                        <span className="text-xs text-ink-muted">
                          {selectedSpot.countryLabel}
                          {selectedSpot.province ? ` · ${selectedSpot.province}` : ''}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-ink-muted/80">
                        {formatCoord(selectedSpot.lng, selectedSpot.lat)}
                      </span>
                    </div>

                    {regionSpots.length > 1 && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {regionSpots.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setSelectedId(s.id)}
                            className={`rounded-full px-2.5 py-0.5 text-[11px] transition ${
                              s.id === selectedSpot.id
                                ? 'bg-accent-warm/20 font-medium text-accent-warm'
                                : 'border border-line bg-surface text-ink-muted hover:text-ink'
                            }`}
                          >
                            {s.city}
                          </button>
                        ))}
                      </div>
                    )}

                    <p className="text-[13px] leading-6 text-ink/85">{selectedSpot.note}</p>
                  </div>

                  {/* Polaroid floating photo cards */}
                  {selectedSpot.photos.length > 0 ? (
                    <div
                      className={`grid gap-3 pt-1 ${
                        selectedSpot.photos.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                      }`}
                    >
                      {selectedSpot.photos.map((photo, idx) => {
                        const tiltDeg =
                          selectedSpot.photos.length === 1
                            ? 0
                            : idx % 2 === 0
                              ? -1.2
                              : 1.2
                        return (
                          <motion.button
                            key={`${photo.url}-${idx}`}
                            type="button"
                            data-cursor="ZOOM"
                            initial={{ opacity: 0, y: 16, rotate: tiltDeg * 1.4 }}
                            animate={{ opacity: 1, y: 0, rotate: tiltDeg }}
                            whileHover={{ y: -4, rotate: 0, scale: 1.015 }}
                            transition={{
                              type: 'spring',
                              stiffness: 320,
                              damping: 24,
                              delay: idx * 0.06,
                            }}
                            onClick={() =>
                              openPhotoLightbox(
                                selectedSpot.photos,
                                idx,
                                `${selectedSpot.city} · ${selectedSpot.date}`,
                              )
                            }
                            className="group relative rounded-xl border border-line/90 bg-surface p-2 pb-2.5 text-left shadow-md transition-shadow hover:shadow-xl"
                          >
                            <div
                              className={`relative overflow-hidden rounded-lg bg-surface-elevated ${
                                selectedSpot.photos.length === 1
                                  ? 'aspect-[16/10]'
                                  : 'aspect-[4/3]'
                              }`}
                            >
                              <img
                                src={resolveAssetUrl(photo.url)}
                                alt={photo.caption || selectedSpot.city}
                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                              />
                              <span className="absolute right-2 top-2 rounded-full bg-black/55 p-1.5 text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
                                <Expand className="h-3 w-3" />
                              </span>
                            </div>
                            <div className="mt-2 flex items-center justify-between gap-2 px-0.5">
                              <span className="truncate font-serif text-[11px] text-ink-muted">
                                {photo.caption || `${selectedSpot.city} 影像`}
                              </span>
                              <span className="shrink-0 font-mono text-[9px] text-ink-muted/65">
                                #{idx + 1}
                              </span>
                            </div>
                          </motion.button>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-line py-7 text-center text-xs text-ink-muted">
                      暂未上传当地照片，可在 #admin 后台添加
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            ) : (
              <motion.div
                key={`empty-${selectedRegionName}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line/90 bg-surface/60 px-5 py-8 text-center"
              >
                <span className="rounded-full border border-line bg-surface-elevated px-3 py-0.5 font-mono text-[10px] text-ink-muted">
                  尚未点亮
                </span>
                <p className="font-serif text-lg font-medium text-ink">
                  {selectedRegionName}
                </p>
                <p className="max-w-xs text-xs leading-6 text-ink-muted">
                  这里还没有留下旅行照片与文字，期待下一次出发（或前往 #admin 后台「足迹地图」点亮它）。
                </p>
                {visibleSpots[0] && (
                  <button
                    type="button"
                    onClick={() => handleSelectSpot(visibleSpots[0])}
                    className="mt-1 rounded-full border border-line bg-surface px-4 py-1.5 text-xs text-ink transition hover:border-accent"
                  >
                    回到已点亮城市（{visibleSpots[0].city}）
                  </button>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* ==================== PART B: LIFE MOMENTS FEED ==================== */}
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-serif text-2xl font-medium text-ink">精选生活瞬间</h3>
            <p className="mt-1 text-xs text-ink-muted">
              摄影定格、近期单曲循环与科研之外的日常切片
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {MOMENT_FILTERS.map((cat) => {
              const active = momentFilter === cat
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setMomentFilter(cat)}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'text-paper dark:text-obsidian'
                      : 'border border-line text-ink-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="moment-filter-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-full bg-accent"
                    />
                  )}
                  {cat}
                </button>
              )
            })}
          </div>
        </div>

        <motion.div layout className="grid gap-5 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filteredMoments.map((m) => {
              const isPhoto = m.kind === '摄影'
              const isMusic = m.kind === '音乐'
              return (
                <motion.div
                  layout
                  key={m.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.24 }}
                >
                  <SpotlightCard className="flex h-full flex-col overflow-hidden">
                    {m.imageUrl && (
                      <button
                        type="button"
                        data-cursor="ZOOM"
                        onClick={() =>
                          openPhotoLightbox(
                            [{ url: m.imageUrl!, caption: `${m.title} — ${m.note}` }],
                            0,
                            m.title,
                          )
                        }
                        className="group relative aspect-[16/9] w-full overflow-hidden border-b border-line/70 bg-surface-elevated text-left"
                      >
                        <img
                          src={resolveAssetUrl(m.imageUrl)}
                          alt={m.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <span className="absolute right-3 top-3 rounded-full bg-black/55 p-2 text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
                          <Expand className="h-3.5 w-3.5" />
                        </span>
                      </button>
                    )}

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="mb-3 flex items-center justify-between font-mono text-[11px]">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 ${
                              isMusic
                                ? 'border-accent-warm/40 bg-accent-warm/10 text-accent-warm'
                                : isPhoto
                                  ? 'border-accent/40 bg-accent/10 text-accent'
                                  : 'border-line bg-surface-elevated text-ink-muted'
                            }`}
                          >
                            {isPhoto ? (
                              <Camera className="h-3 w-3" />
                            ) : isMusic ? (
                              <Music className="h-3 w-3" />
                            ) : (
                              <Sparkles className="h-3 w-3" />
                            )}
                            {m.kind}
                          </span>
                          <span className="text-ink-muted">{m.date}</span>
                        </div>

                        <h4 className="font-serif text-lg font-semibold leading-snug text-ink">
                          {m.title}
                        </h4>
                        {m.subtitle && (
                          <p className="mt-1 font-mono text-[11px] text-ink-muted">
                            {m.subtitle}
                          </p>
                        )}
                        <p className="mt-3 text-sm leading-relaxed text-ink/85">{m.note}</p>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {m.location && (
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-ink-muted">
                              <MapPin className="h-3 w-3 text-accent" />
                              {m.location}
                            </span>
                          )}
                          {m.tags.map((t) => (
                            <span
                              key={t}
                              className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] text-ink-muted"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>

                        {m.link && (
                          <a
                            href={m.link}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[11px] text-accent hover:underline"
                          >
                            {isMusic ? '去听听' : '查看'}
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </SpotlightCard>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}
