// Fix: Provide a full implementation for export functionalities.
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import PptxGenJS from 'pptxgenjs';

// Helper to trigger download
const downloadURI = (uri: string, name: string) => {
  const link = document.createElement('a');
  link.download = name;
  link.href = uri;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportAsImage = async (
  element: HTMLElement,
  fileName: string,
  format: 'png' | 'jpeg'
): Promise<void> => {
  const canvas = await html2canvas(element, {
    backgroundColor: null, // Transparent background for PNG
    useCORS: true,
  });
  const imageType = format === 'jpeg' ? 'image/jpeg' : 'image/png';
  const image = canvas.toDataURL(imageType, 1.0);
  downloadURI(image, `${fileName}.${format}`);
};

export const exportAsPDF = async (
  element: HTMLElement,
  fileName: string
): Promise<void> => {
  const canvas = await html2canvas(element, { useCORS: true });
  const imgData = canvas.toDataURL('image/png');

  const imgWidth = canvas.width;
  const imgHeight = canvas.height;

  // Create a PDF with dimensions matching the image
  const pdf = new jsPDF({
    orientation: imgWidth > imgHeight ? 'landscape' : 'portrait',
    unit: 'px',
    format: [imgWidth, imgHeight]
  });

  pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
  pdf.save(`${fileName}.pdf`);
};

export const exportAsPPTX = async (
  element: HTMLElement,
  fileName: string
): Promise<void> => {
  const canvas = await html2canvas(element, { useCORS: true });
  const imgData = canvas.toDataURL('image/png');

  const pptx = new PptxGenJS();
  const slide = pptx.addSlide();

  // Use the 'sizing' option to fit the image to the slide while preserving aspect ratio.
  // The container is defined as the entire slide area (10" x 5.625" for a 16:9 layout, starting at position 0,0).
  // The 'contain' type ensures the image is scaled down to fit within this area without distortion.
  slide.addImage({
    data: imgData,
    sizing: { type: 'contain', w: 10, h: 5.625, x: 0, y: 0 },
  });

  await pptx.writeFile({ fileName: `${fileName}.pptx` });
};
