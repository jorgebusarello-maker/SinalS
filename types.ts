
export interface VerticalSign {
  code: string;
  description: string;
  dimensions: string;
  area: number;
  quantity: number;
  total_area: number;
}

export interface PaintArea {
  color: string;
  area_sqm: number;
}

export interface HorizontalMarking {
    type: string;
    description: string;
}

export interface HorizontalSignage {
  paintAreaByColor: PaintArea[];
  markings: HorizontalMarking[];
}

export interface AnalysisResult {
  verticalSignage: VerticalSign[];
  horizontalSignage: HorizontalSignage;
}
