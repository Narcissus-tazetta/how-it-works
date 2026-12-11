import type { ComponentType } from "react";
import type { ChapterTocItem } from "../../../components/BookLayout";
import { CH00_TOC, Ch00Overview } from "./chapters/Ch00Overview";
import { CH01_TOC, Ch01WindowSpace } from "./chapters/Ch01WindowSpace";
import { CH02_TOC, Ch02VideoLoop } from "./chapters/Ch02VideoLoop";
import { CH03_TOC, Ch03MetalEngine } from "./chapters/Ch03MetalEngine";
import { CH04_TOC, Ch04PowerStateMachine } from "./chapters/Ch04PowerStateMachine";
import { CH05_TOC, Ch05ScriptSandbox } from "./chapters/Ch05ScriptSandbox";
import { CH06_TOC, Ch06AutoSwitch } from "./chapters/Ch06AutoSwitch";
import { CH07_TOC, Ch07OsAndStore } from "./chapters/Ch07OsAndStore";

export interface ChapterEntry {
    Component: ComponentType;
    toc: ChapterTocItem[];
}

export const LIVEWALLPAPER_CHAPTERS: Record<string, ChapterEntry> = {
    overview: { Component: Ch00Overview, toc: CH00_TOC },
    "window-and-space": { Component: Ch01WindowSpace, toc: CH01_TOC },
    "video-and-loop": { Component: Ch02VideoLoop, toc: CH02_TOC },
    "metal-engine": { Component: Ch03MetalEngine, toc: CH03_TOC },
    "power-state-machine": { Component: Ch04PowerStateMachine, toc: CH04_TOC },
    "script-sandbox": { Component: Ch05ScriptSandbox, toc: CH05_TOC },
    "auto-switch": { Component: Ch06AutoSwitch, toc: CH06_TOC },
    "os-and-store": { Component: Ch07OsAndStore, toc: CH07_TOC },
};
