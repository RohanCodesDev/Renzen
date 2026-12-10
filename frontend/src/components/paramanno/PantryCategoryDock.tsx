import Dock, { type DockItem } from '@/components/ui/dock';

interface PantryCategoryDockProps {
  activeCategory: string;
  onSelectCategory: (category: string) => void;
}

const PANTRY_DOCK_CATEGORIES = [
  { label: 'All', value: 'All' },
  { label: 'Seeds', value: 'Seeds' },
  { label: 'Ghee', value: 'Ghee' },
  { label: 'Honey', value: 'Honey' },
  { label: 'Millets', value: 'Millets' },
  { label: 'Spices', value: 'Spices' },
  { label: 'Others', value: 'Others' },
];

export default function PantryCategoryDock({
  activeCategory,
  onSelectCategory,
}: PantryCategoryDockProps) {
  const dockActive = ['All', 'Seeds', 'Ghee', 'Honey', 'Millets', 'Spices'].includes(activeCategory)
    ? activeCategory
    : 'Others';

  const items: DockItem[] = PANTRY_DOCK_CATEGORIES.map((cat) => ({
    label: cat.label,
    value: cat.value,
    onClick: () => onSelectCategory(cat.value),
  }));

  return <Dock items={items} activeValue={dockActive} />;
}
