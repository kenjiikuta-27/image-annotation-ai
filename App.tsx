import React, { useState, useCallback, useRef } from 'react';
import { Annotation, Language, Point } from './types';
import { generateAnnotations } from './services/geminiService';
import { exportAsImage, exportAsPPTX, exportAsPDF } from './services/exportService';
import Header from './components/Header';
import ControlPanel from './components/ControlPanel';
import Editor from './components/Editor';
import { LoadingIcon } from './components/Icons';

const App: React.FC = () => {
  const [language, setLanguage] = useState<Language>('en');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [annotationTexts, setAnnotationTexts] = useState<string[]>(['']);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const editorRef = useRef<HTMLDivElement>(null);

  const handleImageUpload = (file: File) => {
    if (imageUrl) {
      URL.revokeObjectURL(imageUrl); // Revoke old URL to prevent memory leaks
    }
    setImageFile(file);
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setAnnotations([]);

    const img = new Image();
    img.onload = () => {
      setImageDimensions({ width: img.width, height: img.height });
    };
    img.src = url;
  };

  const handleClear = useCallback(() => {
    if (imageUrl) {
      URL.revokeObjectURL(imageUrl);
    }
    setImageFile(null);
    setImageUrl(null);
    setImageDimensions({ width: 0, height: 0 });
    setAnnotations([]);
    setAnnotationTexts(['']);
    setError(null);
  }, [imageUrl]);

  const handleGenerateAnnotations = async () => {
    if (!imageFile || annotationTexts.every(t => t.trim() === '')) {
      setError("Please upload an image and add at least one annotation label.");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const validTexts = annotationTexts.filter(t => t.trim() !== '');
      const generated = await generateAnnotations(imageFile, validTexts, imageDimensions);
      setAnnotations(generated);
    } catch (err) {
      console.error(err);
      setError("Failed to generate annotations. Please check your API key and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const addAnnotation = () => {
    const newAnnotation: Annotation = {
      id: `manual-${Date.now()}`,
      text: 'New Label',
      textPosition: { x: 50, y: 50 },
      arrowEndPosition: { x: 100, y: 100 },
    };
    setAnnotations(prev => [...prev, newAnnotation]);
  };

  const updateAnnotation = useCallback((updatedAnnotation: Annotation) => {
    setAnnotations(prev => prev.map(a => a.id === updatedAnnotation.id ? updatedAnnotation : a));
  }, []);

  const deleteAnnotation = useCallback((id: string) => {
    setAnnotations(prev => prev.filter(a => a.id !== id));
  }, []);

  const handleExport = async (format: 'png' | 'jpeg' | 'pptx' | 'pdf', fileName: string) => {
    if (!editorRef.current || !imageUrl) return;

    setIsLoading(true);
    try {
      const finalFileName = fileName.trim()
        ? fileName.trim()
        : (imageFile?.name.split('.').slice(0, -1).join('.') || 'annotated-image');
        
      if (format === 'png' || format === 'jpeg') {
        await exportAsImage(editorRef.current, finalFileName, format);
      } else if (format === 'pptx') {
        await exportAsPPTX(editorRef.current, finalFileName);
      } else if (format === 'pdf') {
        await exportAsPDF(editorRef.current, finalFileName);
      }
    } catch (err) {
      console.error('Export failed:', err);
      setError('Failed to export the file.');
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="min-h-screen flex flex-col bg-base-100 text-gray-200">
      <Header language={language} setLanguage={setLanguage} />
      <main className="flex-grow flex flex-col md:flex-row gap-4 p-4 lg:p-8">
        <ControlPanel
          language={language}
          onImageUpload={handleImageUpload}
          annotationTexts={annotationTexts}
          setAnnotationTexts={setAnnotationTexts}
          onGenerate={handleGenerateAnnotations}
          onAddAnnotation={addAnnotation}
          onExport={handleExport}
          onClear={handleClear}
          isLoading={isLoading}
          imageUploaded={!!imageFile}
          imageFile={imageFile}
        />
        <div className="flex-grow md:w-2/3 lg:w-3/4 bg-base-200 rounded-lg shadow-lg p-4 flex items-center justify-center relative overflow-hidden">
          {isLoading && (
            <div className="absolute inset-0 bg-black bg-opacity-60 z-20 flex flex-col items-center justify-center">
              <LoadingIcon className="w-16 h-16 animate-spin text-secondary" />
              <p className="mt-4 text-lg">Generating Annotations...</p>
            </div>
          )}
          {error && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-error text-white p-3 rounded-lg shadow-lg z-30">
              {error}
              <button onClick={() => setError(null)} className="ml-4 font-bold">X</button>
            </div>
          )}
          {imageUrl ? (
            <Editor
              ref={editorRef}
              imageUrl={imageUrl}
              annotations={annotations}
              onAnnotationUpdate={updateAnnotation}
              onAnnotationDelete={deleteAnnotation}
              imageDimensions={imageDimensions}
            />
          ) : (
            <div className="text-center text-gray-400">
              <p className="text-2xl font-semibold">Upload an image to get started</p>
              <p className="mt-2">Your interactive annotation workspace will appear here.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;