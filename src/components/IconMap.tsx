import {
  BookOpen,
  Coffee,
  Droplets,
  Dumbbell,
  Flower2,
  Footprints,
  Heart,
  Laptop,
  Leaf,
  Moon,
  Music,
  NotebookPen,
  Phone,
  Sparkles,
  Sun,
  Wallet,
} from 'lucide-react';
import type { HabitIcon } from '../types/bloom';

export function renderHabitIcon(icon: HabitIcon, size = 15, strokeWidth = 1.9) {
  const props = { size, strokeWidth };
  switch (icon) {
    case 'droplets':
      return <Droplets {...props} />;
    case 'dumbbell':
      return <Dumbbell {...props} />;
    case 'moon':
      return <Moon {...props} />;
    case 'sparkles':
      return <Sparkles {...props} />;
    case 'book':
      return <BookOpen {...props} />;
    case 'laptop':
      return <Laptop {...props} />;
    case 'sun':
      return <Sun {...props} />;
    case 'flower':
      return <Flower2 {...props} />;
    case 'wallet':
      return <Wallet {...props} />;
    case 'phone':
      return <Phone {...props} />;
    case 'footprints':
      return <Footprints {...props} />;
    case 'pen':
      return <NotebookPen {...props} />;
    case 'heart':
      return <Heart {...props} />;
    case 'coffee':
      return <Coffee {...props} />;
    case 'leaf':
      return <Leaf {...props} />;
    case 'music':
      return <Music {...props} />;
    default:
      return <Flower2 {...props} />;
  }
}

export const HABIT_ICON_OPTIONS: { id: HabitIcon; label: string }[] = [
  { id: 'droplets', label: 'Water' },
  { id: 'dumbbell', label: 'Workout' },
  { id: 'moon', label: 'Sleep' },
  { id: 'sparkles', label: 'Mindful' },
  { id: 'book', label: 'Read' },
  { id: 'laptop', label: 'Focus' },
  { id: 'sun', label: 'Morning' },
  { id: 'flower', label: 'Bloom' },
  { id: 'wallet', label: 'Money' },
  { id: 'phone', label: 'Connect' },
  { id: 'footprints', label: 'Steps' },
  { id: 'pen', label: 'Journal' },
  { id: 'heart', label: 'Care' },
  { id: 'coffee', label: 'Ritual' },
  { id: 'leaf', label: 'Nature' },
  { id: 'music', label: 'Study' },
];
