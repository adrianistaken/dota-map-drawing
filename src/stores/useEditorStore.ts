import { defineStore } from 'pinia'
import { ref } from 'vue'
import { loadStateFromStorage } from '../utils/persistence'
import { mapIconFiles, mapIconPath, type MapIconFolder } from '../data/mapIcons'
import { reportError } from '../utils/errorHandler'
import { getTILineups, selectRandomLineup, getPositionTemplates, randomizePosition } from '../utils/tiLineups'

export type Tool = 'draw' | 'erase' | 'icon'
export type BrushType = 'standard' | 'dotted' | 'arrow'

const HERO_ICON_DEFAULT_SIZE = 64

const findMapIconMeta = (folder: MapIconFolder, filename: string) =>
  mapIconFiles.find(icon => icon.folder === folder && icon.filename === filename)

const buildAutoIcon = (folder: MapIconFolder, filename: string, preset: { id: string; x: number; y: number }, category?: AutoIconCategory): Icon => {
  const meta = findMapIconMeta(folder, filename)
  // Determine shrink amount: neutral camps shrink by 4px, others by 8px
  const shrinkBy = category === 'neutralCamps' ? 4 : 8

  // Only shrink icons that are NOT runes
  const shouldShrink = category !== undefined && category !== 'runes'

  let size = meta?.size
  let width = meta?.width
  let height = meta?.height
  const x = preset.x
  const y = preset.y

  if (shouldShrink) {
    // Adjust size/width/height
    if (size !== undefined) {
      size = Math.max(1, size - shrinkBy) // Ensure size doesn't go below 1
    }
    if (width !== undefined) {
      width = Math.max(1, width - shrinkBy)
    }
    if (height !== undefined) {
      height = Math.max(1, height - shrinkBy)
    }
  }

  return {
    id: preset.id,
    x,
    y,
    image: mapIconPath(folder, filename),
    size,
    width,
    height
  }
}

type AutoIconCategory = 'buildings' | 'watchers' | 'structures' | 'neutralCamps' | 'runes'

