import { Language } from './types';

export const LOCALIZATION: Record<Language, Record<string, string>> = {
  en: {
    title: 'Image Annotation AI',
    uploadImage: 'Upload Image',
    uploadPrompt: 'Click or drag & drop to upload',
    supportedFormats: 'PNG, JPG/JPEG',
    annotationLabels: 'Annotation Labels',
    labelPlaceholder: 'Enter one label per line...',
    generateAnnotations: 'Generate Annotations',
    manualActions: 'Manual Actions',
    addAnnotation: 'Add Annotation',
    export: 'Export',
    exportAs: 'Export as',
    exportOptions: 'Export Options',
    exportFilename: 'Export Filename',
    exportPNG: 'Export as PNG',
    exportJPG: 'Export as JPG',
    exportPPTX: 'Export as PPTX',
    exportPDF: 'Export as PDF',
    clearSelection: 'Clear Selection',
  },
  ja: {
    title: '画像注釈AI',
    uploadImage: '画像をアップロード',
    uploadPrompt: 'クリックまたはドラッグ＆ドロップでアップロード',
    supportedFormats: 'PNG, JPG/JPEG',
    annotationLabels: '注釈ラベル',
    labelPlaceholder: 'ラベルを1行に1つずつ入力...',
    generateAnnotations: '注釈を生成',
    manualActions: '手動操作',
    addAnnotation: '注釈を追加',
    export: 'エクスポート',
    exportAs: '形式を指定してエクスポート',
    exportOptions: 'エクスポートオプション',
    exportFilename: 'エクスポートファイル名',
    exportPNG: 'PNGとしてエクスポート',
    exportJPG: 'JPGとしてエクスポート',
    exportPPTX: 'PPTXとしてエクスポート',
    exportPDF: 'PDFとしてエクスポート',
    clearSelection: '選択をクリア',
  },
};

export const useLocalization = (language: Language) => {
  return (key: string) => LOCALIZATION[language][key] || key;
};