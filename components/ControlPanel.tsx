import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import { useLocalization } from '../constants';
import { AnnotationIcon, ArrowDownIcon, ClearIcon, DownloadIcon, GenerateIcon, UploadIcon } from './Icons';

interface ControlPanelProps {
  language: Language;
  onImageUpload: (file: File) => void;
  annotationTexts: string[];
  setAnnotationTexts: React.Dispatch<React.SetStateAction<string[]>>;
  onGenerate: () => void;
  onAddAnnotation: () => void;
  onExport: (format: 'png' | 'jpeg' | 'pptx' | 'pdf', fileName: string) => void;
  onClear: () => void;
  isLoading: boolean;
  imageUploaded: boolean;
  imageFile: File | null;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  language,
  onImageUpload,
  annotationTexts,
  setAnnotationTexts,
  onGenerate,
  onAddAnnotation,
  onExport,
  onClear,
  isLoading,
  imageUploaded,
  imageFile
}) => {
  const t = useLocalization(language);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [exportFileName, setExportFileName] = useState('');

  useEffect(() => {
    if (imageFile) {
      const nameWithoutExtension = imageFile.name.split('.').slice(0, -1).join('.');
      setExportFileName(nameWithoutExtension);
    } else {
      setExportFileName('');
    }
  }, [imageFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageUpload(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onImageUpload(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <aside className="md:w-1/3 lg:w-1/4 bg-base-200 rounded-lg shadow-lg p-6 flex flex-col gap-6 overflow-y-auto">
      <div>
        <div className="flex justify-between items-center mb-3">
            <h2 className="text-xl font-semibold">{t('uploadImage')}</h2>
            {imageUploaded && (
                <button onClick={onClear} className="flex items-center gap-1 text-sm text-gray-400 hover:text-error transition-colors p-1 rounded">
                    <ClearIcon className="w-5 h-5" />
                    {t('clearSelection')}
                </button>
            )}
        </div>
        <label
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className="flex flex-col items-center justify-center w-full h-32 px-4 transition bg-base-300 border-2 border-dashed rounded-md appearance-none cursor-pointer hover:border-gray-400 focus:outline-none"
        >
          <span className="flex items-center space-x-2">
            <UploadIcon className="w-6 h-6" />
            <span className="font-medium text-gray-300">{t('uploadPrompt')}</span>
          </span>
          <span className="text-xs text-gray-400 mt-1">{t('supportedFormats')}</span>
          <input type="file" name="file_upload" className="hidden" accept="image/png, image/jpeg" onChange={handleFileChange} />
        </label>
      </div>

      <div className="flex-grow flex flex-col min-h-0">
        <h2 className="text-xl font-semibold mb-3">{t('annotationLabels')}</h2>
        <div className="flex-grow">
            <textarea
                value={annotationTexts.join('\n')}
                onChange={(e) => setAnnotationTexts(e.target.value.split('\n'))}
                placeholder={t('labelPlaceholder')}
                className="w-full h-full px-3 py-2 text-white bg-base-300 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-secondary resize-none"
                rows={8}
            />
        </div>
      </div>

      <div className="flex-shrink-0 space-y-4">
        <button onClick={onGenerate} disabled={isLoading || !imageUploaded} className="w-full flex items-center justify-center gap-2 px-4 py-3 font-bold text-white bg-secondary rounded-md hover:bg-blue-500 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed">
          <GenerateIcon className="w-6 h-6"/> {t('generateAnnotations')}
        </button>
        
        <div className="border-t border-gray-700 pt-4 space-y-3">
            <h3 className="text-lg font-semibold">{t('manualActions')}</h3>
            <button onClick={onAddAnnotation} disabled={isLoading || !imageUploaded} className="w-full flex items-center justify-center gap-2 px-4 py-2 font-medium text-white bg-accent rounded-md hover:bg-purple-600 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed">
                <AnnotationIcon className="w-5 h-5"/> {t('addAnnotation')}
            </button>
        </div>
        
        <div className="border-t border-gray-700 pt-4 space-y-3">
            <h3 className="text-lg font-semibold">{t('exportOptions')}</h3>
            <div>
                <label htmlFor="export-filename" className="block text-sm font-medium text-gray-300 mb-1">
                    {t('exportFilename')}
                </label>
                <input
                    type="text"
                    id="export-filename"
                    value={exportFileName}
                    onChange={(e) => setExportFileName(e.target.value)}
                    placeholder={t('exportFilename')}
                    disabled={isLoading || !imageUploaded}
                    className="w-full px-3 py-2 text-white bg-base-300 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-secondary disabled:bg-gray-700 disabled:cursor-not-allowed"
                />
            </div>
            <div className="relative">
                <button onClick={() => setIsExportMenuOpen(!isExportMenuOpen)} disabled={isLoading || !imageUploaded} className="w-full flex items-center justify-center gap-2 px-4 py-2 font-medium text-white bg-green-600 rounded-md hover:bg-green-500 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed">
                    <DownloadIcon className="w-5 h-5" /> {t('export')} <ArrowDownIcon className={`w-4 h-4 transition-transform ${isExportMenuOpen ? 'rotate-180' : ''}`}/>
                </button>
                {isExportMenuOpen && (
                    <div className="absolute bottom-full mb-2 w-full bg-base-300 rounded-md shadow-lg z-10">
                    <ul className="py-1">
                        <li><button onClick={() => { onExport('png', exportFileName); setIsExportMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-gray-600">{t('exportPNG')}</button></li>
                        <li><button onClick={() => { onExport('jpeg', exportFileName); setIsExportMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-gray-600">{t('exportJPG')}</button></li>
                        <li><button onClick={() => { onExport('pptx', exportFileName); setIsExportMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-gray-600">{t('exportPPTX')}</button></li>
                        <li><button onClick={() => { onExport('pdf', exportFileName); setIsExportMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-gray-600">{t('exportPDF')}</button></li>
                    </ul>
                    </div>
                )}
            </div>
        </div>
      </div>
    </aside>
  );
};

export default ControlPanel;