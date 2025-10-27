
import { useCallback } from 'react';

interface Position {
  x: number;
  y: number;
}

export const useGridSnapping = (gridSize: number, enabled = true) => {
  const snapToGrid = useCallback((position: Position): Position => {
    if (!enabled || !position) return position;

    return {
      x: Math.round(position.x / gridSize) * gridSize,
      y: Math.round(position.y / gridSize) * gridSize
    };
  }, [gridSize, enabled]);

  const processElements = useCallback((elements: any[]) => {
    if (!enabled || !elements) return elements;

    return elements.map(element => {
      if (element.data && element.position) {
        return {
          ...element,
          position: snapToGrid(element.position)
        };
      }
      return element;
    });
  }, [snapToGrid, enabled]);

  return {
    snapToGrid,
    processElements
  };
};