const AUTO_ICON_PRESETS: Record<AutoIconCategory, Icon[]> = {
  buildings: [
    // Dire ancients/towers
    buildAutoIcon('runes', '60px-Ancient_mapicon_dota2_gameasset red.png', {
      id: 'auto-ancient-dire',
      x: 737.79,
      y: 163.76
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_45_mapicon_dota2_gameasse redt.png', {
      id: 'auto-tower-dire-t4-left',
      x: 710.70,
      y: 178.05
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_45_mapicon_dota2_gameasse redt.png', {
      id: 'auto-tower-dire-t4-right',
      x: 729.01,
      y: 193.82
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_45_mapicon_dota2_gameasse redt.png', {
      id: 'auto-tower-dire-t3-mid',
      x: 569.00,
      y: 327.00
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_45_mapicon_dota2_gameasse redt.png', {
      id: 'auto-tower-dire-t2-mid',
      x: 665.99,
      y: 230.91
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_45_mapicon_dota2_gameasse redt.png', {
      id: 'auto-tower-dire-t1-mid',
      x: 470.00,
      y: 401.00
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_90_mapicon_dota2_gameasset red.png', {
      id: 'auto-tower90-dire-1',
      x: 628.41,
      y: 123.99
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_90_mapicon_dota2_gameasset red.png', {
      id: 'auto-tower90-dire-2',
      x: 437.00,
      y: 109.67
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_90_mapicon_dota2_gameasset red.png', {
      id: 'auto-tower90-dire-3',
      x: 150.00,
      y: 123.86
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_90_mapicon_dota2_gameasset red.png', {
      id: 'auto-tower90-dire-4',
      x: 783.67,
      y: 288.67
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_90_mapicon_dota2_gameasset red.png', {
      id: 'auto-tower90-dire-5',
      x: 779.35,
      y: 421.87
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_90_mapicon_dota2_gameasset red.png', {
      id: 'auto-tower90-dire-6',
      x: 780.77,
      y: 560.79
    }, 'buildings'),
    // Radiant ancients/towers
    buildAutoIcon('runes', '60px-Ancient_mapicon_dota2_gameasse greent.png', {
      id: 'auto-ancient-radiant',
      x: 122.45,
      y: 732.82
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_45_mapicon_dota2_gameasset green.png', {
      id: 'auto-tower-radiant-t4-left',
      x: 129.95,
      y: 706.90
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_45_mapicon_dota2_gameasset green.png', {
      id: 'auto-tower-radiant-t4-right',
      x: 147.25,
      y: 724.69
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_45_mapicon_dota2_gameasset green.png', {
      id: 'auto-tower-radiant-t3-mid',
      x: 187.63,
      y: 657.12
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_45_mapicon_dota2_gameasset green.png', {
      id: 'auto-tower-radiant-t2-mid',
      x: 258.35,
      y: 581.40
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_45_mapicon_dota2_gameasset green.png', {
      id: 'auto-tower-radiant-t1-mid',
      x: 354.72,
      y: 509.57
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_90_mapicon_dota2_gameasse greent.png', {
      id: 'auto-tower90-radiant-1',
      x: 86.58,
      y: 624.87
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_90_mapicon_dota2_gameasse greent.png', {
      id: 'auto-tower90-radiant-2',
      x: 92.40,
      y: 484.91
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_90_mapicon_dota2_gameasse greent.png', {
      id: 'auto-tower90-radiant-3',
      x: 104.26,
      y: 345.43
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_90_mapicon_dota2_gameasse greent.png', {
      id: 'auto-tower90-radiant-4',
      x: 229.02,
      y: 766.88
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_90_mapicon_dota2_gameasse greent.png', {
      id: 'auto-tower90-radiant-5',
      x: 412.28,
      y: 773.41
    }, 'buildings'),
    buildAutoIcon('map', 'Tower_90_mapicon_dota2_gameasse greent.png', {
      id: 'auto-tower90-radiant-6',
      x: 697.21,
      y: 774.60
    }, 'buildings')
  ],
  watchers: [
    buildAutoIcon('map', 'Watcher_mapicon_dota2_gameasset.png', { id: 'auto-watcher-1', x: 482.80, y: 663.61 }, 'watchers'),
    buildAutoIcon('map', 'Watcher_mapicon_dota2_gameasset.png', { id: 'auto-watcher-2', x: 790.39, y: 795.41 }, 'watchers'),
    buildAutoIcon('map', 'Watcher_mapicon_dota2_gameasset.png', { id: 'auto-watcher-3', x: 850.18, y: 529.93 }, 'watchers'),
    buildAutoIcon('map', 'Watcher_mapicon_dota2_gameasset.png', { id: 'auto-watcher-4', x: 470.07, y: 848.60 }, 'watchers'),
    buildAutoIcon('map', 'Watcher_mapicon_dota2_gameasset.png', { id: 'auto-watcher-5', x: 240.88, y: 439.10 }, 'watchers'),
    buildAutoIcon('map', 'Watcher_mapicon_dota2_gameasset.png', { id: 'auto-watcher-6', x: 15.21, y: 390.03 }, 'watchers'),
    buildAutoIcon('map', 'Watcher_mapicon_dota2_gameasset.png', { id: 'auto-watcher-7', x: 576.62, y: 476.17 }, 'watchers'),
    buildAutoIcon('map', 'Watcher_mapicon_dota2_gameasset.png', { id: 'auto-watcher-8', x: 353.06, y: 232.35 }, 'watchers'),
    buildAutoIcon('map', 'Watcher_mapicon_dota2_gameasset.png', { id: 'auto-watcher-9', x: 387.08, y: 52.70 }, 'watchers'),
    buildAutoIcon('map', 'Watcher_mapicon_dota2_gameasset.png', { id: 'auto-watcher-10', x: 88.46, y: 85.47 }, 'watchers')
  ],
  structures: [
    buildAutoIcon('runes', 'Wisdom_Rune_mapicon_dota2_gameasset.png', {
      id: 'auto-wisdom-1',
      x: 14.41,
      y: 370.99
    }, 'structures'),
    buildAutoIcon('runes', 'Wisdom_Rune_mapicon_dota2_gameasset.png', {
      id: 'auto-wisdom-2',
      x: 874.70,
      y: 515.75
    }, 'structures'),
    buildAutoIcon('map', 'tormentor minimap icon.png', {
      id: 'auto-tormentor-1',
      x: 14.53,
      y: 84.51
    }, 'structures'),
    buildAutoIcon('map', 'tormentor minimap icon.png', {
      id: 'auto-tormentor-2',
      x: 845.96,
      y: 757.88
    }, 'structures'),
    buildAutoIcon('map', 'Warp_Gate_mapicon_dota2_gameasset.png', {
      id: 'auto-warp-1',
      x: 579.94,
      y: 868.01
    }, 'structures'),
    buildAutoIcon('map', 'Warp_Gate_mapicon_dota2_gameasset.png', {
      id: 'auto-warp-2',
      x: 289.19,
      y: -2.10
    }, 'structures'),
    buildAutoIcon('map', 'Lotus_Pool_mapicon_dota2_gameasset.png', {
      id: 'auto-lotus-1',
      x: 30.32,
      y: 203.46
    }, 'structures'),
    buildAutoIcon('map', 'Lotus_Pool_mapicon_dota2_gameasset.png', {
      id: 'auto-lotus-2',
      x: 830.35,
      y: 671.08
    }, 'structures')
  ],
  neutralCamps: [
    buildAutoIcon('map', 'Neutral_Camp_(medium)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-medium-1', x: 96.09, y: 12.30
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(small)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-small-1', x: 185.95, y: -2.93
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(medium)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-medium-2', x: 449.62, y: -0.97
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(medium)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-medium-3', x: 543.32, y: 11.30
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(medium)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-medium-4', x: 512.74, y: 202.08
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(large)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-large-1', x: 495.74, y: 302.35
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(large)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-large-2', x: 157.63, y: 217.01
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(large)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-large-3', x: -6.00, y: 463.26
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(large)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-large-4', x: 360.38, y: 614.43
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(large)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-large-5', x: 682.11, y: 624.81
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(large)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-large-6', x: 851.99, y: 432.68
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(medium)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-medium-5', x: 292.43, y: 227.11
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(medium)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-medium-6', x: 609.79, y: 497.23
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(medium)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-medium-7', x: 791.32, y: 847.27
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(medium)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-medium-8', x: 378.76, y: 831.91
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(medium)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-medium-9', x: 305.79, y: 867.68
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(medium)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-medium-10', x: 329.10, y: 681.05
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(medium)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-medium-11', x: 439.19, y: 709.56
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(medium)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-medium-12', x: 221.19, y: 364.07
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(medium)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-medium-13', x: 389.98, y: 164.55
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(small)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-small-2', x: 224.14, y: 157.70
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(small)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-small-3', x: 874.28, y: 340.68
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(small)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-small-4', x: 668.67, y: 869.47
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(small)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-small-5', x: 10.32, y: 557.80
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(ancient)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-ancient-1', x: 158.31, y: 444.21
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(small)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-small-6', x: 648.32, y: 707.01
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(medium)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-medium-14', x: 541.43, y: 645.49
    }, 'neutralCamps'),
    buildAutoIcon('map', 'Neutral_Camp_(ancient)_mapicon_dota2_gameasset.png', {
      id: 'auto-neutral-ancient-2', x: 654.48, y: 426.08
    }, 'neutralCamps')
  ],
  runes: [
    // Water Runes
    buildAutoIcon('runes', 'Water_Rune_mapicon_dota2_gameasset.png', {
      id: 'auto-water-1',
      x: 327.36,
      y: 361.91
    }, 'runes'),
    buildAutoIcon('runes', 'Water_Rune_mapicon_dota2_gameasset.png', {
      id: 'auto-water-2',
      x: 498.60,
      y: 495.09
    }, 'runes'),
    // Bounty Runes
    buildAutoIcon('runes', 'Bounty_Rune_mapicon_dota2_gameasset.png', {
      id: 'auto-bounty-1',
      x: 387.23,
      y: 193.15
    }, 'runes'),
    buildAutoIcon('runes', 'Bounty_Rune_mapicon_dota2_gameasset.png', {
      id: 'auto-bounty-2',
      x: 447.34,
      y: 671.09
    }, 'runes')
  ]
}

