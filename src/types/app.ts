// Centralized Menu interface for module tree
export interface Menu {
  menuId: number;
  menuName: string;
  screens: Screen[];
}
// Centralized interfaces for modules, menus, and screens
export interface Screen {
  screenId: number;
  screenCode: string;
  screenName: string;
  screenType: number;
}

export interface MenuItem {
  menuId: number;
  menuName: string;
  screens: Screen[];
}

export interface Module {
  moduleId: number;
  moduleName: string;
  menus: MenuItem[];
}
export type Theme = "light" | "dark";
export type Language = "en" | "ar";
export type Direction = "ltr" | "rtl";

export interface AppState {
  theme: Theme;
  language: Language;
  direction: Direction;
  sidebarCollapsed: boolean;
}
