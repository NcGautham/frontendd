import { useState, useCallback, useRef, useEffect } from 'react';
import * as fabric from 'fabric';
import type { CanvasPayload, CanvasElement } from '@/lib/types';
import { jsPDF } from 'jspdf';
import { Document as DocxDocument, Packer, Paragraph, TextRun, ImageRun } from 'docx';
import { saveAs } from 'file-saver';

interface UseCanvasEditorProps {
  canvasId: string;
  width?: number;
  height?: number;
}

export const useCanvasEditor = ({ canvasId, width = 800, height = 600 }: UseCanvasEditorProps) => {
  const canvasRef = useRef<fabric.Canvas | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [pages, setPages] = useState<CanvasPayload['pages']>([]);

  const initCanvas = useCallback(() => {
    const canvasElement = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvasElement) return;

    if (canvasRef.current) {
      canvasRef.current.dispose();
    }

    const canvas = new fabric.Canvas(canvasId, {
      width,
      height,
      backgroundColor: '#ffffff',
      selection: true,
    });

    canvasRef.current = canvas;
    setIsReady(true);

    return () => {
      canvas.dispose();
      canvasRef.current = null;
      setIsReady(false);
    };
  }, [canvasId, width, height]);

  const loadPayload = useCallback((payload: CanvasPayload) => {
    if (!canvasRef.current) return;

    setPages(payload.pages);
    
    if (payload.pages.length > 0) {
      renderPage(payload.pages[0]);
    }
  }, []);

  const renderPage = useCallback((page: CanvasPayload['pages'][0]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.clear();
    canvas.setDimensions({ width: page.width, height: page.height });
    canvas.backgroundColor = '#ffffff';

    page.elements.forEach((element) => {
      addElementToCanvas(canvas, element);
    });

    canvas.renderAll();
  }, []);

  const addElementToCanvas = (canvas: fabric.Canvas, element: CanvasElement) => {
    let fabricObject: fabric.Object | null = null;

    switch (element.type) {
      case 'text':
        fabricObject = new fabric.Textbox(element.text || '', {
          left: element.x,
          top: element.y,
          width: element.width || 200,
          fontSize: element.fontSize || 16,
          fontFamily: element.fontFamily || 'Arial',
          fill: element.fill || '#000000',
        });
        break;

      case 'image':
        if (element.src) {
          fabric.FabricImage.fromURL(element.src).then((img) => {
            img.set({
              left: element.x,
              top: element.y,
              scaleX: element.width ? element.width / (img.width || 1) : 1,
              scaleY: element.height ? element.height / (img.height || 1) : 1,
            });
            canvas.add(img);
            canvas.renderAll();
          });
        }
        return; // Image loading is async

      case 'rect':
        fabricObject = new fabric.Rect({
          left: element.x,
          top: element.y,
          width: element.width || 100,
          height: element.height || 100,
          fill: element.fill || 'transparent',
          stroke: element.stroke || '#000000',
          strokeWidth: element.strokeWidth || 1,
        });
        break;

      case 'line':
        fabricObject = new fabric.Line(
          [element.x, element.y, element.x + (element.width || 100), element.y + (element.height || 0)],
          {
            stroke: element.stroke || '#000000',
            strokeWidth: element.strokeWidth || 1,
          }
        );
        break;
    }

    if (fabricObject) {
      canvas.add(fabricObject);
    }
  };

  const addText = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const text = new fabric.Textbox('New Text', {
      left: 100,
      top: 100,
      width: 200,
      fontSize: 16,
      fontFamily: 'Arial',
      fill: '#000000',
    });

    canvas.add(text);
    canvas.setActiveObject(text);
    canvas.renderAll();
  }, []);

  const addRect = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = new fabric.Rect({
      left: 100,
      top: 100,
      width: 100,
      height: 100,
      fill: 'transparent',
      stroke: '#000000',
      strokeWidth: 2,
    });

    canvas.add(rect);
    canvas.setActiveObject(rect);
    canvas.renderAll();
  }, []);

  const deleteSelected = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const activeObjects = canvas.getActiveObjects();
    activeObjects.forEach((obj) => canvas.remove(obj));
    canvas.discardActiveObject();
    canvas.renderAll();
  }, []);

  const exportToPDF = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const pdf = new jsPDF({
      orientation: canvas.width! > canvas.height! ? 'landscape' : 'portrait',
      unit: 'px',
      format: [canvas.width!, canvas.height!],
    });

    const dataUrl = canvas.toDataURL({
      format: 'png',
      quality: 1,
      multiplier: 2,
    });

    pdf.addImage(dataUrl, 'PNG', 0, 0, canvas.width!, canvas.height!);
    pdf.save('report.pdf');
  }, []);

  const exportToDocx = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Get all text content from canvas
    const textElements: string[] = [];
    canvas.getObjects().forEach((obj) => {
      if (obj instanceof fabric.Textbox || obj instanceof fabric.Text) {
        textElements.push(obj.text || '');
      }
    });

    // Get canvas as image
    const dataUrl = canvas.toDataURL({
      format: 'png',
      quality: 1,
      multiplier: 2,
    });

    // Convert base64 to buffer
    const base64Data = dataUrl.split(',')[1];
    const imageBuffer = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));

    const doc = new DocxDocument({
      sections: [{
        children: [
          new Paragraph({
            children: [
              new ImageRun({
                data: imageBuffer,
                transformation: {
                  width: 600,
                  height: 450,
                },
              }),
            ],
          }),
          ...textElements.map(text => 
            new Paragraph({
              children: [new TextRun(text)],
            })
          ),
        ],
      }],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, 'report.docx');
  }, []);

  const exportToTxt = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const textElements: string[] = [];
    canvas.getObjects().forEach((obj) => {
      if (obj instanceof fabric.Textbox || obj instanceof fabric.Text) {
        textElements.push(obj.text || '');
      }
    });

    const content = textElements.join('\n\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    saveAs(blob, 'report.txt');
  }, []);

  const goToPage = useCallback((pageIndex: number) => {
    if (pageIndex >= 0 && pageIndex < pages.length) {
      setCurrentPage(pageIndex);
      renderPage(pages[pageIndex]);
    }
  }, [pages, renderPage]);

  return {
    initCanvas,
    isReady,
    loadPayload,
    addText,
    addRect,
    deleteSelected,
    exportToPDF,
    exportToDocx,
    exportToTxt,
    currentPage,
    totalPages: pages.length,
    goToPage,
    canvasRef,
  };
};
