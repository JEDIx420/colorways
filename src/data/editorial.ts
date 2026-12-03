// Colorways display labels and interpretations. Exports retain the source names.
export const aliases: Partial<Record<number, string>> = {
  26: 'Pomegranate Purple',
  39: 'Sulphur Yellow',
  116: 'Calamine Blue',
}

export const groups: Record<string, readonly number[]> = {
  'Soft light': [55, 72, 176, 178, 227],
  'Bold contrasts': [1, 99, 175, 179, 298, 344],
  'After dark': [2, 6, 177, 181, 348],
}

export interface FieldNote {
  title: string
  italic: string
  note: string
}

export const notes: Partial<Record<number, FieldNote>> = {
  1: {
    title: 'Clay by the sea.',
    italic: 'sea.',
    note: 'English Red leans towards orange here. Alongside Cerulian Blue, it looks like a terracotta tile still warm from the sun.',
  },
  2: {
    title: 'The last lit window.',
    italic: 'window.',
    note: 'There is a little green in this dark blue. Look along the edge of the orange to see it most clearly.',
  },
  6: {
    title: 'The hour\nbefore\nnight.',
    italic: 'night.',
    note: 'One colour glows. The other gathers it in. Just two colours, and a whole evening appears.',
  },
  55: {
    title: 'A pressed rose.',
    italic: 'rose.',
    note: 'Against pure white you can see how muted Old Rose is. A petal left between pages might dry to just this shade.',
  },
  72: {
    title: 'Linen on the line.',
    italic: 'line.',
    note: 'The yellow is so pale it could pass for cream. Beside the blue, it takes on the warmth of linen drying in the sun.',
  },
  99: {
    title: 'A slice of sunlight.',
    italic: 'sunlight.',
    note: 'Cover the blue for a moment and look at the yellow. Uncover it and see how much brighter the same yellow seems.',
  },
  175: {
    title: 'Iris among reeds.',
    italic: 'Iris',
    note: 'Cinnamon and olive are close in lightness. The much darker violet makes a crisp silhouette against either one.',
  },
  176: {
    title: 'A softer\nkind of\nmorning.',
    italic: 'morning.',
    note: 'Pink holds the warmth. Blue opens a window. Together, they leave room to breathe.',
  },
  177: {
    title: 'Dusk in the orchard.',
    italic: 'Dusk',
    note: 'A deep apple red, the dull gold of leaves. Against both, the lavender looks almost silver.',
  },
  178: {
    title: 'At low tide.',
    italic: 'low tide.',
    note: 'Follow the two blues from pale to deep. Ivory Buff has the colour of the sand that shows through shallow water.',
  },
  179: {
    title: 'Flags in the wind.',
    italic: 'wind.',
    note: 'Red Orange and Golden Yellow share a warmth that makes them read almost as one. Look how sharply the blue divides them.',
  },
  181: {
    title: 'Folds of velvet.',
    italic: 'velvet.',
    note: 'Cotinga Purple is easy to mistake for shadow. Next to violet, its red comes through.',
  },
  227: {
    title: 'Where the\nwater\nmeets pink.',
    italic: 'water',
    note: 'A clear blue gives the page its rhythm. A little pink makes the whole composition feel human.',
  },
  298: {
    title: 'Strike a match.',
    italic: 'match.',
    note: 'Start with black and move through sienna and red to lemon yellow. In three steps you go from charred wood to the tip of a flame.',
  },
  344: {
    title: 'A little\ntheatre\nof colour.',
    italic: 'theatre',
    note: 'Apricot warmth, violet light, and a deep blue stage. Black gives each colour an edge.',
  },
  348: {
    title: 'Under the canopy.',
    italic: 'canopy.',
    note: 'Three greens trace the distance from a sunlit leaf to the shade below. The purple is dark enough to hide among them.',
  },
}

export const forms = ['Tide', 'Pleat', 'Orbit', 'Spiral', 'Ripple', 'Bloom'] as const
