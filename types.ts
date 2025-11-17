
export interface Point {
  x: number;
  y: number;
}

export interface Annotation {
  id: string;
  text: string;
  textPosition: Point;
  arrowEndPosition: Point;
}

export type Language = 'en' | 'ja';

export interface DragState {
  annotationId: string;
  part: 'text' | 'arrow';
  offset: Point;
}
