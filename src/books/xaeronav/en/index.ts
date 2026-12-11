import type { ComponentType } from "react";
import type { ChapterTocItem } from "../../../components/BookLayout";
import { CH00_TOC, Ch00Overview } from "./chapters/Ch00Overview";
import { CH01_TOC, Ch01CostAndAStar } from "./chapters/Ch01CostAndAStar";
import { CH02_TOC, Ch02NavGraph } from "./chapters/Ch02NavGraph";
import { CH03_TOC, Ch03CoarseAndVoxel } from "./chapters/Ch03CoarseAndVoxel";
import { CH04_TOC, Ch04StreamingLifecycle } from "./chapters/Ch04StreamingLifecycle";
import { CH05_TOC, Ch05FlightAndTransit } from "./chapters/Ch05FlightAndTransit";
import { CH06_TOC, Ch06RenderingAndMultiloader } from "./chapters/Ch06RenderingAndMultiloader";

export interface ChapterEntry {
    Component: ComponentType;
    toc: ChapterTocItem[];
}

export const XAERONAV_CHAPTERS: Record<string, ChapterEntry> = {
    overview: { Component: Ch00Overview, toc: CH00_TOC },
    "cost-and-astar": { Component: Ch01CostAndAStar, toc: CH01_TOC },
    "nav-graph": { Component: Ch02NavGraph, toc: CH02_TOC },
    "coarse-and-voxel": { Component: Ch03CoarseAndVoxel, toc: CH03_TOC },
    "streaming-lifecycle": { Component: Ch04StreamingLifecycle, toc: CH04_TOC },
    "flight-and-transit": { Component: Ch05FlightAndTransit, toc: CH05_TOC },
    "rendering-and-multiloader": { Component: Ch06RenderingAndMultiloader, toc: CH06_TOC },
};
