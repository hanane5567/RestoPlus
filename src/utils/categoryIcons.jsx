import {
  Beef,
  CakeSlice,
  ChefHat,
  Coffee,
  Cookie,
  CupSoda,
  Fish,
  Leaf,
  Pizza,
  Salad,
  Sandwich,
  Soup,
  Utensils,
  Wheat,
  Wine,
} from 'lucide-react'

export const CATEGORY_ICONS = {
  utensils: Utensils,
  pizza: Pizza,
  wheat: Wheat,
  'chef-hat': ChefHat,
  salad: Salad,
  cake: CakeSlice,
  'cup-soda': CupSoda,
  soup: Soup,
  coffee: Coffee,
  wine: Wine,
  fish: Fish,
  beef: Beef,
  sandwich: Sandwich,
  cookie: Cookie,
  leaf: Leaf,
}

export const CATEGORY_ICON_KEYS = Object.keys(CATEGORY_ICONS)

export function CategoryIcon({ name, ...props }) {
  const Icon = CATEGORY_ICONS[name] || Utensils
  return <Icon {...props} />
}
