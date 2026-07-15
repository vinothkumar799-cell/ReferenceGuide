declare module 'lucide-react' {
  import { FC, SVGProps } from 'react';
  export interface LucideProps extends SVGProps<SVGSVGElement> {
    size?: number | string;
  }
  export type Icon = FC<LucideProps>;
  export const BookOpen: Icon;
  export const Rocket: Icon;
  export const Zap: Icon;
  export const Shield: Icon;
  export const GraduationCap: Icon;
  export const Terminal: Icon;
  export const ArrowRight: Icon;
  export const CheckCircle: Icon;
  export const CheckCircle2: Icon;
  export const Clock: Icon;
  export const Brain: Icon;
  export const Layers: Icon;
  export const Globe: Icon;
  export const FileText: Icon;
  export const Search: Icon;
  export const X: Icon;
  export const Moon: Icon;
  export const Sun: Icon;
  export const Menu: Icon;
  export const ChevronRight: Icon;
  export const ChevronLeft: Icon;
  export const Sparkles: Icon;
  export const Award: Icon;
  export const Settings: Icon;
  export const Download: Icon;
  export const Upload: Icon;
  export const List: Icon;
  export const ArrowLeft: Icon;
  export const Copy: Icon;
  export const Check: Icon;
  export const ArrowUp: Icon;
  export const PanelRightClose: Icon;
  export const PanelRight: Icon;
  export const ChevronUp: Icon;
  export const ChevronDown: Icon;
  export const Info: Icon;
}