export interface HeroSelection {
  id: string
  name: string
  image: string
}

export interface MapIconSelection {
  id: string
  name: string
  image: string
  size?: number
  width?: number
  height?: number
  paletteSize?: number
}

export interface Stroke {
  id: string
  points: number[]
  color: string
  strokeWidth: number
  brushType?: BrushType
  arrowAngle?: number
}

export interface Icon {
  id: string
  x: number
  y: number
  image: string
  size?: number
  width?: number
  height?: number
}

interface StateSnapshot {
  strokes: Stroke[]
  icons: Icon[]
}

export const useEditorStore = defineStore('editor', () => {
  // Tool state
  const currentTool = ref<Tool>('draw')
  const brushColorOptions = ['#ff2929', '#51ff45'] as const
  const brushColorIndex = ref(0)
  const brushColor = ref<string>(brushColorOptions[brushColorIndex.value])
  const brushSize = ref<number>(5)
  const brushType = ref<BrushType>('standard')
  const heroIconSize = ref<number>(HERO_ICON_DEFAULT_SIZE)
  const selectedHero = ref<HeroSelection | null>(null)
  const selectedMapIcon = ref<MapIconSelection | null>(null)
  const autoPlaceBuildings = ref(false)
  const autoPlaceWatchers = ref(false)
  const autoPlaceStructures = ref(false)
  const autoPlaceNeutralCamps = ref(false)
  const autoPlaceRunes = ref(false)
  const lockIcons = ref(false)
  const lastGeneratedTournament = ref<string | null>(null)

  // Drawing state
  const strokes = ref<Stroke[]>([])
  const icons = ref<Icon[]>([])

  // Undo/Redo state
  const undoStack = ref<StateSnapshot[]>([])
  const redoStack = ref<StateSnapshot[]>([])

  // Map state
  const useSimpleMap = ref(false)

  // Persistence: save current state to boards storage
  // Note: Legacy localStorage saving has been removed - boards store handles all persistence
  const persistState = () => {
    // Use dynamic import to avoid circular dependency at module load time
    // The import is cached by the browser/bundler, so subsequent calls are fast
    import('./useBoardsStore')
      .then(({ useBoardsStore }) => {
        const boardsStore = useBoardsStore()
        if (boardsStore.isInitialized) {
          boardsStore.autoSaveCurrentBoard()
        }
      })
      .catch((err) => {
        reportError(err, {
          source: 'EditorStore',
          operation: 'dynamic import of BoardsStore',
          level: 'error'
        })
      })
  }

  // Persistence: load state from storage
  const loadState = () => {
    const savedState = loadStateFromStorage()
    if (savedState) {
      // Restore strokes and icons
      strokes.value = savedState.strokes
      icons.value = savedState.icons

      // Restore preferences
      if (savedState.preferences) {
        brushColor.value = savedState.preferences.brushColor
        brushSize.value = savedState.preferences.brushSize
        brushType.value = savedState.preferences.brushType
        heroIconSize.value = savedState.preferences.heroIconSize ?? HERO_ICON_DEFAULT_SIZE
        useSimpleMap.value = savedState.preferences.useSimpleMap
        const legacyAutoPlace = savedState.preferences.autoPlaceIcons ?? false
        autoPlaceBuildings.value = savedState.preferences.autoPlaceBuildings ?? legacyAutoPlace
        autoPlaceWatchers.value = savedState.preferences.autoPlaceWatchers ?? legacyAutoPlace
        autoPlaceStructures.value = savedState.preferences.autoPlaceStructures ?? legacyAutoPlace
        autoPlaceNeutralCamps.value = savedState.preferences.autoPlaceNeutralCamps ?? legacyAutoPlace
        autoPlaceRunes.value = savedState.preferences.autoPlaceRunes ?? legacyAutoPlace
        lockIcons.value = savedState.preferences.lockIcons ?? false
      }
    }
  }

  // Tool actions
  const setTool = (tool: Tool) => {
    if (tool !== 'icon') {
      selectedHero.value = null
      selectedMapIcon.value = null
    }
    currentTool.value = tool
  }

  const selectHero = (hero: HeroSelection) => {
    selectedHero.value = hero
    selectedMapIcon.value = null
    currentTool.value = 'icon'
  }

  const selectMapIcon = (mapIcon: MapIconSelection) => {
    selectedMapIcon.value = mapIcon
    selectedHero.value = null
    currentTool.value = 'icon'
  }

  const setBrushColor = (color: string) => {
    const index = brushColorOptions.findIndex(option => option.toLowerCase() === color.toLowerCase())
    if (index !== -1) {
      brushColorIndex.value = index
      brushColor.value = brushColorOptions[index]
      persistState()
    }
  }

  const toggleBrushColor = () => {
    brushColorIndex.value = (brushColorIndex.value + 1) % brushColorOptions.length
    brushColor.value = brushColorOptions[brushColorIndex.value]
    persistState()
  }

  const setBrushSize = (size: number) => {
    brushSize.value = size
    persistState()
  }

  const setBrushType = (type: BrushType) => {
    brushType.value = type
    persistState()
  }

  // Stroke actions
  const addStroke = (stroke: Stroke) => {
    saveState()
    strokes.value.push(stroke)
    // Clear redo stack when new action is performed
    redoStack.value = []
    persistState()
  }

  const removeStroke = (id: string) => {
    saveState()
    strokes.value = strokes.value.filter(s => s.id !== id)
    redoStack.value = []
    persistState()
  }

  // Icon actions
  const addIcon = (icon: Icon) => {
    saveState()
    icons.value.push(icon)
    redoStack.value = []
    persistState()
  }

  const updateIconPosition = (id: string, x: number, y: number) => {
    const icon = icons.value.find(i => i.id === id)
    if (icon) {
      // Only save state on first position update (when drag starts)
      // We'll handle this in the component to avoid saving on every mousemove
      icon.x = x
      icon.y = y
      // Note: persistState is called after drag ends in MapCanvas component
    }
  }

  const removeIcon = (id: string) => {
    saveState()
    icons.value = icons.value.filter(i => i.id !== id)
    redoStack.value = []
    persistState()
  }

  const addAutoIconsForCategory = (category: AutoIconCategory) => {
    const presets = AUTO_ICON_PRESETS[category]
    const existingIds = new Set(icons.value.map(icon => icon.id))
    const missingIcons = presets.filter(icon => !existingIds.has(icon.id))
    if (missingIcons.length === 0) return

    saveState()
    icons.value.push(...missingIcons.map(icon => ({ ...icon })))
    redoStack.value = []
    persistState()
  }

  const removeAutoIconsForCategory = (category: AutoIconCategory) => {
    const presetIds = new Set(AUTO_ICON_PRESETS[category].map(icon => icon.id))
    const hasIcons = icons.value.some(icon => presetIds.has(icon.id))
    if (!hasIcons) return

    saveState()
    icons.value = icons.value.filter(icon => !presetIds.has(icon.id))
    redoStack.value = []
    persistState()
  }

  const ensureAutoPlacedIcons = () => {
    if (autoPlaceBuildings.value) addAutoIconsForCategory('buildings')
    if (autoPlaceWatchers.value) addAutoIconsForCategory('watchers')
    if (autoPlaceStructures.value) addAutoIconsForCategory('structures')
    if (autoPlaceNeutralCamps.value) addAutoIconsForCategory('neutralCamps')
    if (autoPlaceRunes.value) addAutoIconsForCategory('runes')
  }

  const toggleAutoPlaceBuildings = () => {
    autoPlaceBuildings.value = !autoPlaceBuildings.value
    if (autoPlaceBuildings.value) {
      addAutoIconsForCategory('buildings')
    } else {
      removeAutoIconsForCategory('buildings')
    }
    persistState()
  }

  const toggleAutoPlaceWatchers = () => {
    autoPlaceWatchers.value = !autoPlaceWatchers.value
    if (autoPlaceWatchers.value) {
      addAutoIconsForCategory('watchers')
    } else {
      removeAutoIconsForCategory('watchers')
    }
    persistState()
  }

  const toggleAutoPlaceStructures = () => {
    autoPlaceStructures.value = !autoPlaceStructures.value
    if (autoPlaceStructures.value) {
      addAutoIconsForCategory('structures')
    } else {
      removeAutoIconsForCategory('structures')
    }
    persistState()
  }

  const toggleAutoPlaceNeutralCamps = () => {
    autoPlaceNeutralCamps.value = !autoPlaceNeutralCamps.value
    if (autoPlaceNeutralCamps.value) {
      addAutoIconsForCategory('neutralCamps')
    } else {
      removeAutoIconsForCategory('neutralCamps')
    }
    persistState()
  }

  const toggleAutoPlaceRunes = () => {
    autoPlaceRunes.value = !autoPlaceRunes.value
    if (autoPlaceRunes.value) {
      addAutoIconsForCategory('runes')
    } else {
      removeAutoIconsForCategory('runes')
    }
    persistState()
  }

  const toggleLockIcons = () => {
    lockIcons.value = !lockIcons.value
    persistState()
  }

  // Undo/Redo actions
  const saveState = () => {
    const snapshot: StateSnapshot = {
      strokes: JSON.parse(JSON.stringify(strokes.value)),
      icons: JSON.parse(JSON.stringify(icons.value))
    }
    undoStack.value.push(snapshot)
    // Limit undo stack size to prevent memory issues
    if (undoStack.value.length > 50) {
      undoStack.value.shift()
    }
  }

  const setHeroIconSize = (size: number, saveToHistory: boolean = true) => {
    heroIconSize.value = size

    const hasHeroIcons = icons.value.some(icon => icon.image.includes('/images/icons/heroes/'))
    if (hasHeroIcons) {
      if (saveToHistory) {
        saveState()
      }
      icons.value = icons.value.map(icon => {
        if (icon.image.includes('/images/icons/heroes/')) {
          // Calculate current center position
          const currentWidth = icon.width ?? icon.size ?? HERO_ICON_DEFAULT_SIZE
          const currentHeight = icon.height ?? icon.size ?? HERO_ICON_DEFAULT_SIZE
          const centerX = icon.x + currentWidth / 2
          const centerY = icon.y + currentHeight / 2

          // Adjust position to keep center in the same place
          const newX = centerX - size / 2
          const newY = centerY - size / 2

          return { ...icon, x: newX, y: newY, width: size, height: size, size }
        }
        return icon
      })
      if (saveToHistory) {
        redoStack.value = []
      }
    }

    persistState()
  }

  // Helper function to check if any icons from a category exist
  const hasIconsForCategory = (category: AutoIconCategory): boolean => {
    const presetIds = new Set(AUTO_ICON_PRESETS[category].map(icon => icon.id))
    return icons.value.some(icon => presetIds.has(icon.id))
  }

  // Helper function to sync hero icon size from actual hero icons
  const syncHeroIconSize = () => {
    const heroIcon = icons.value.find(icon => icon.image.includes('/images/icons/heroes/'))
    if (heroIcon) {
      // Get the size from the hero icon (width, height, or size property)
      const iconSize = heroIcon.width ?? heroIcon.height ?? heroIcon.size ?? HERO_ICON_DEFAULT_SIZE
      if (heroIconSize.value !== iconSize) {
        heroIconSize.value = iconSize
      }
    }
  }

  // Helper function to sync toggleable states with actual icon presence
  const syncToggleableStates = () => {
    // Sync each toggleable: turn on if icons exist, turn off if they don't
    const hasBuildings = hasIconsForCategory('buildings')
    if (autoPlaceBuildings.value !== hasBuildings) {
      autoPlaceBuildings.value = hasBuildings
    }

    const hasWatchers = hasIconsForCategory('watchers')
    if (autoPlaceWatchers.value !== hasWatchers) {
      autoPlaceWatchers.value = hasWatchers
    }

    const hasStructures = hasIconsForCategory('structures')
    if (autoPlaceStructures.value !== hasStructures) {
      autoPlaceStructures.value = hasStructures
    }

    const hasNeutralCamps = hasIconsForCategory('neutralCamps')
    if (autoPlaceNeutralCamps.value !== hasNeutralCamps) {
      autoPlaceNeutralCamps.value = hasNeutralCamps
    }

    const hasRunes = hasIconsForCategory('runes')
    if (autoPlaceRunes.value !== hasRunes) {
      autoPlaceRunes.value = hasRunes
    }
  }

  const undo = () => {
    if (undoStack.value.length === 0) return

    // Save current state to redo stack
    const currentSnapshot: StateSnapshot = {
      strokes: JSON.parse(JSON.stringify(strokes.value)),
      icons: JSON.parse(JSON.stringify(icons.value))
    }
    redoStack.value.push(currentSnapshot)

    // Restore previous state
    const previousSnapshot = undoStack.value.pop()!
    strokes.value = previousSnapshot.strokes
    icons.value = previousSnapshot.icons

    // Sync toggleable states after restoring icons
    syncToggleableStates()
    // Sync hero icon size from restored icons
    syncHeroIconSize()

    persistState()
  }

  const redo = () => {
    if (redoStack.value.length === 0) return

    // Save current state to undo stack
    const currentSnapshot: StateSnapshot = {
      strokes: JSON.parse(JSON.stringify(strokes.value)),
      icons: JSON.parse(JSON.stringify(icons.value))
    }
    undoStack.value.push(currentSnapshot)

    // Restore next state
    const nextSnapshot = redoStack.value.pop()!
    strokes.value = nextSnapshot.strokes
    icons.value = nextSnapshot.icons

    // Sync toggleable states after restoring icons
    syncToggleableStates()
    // Sync hero icon size from restored icons
    syncHeroIconSize()

    persistState()
  }

  // Clear actions
  const clearMap = () => {
    saveState()
    strokes.value = []
    icons.value = []
    redoStack.value = []
    // Turn off all toggleables
    autoPlaceBuildings.value = false
    autoPlaceWatchers.value = false
    autoPlaceStructures.value = false
    autoPlaceNeutralCamps.value = false
    autoPlaceRunes.value = false
    persistState()
  }

  const removeDrawings = () => {
    saveState()
    strokes.value = []
    redoStack.value = []
    persistState()
  }

  const removeIcons = () => {
    saveState()
    icons.value = []
    redoStack.value = []
    persistState()
  }

  const toggleMap = () => {
    useSimpleMap.value = !useSimpleMap.value
    persistState()
  }

  const generateRandomLaneIcons = (): string => {
    try {
      // 1. Get TI lineups
      const lineups = getTILineups()

      // 2. Select random lineup (exclude the last one to prevent duplicates)
      const selectedLineup = selectRandomLineup(lineups, lastGeneratedTournament.value ?? undefined)

      // 3. Store this tournament as the last generated
      lastGeneratedTournament.value = selectedLineup.tournament

      // 3. Save state for undo
      saveState()

      // 4. Clear existing hero icons
      icons.value = icons.value.filter(icon =>
        !icon.image.includes('/images/icons/heroes/')
      )

      // 5. Get position templates
      const positions = getPositionTemplates()
      const timestamp = Date.now()

      // 6. Generate Radiant icons (5 heroes)
      const radiantIcons: Icon[] = selectedLineup.radiantHeroes.map((heroName, index) => {
        const pos = randomizePosition(positions.radiant[index])
        return {
          id: `random-lane-${timestamp}-radiant-${index}`,
          x: pos.x,
          y: pos.y,
          image: `/images/icons/heroes/${heroName}_mapicon_dota2_gameasset.png`,
          width: heroIconSize.value,
          height: heroIconSize.value,
          size: heroIconSize.value
        }
      })

      // 7. Generate Dire icons (5 heroes)
      const direIcons: Icon[] = selectedLineup.direHeroes.map((heroName, index) => {
        const pos = randomizePosition(positions.dire[index])
        return {
          id: `random-lane-${timestamp}-dire-${index}`,
          x: pos.x,
          y: pos.y,
          image: `/images/icons/heroes/${heroName}_mapicon_dota2_gameasset.png`,
          width: heroIconSize.value,
          height: heroIconSize.value,
          size: heroIconSize.value
        }
      })

      // 8. Add all icons to the canvas
      icons.value.push(...radiantIcons, ...direIcons)

      // 9. Clear redo stack and persist
      redoStack.value = []
      persistState()

      // 10. Return tournament name for toast notification
      return selectedLineup.tournament
    } catch (error) {
      console.error('Error generating random lane icons:', error)
      throw error
    }
  }

  return {
    // State
    currentTool,
    brushColor,
    brushSize,
    brushType,
    heroIconSize,
    selectedHero,
    selectedMapIcon,
    autoPlaceBuildings,
    autoPlaceWatchers,
    autoPlaceStructures,
    autoPlaceNeutralCamps,
    autoPlaceRunes,
    lockIcons,
    strokes,
    icons,
    undoStack,
    redoStack,
    useSimpleMap,
    // Actions
    setTool,
    selectHero,
    selectMapIcon,
    setBrushColor,
    toggleBrushColor,
    setBrushSize,
    setBrushType,
    setHeroIconSize,
    addStroke,
    removeStroke,
    addIcon,
    updateIconPosition,
    removeIcon,
    ensureAutoPlacedIcons,
    saveState,
    undo,
    redo,
    clearMap,
    removeDrawings,
    removeIcons,
    toggleMap,
    toggleAutoPlaceBuildings,
    toggleAutoPlaceWatchers,
    toggleAutoPlaceStructures,
    toggleAutoPlaceNeutralCamps,
    toggleAutoPlaceRunes,
    toggleLockIcons,
    loadState,
    persistState,
    generateRandomLaneIcons
  }
})
