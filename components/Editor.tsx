import React, { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Annotation, DragState, Point } from '../types';
import { DeleteIcon } from './Icons';

interface EditorProps {
  imageUrl: string;
  annotations: Annotation[];
  onAnnotationUpdate: (annotation: Annotation) => void;
  onAnnotationDelete: (id: string) => void;
  imageDimensions: { width: number; height: number };
}

const Editor = forwardRef<HTMLDivElement, EditorProps>(({
  imageUrl,
  annotations,
  onAnnotationUpdate,
  onAnnotationDelete,
  imageDimensions
}, ref) => {
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => containerRef.current!);


  const getSVGPoint = (e: React.MouseEvent): Point => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const transformed = pt.matrixTransform(svg.getScreenCTM()?.inverse());
    return { x: transformed.x, y: transformed.y };
  };

  const handleMouseDown = (e: React.MouseEvent, annotationId: string, part: 'text' | 'arrow') => {
    e.stopPropagation();
    setSelectedAnnotationId(annotationId);
    const annotation = annotations.find(a => a.id === annotationId);
    if (!annotation) return;
    
    const startPos = getSVGPoint(e);
    const currentPos = part === 'text' ? annotation.textPosition : annotation.arrowEndPosition;
    
    setDragState({
      annotationId,
      part,
      offset: {
        x: startPos.x - currentPos.x,
        y: startPos.y - currentPos.y
      }
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragState) return;
    
    const annotation = annotations.find(a => a.id === dragState.annotationId);
    if (!annotation) return;

    const newPos = getSVGPoint(e);
    let updatedAnnotation: Annotation;

    if (dragState.part === 'text') {
      const newTextPos = {
        x: newPos.x - dragState.offset.x,
        y: newPos.y - dragState.offset.y
      };
      const delta = {
        x: newTextPos.x - annotation.textPosition.x,
        y: newTextPos.y - annotation.textPosition.y
      };
      updatedAnnotation = {
        ...annotation,
        textPosition: newTextPos,
        arrowEndPosition: {
          x: annotation.arrowEndPosition.x + delta.x,
          y: annotation.arrowEndPosition.y + delta.y
        }
      };
    } else {
      updatedAnnotation = {
        ...annotation,
        arrowEndPosition: {
          x: newPos.x - dragState.offset.x,
          y: newPos.y - dragState.offset.y
        }
      };
    }

    onAnnotationUpdate(updatedAnnotation);
  };

  const handleMouseUp = () => {
    setDragState(null);
  };
  
  const handleTextChange = (id: string, newText: string) => {
    const annotation = annotations.find(a => a.id === id);
    if (annotation) {
      onAnnotationUpdate({ ...annotation, text: newText.trim() });
    }
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => handleMouseUp();
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);

  const aspectRatio = imageDimensions.width / imageDimensions.height;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onClick={() => setSelectedAnnotationId(null)}
    >
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative" style={{ aspectRatio: `${aspectRatio}` }}>
            <img src={imageUrl} alt="uploaded" className="max-w-full max-h-full object-contain block" />
            <svg
              ref={svgRef}
              className="absolute top-0 left-0 w-full h-full"
              viewBox={`0 0 ${imageDimensions.width} ${imageDimensions.height}`}
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
                  <polygon points="0 0, 10 3.5, 0 7" fill="#ef4444" />
                </marker>
              </defs>

              {annotations.map(ann => {
                const isSelected = selectedAnnotationId === ann.id;
                const arrowStart = {
                    x: ann.textPosition.x + 50, // simple offset from text
                    y: ann.textPosition.y + 15
                };
                return (
                  <g key={ann.id} className="annotation-group" onClick={(e) => { e.stopPropagation(); setSelectedAnnotationId(ann.id); }}>
                    <line
                      x1={arrowStart.x}
                      y1={arrowStart.y}
                      x2={ann.arrowEndPosition.x}
                      y2={ann.arrowEndPosition.y}
                      stroke={isSelected ? "#3b82f6" : "#ef4444"}
                      strokeWidth="3"
                      markerEnd="url(#arrowhead)"
                    />

                    {isSelected && (
                       <>
                        <circle
                            cx={ann.arrowEndPosition.x}
                            cy={ann.arrowEndPosition.y}
                            r="8"
                            fill="rgba(59, 130, 246, 0.7)"
                            cursor="move"
                            onMouseDown={(e) => handleMouseDown(e, ann.id, 'arrow')}
                        />
                         <circle
                            cx={ann.textPosition.x}
                            cy={ann.textPosition.y}
                            r="8"
                            fill="rgba(59, 130, 246, 0.7)"
                            cursor="move"
                            onMouseDown={(e) => handleMouseDown(e, ann.id, 'text')}
                            transform={`translate(50, 15)`}
                        />
                       </>
                    )}
                    
                    <foreignObject x={ann.textPosition.x} y={ann.textPosition.y} width="9999" height="9999" style={{ pointerEvents: 'none' }}>
                       <div
                        onMouseDown={(e) => handleMouseDown(e, ann.id, 'text')}
                        style={{ cursor: 'move', userSelect: 'none', position: 'relative', display: 'inline-block', pointerEvents: 'auto' }}
                      >
                         <div
                           contentEditable
                           suppressContentEditableWarning={true}
                           onBlur={(e) => handleTextChange(ann.id, e.currentTarget.innerText || '')}
                           className="focus:outline-none focus:!border-secondary"
                           style={{
                             backgroundColor: '#111827',
                             color: 'white',
                             padding: '4px 8px',
                             borderRadius: '4px',
                             borderWidth: '2px',
                             borderStyle: 'solid',
                             borderColor: isSelected ? '#3b82f6' : 'transparent',
                             display: 'inline-block',
                             whiteSpace: 'pre-wrap',
                             minWidth: '20px',
                             maxWidth: '250px',
                             wordBreak: 'break-word',
                           }}
                         >
                           {ann.text}
                         </div>
                         {isSelected && (
                            <button onClick={() => onAnnotationDelete(ann.id)} className="absolute -top-2 -right-2 bg-error p-1 rounded-full text-white">
                                <DeleteIcon className="w-4 h-4" />
                            </button>
                         )}
                      </div>
                    </foreignObject>
                  </g>
                );
              })}
            </svg>
        </div>
      </div>
    </div>
  );
});

export default Editor;