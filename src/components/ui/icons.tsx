/**
 * Hugeicons wrappers with lucide-compatible API.
 * Import icons from here instead of lucide-react.
 * Niche icons that don't have hugeicons equivalents are re-exported from lucide-react.
 */
import { forwardRef } from 'react';
import { HugeiconsIcon, type HugeiconsProps } from '@hugeicons/react';
import type { IconSvgElement } from '@hugeicons/react';
import {
  Home01Icon,
  Search01Icon,
  BookOpen01Icon,
  PlusSignIcon,
  Settings01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  ArrowDown01Icon,
  ArrowUpRight01Icon,
  ArrowDownRight01Icon,
  Brain01Icon,
  AiBrain01Icon,
  File01Icon,
  Clock01Icon,
  Edit01Icon,
  Edit02Icon,
  Share01Icon,
  Delete01Icon,
  Download01Icon,
  Loading03Icon,
  ZapIcon,
  SlidersHorizontalIcon,
  StarIcon,
  CpuIcon,
  Attachment01Icon,
  Copy01Icon,
  Link01Icon,
  ToggleOnIcon,
  FastWindIcon,
  CloudIcon,
  Sun01Icon,
  CloudSnowIcon,
  CloudBigRainIcon,
  ArrowReloadHorizontalIcon,
  PencilEdit01Icon,
  Books01Icon,
  FileSearchIcon,
} from '@hugeicons/core-free-icons';

// Re-export niche lucide icons that don't have hugeicons equivalents
export {
  AlertCircle,
  BookCopy,
  Calculator,
  ClipboardList,
  CornerDownRight,
  Disc3,
  Droplets,
  Equal,
  Gauge,
  ImagesIcon,
  Layers3,
  Minus,
  PlayCircle,
  PlayIcon,
  StopCircle,
  VideoIcon,
  Volume2,
  X,
  Check,
} from 'lucide-react';

type IconProps = Omit<HugeiconsProps, 'icon'> & {
  icon: IconSvgElement;
};

/** Create a named icon component wrapping HugeiconsIcon */
function createIcon(icon: IconSvgElement, displayName: string) {
  const Component = forwardRef<SVGSVGElement, Omit<IconProps, 'icon'>>(
    ({ size = 24, ...props }, ref) => (
      <HugeiconsIcon ref={ref} icon={icon} size={size} {...props} />
    ),
  );
  Component.displayName = displayName;
  return Component;
}

// Navigation
export const Home = createIcon(Home01Icon, 'Home');
export const Search = createIcon(Search01Icon, 'Search');
export const BookOpenText = createIcon(BookOpen01Icon, 'BookOpenText');
export const Globe2Icon = createIcon(BookOpen01Icon, 'Globe2Icon');

// Actions
export const Plus = createIcon(PlusSignIcon, 'Plus');
export const PlusIcon = createIcon(PlusSignIcon, 'PlusIcon');
export const Settings = createIcon(Settings01Icon, 'Settings');
export const Trash = createIcon(Delete01Icon, 'Trash');
export const Trash2 = createIcon(Delete01Icon, 'Trash2');
export const Edit = createIcon(Edit01Icon, 'Edit');
export const SquarePen = createIcon(Edit02Icon, 'SquarePen');
export const Share = createIcon(Share01Icon, 'Share');
export const Pencil = createIcon(PencilEdit01Icon, 'Pencil');

// Arrows & Chevrons
export const ArrowLeft = createIcon(ArrowLeft01Icon, 'ArrowLeft');
export const ArrowRight = createIcon(ArrowRight01Icon, 'ArrowRight');
export const ArrowUp = createIcon(ArrowUp01Icon, 'ArrowUp');
export const ArrowUpRight = createIcon(ArrowUpRight01Icon, 'ArrowUpRight');
export const ArrowDownRight = createIcon(ArrowDownRight01Icon, 'ArrowDownRight');
export const ArrowLeftRight = createIcon(ArrowReloadHorizontalIcon, 'ArrowLeftRight');
export const ChevronDown = createIcon(ArrowDown01Icon, 'ChevronDown');
export const ChevronUp = createIcon(ArrowUp01Icon, 'ChevronUp');
export const ChevronLeft = createIcon(ArrowLeft01Icon, 'ChevronLeft');

// Files & Documents
export const File = createIcon(File01Icon, 'File');
export const FileText = createIcon(File01Icon, 'FileText');
export const FileDown = createIcon(Download01Icon, 'FileDown');
export const BookSearch = createIcon(FileSearchIcon, 'BookSearch');

// Brain & AI
export const Brain = createIcon(Brain01Icon, 'Brain');
export const BrainCircuit = createIcon(AiBrain01Icon, 'BrainCircuit');
export const BrainCog = createIcon(AiBrain01Icon, 'BrainCog');

// Misc UI
export const Clock = createIcon(Clock01Icon, 'Clock');
export const ClockIcon = createIcon(Clock01Icon, 'ClockIcon');
export const Loader2 = createIcon(Loading03Icon, 'Loader2');
export const LoaderCircle = createIcon(Loading03Icon, 'LoaderCircle');
export const Zap = createIcon(ZapIcon, 'Zap');
export const Sliders = createIcon(SlidersHorizontalIcon, 'Sliders');
export const Star = createIcon(StarIcon, 'Star');
export const Cpu = createIcon(CpuIcon, 'Cpu');
export const Paperclip = createIcon(Attachment01Icon, 'Paperclip');
export const CopyPlus = createIcon(Copy01Icon, 'CopyPlus');
export const Link = createIcon(Link01Icon, 'Link');
export const Plug2 = createIcon(Link01Icon, 'Plug2');
export const ExternalLink = createIcon(ArrowUpRight01Icon, 'ExternalLink');
export const ToggleRight = createIcon(ToggleOnIcon, 'ToggleRight');
export const Repeat = createIcon(ArrowReloadHorizontalIcon, 'Repeat');

// Weather
export const Wind = createIcon(FastWindIcon, 'Wind');
export const Cloud = createIcon(CloudIcon, 'Cloud');
export const Sun = createIcon(Sun01Icon, 'Sun');
export const CloudRain = createIcon(CloudBigRainIcon, 'CloudRain');
export const CloudSnow = createIcon(CloudSnowIcon, 'CloudSnow');
