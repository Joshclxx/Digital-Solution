export interface AnalysisResult {
  pageCount: number;
  detectedSize: 'Letter' | 'Legal' | 'A4' | 'Other';
  dimensions: { width: number; height: number };
  coverageType: 'textOnly' | 'textWithImage' | 'fullImage';
  saturationRatio: number;
}

export async function analyzeFile(file: File): Promise<AnalysisResult> {
  const pdfjsLib = await import('pdfjs-dist');
  
  if (typeof window !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
  }

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages;

  const firstPage = await pdf.getPage(1);
  const { width, height } = firstPage.getViewport({ scale: 1 });
  
  // Convert points to inches (1 inch = 72 points)
  const wIn = width / 72;
  const hIn = height / 72;

  // Detect Size with tolerance
  let detectedSize: 'Letter' | 'Legal' | 'A4' | 'Other' = 'Other';
  
  // Letter: 8.5 x 11
  if (Math.abs(wIn - 8.5) < 0.5 && Math.abs(hIn - 11) < 0.5) {
    detectedSize = 'Letter';
  } 
  // Legal: 8.5 x 14
  else if (Math.abs(wIn - 8.5) < 0.5 && Math.abs(hIn - 14) < 0.5) {
    detectedSize = 'Legal';
  }
  // A4: 8.27 x 11.69
  else if (Math.abs(wIn - 8.27) < 0.5 && Math.abs(hIn - 11.69) < 0.5) {
    detectedSize = 'A4';
  }

  // Coverage analysis via canvas rendering — can fail on mobile due to
  // memory constraints or canvas size limits. Fallback gracefully.
  let saturationRatio = 0;
  let coverageType: 'textOnly' | 'textWithImage' | 'fullImage' = 'textWithImage';

  try {
    let totalPixels = 0;
    let highSaturationPixels = 0;

    const pagesToAnalyze = [1];
    if (pageCount > 1) pagesToAnalyze.push(Math.floor(pageCount / 2) + 1);
    if (pageCount > 2) pagesToAnalyze.push(pageCount);

    // Use lower scale on mobile to reduce memory pressure
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const renderScale = isMobile ? 0.25 : 0.5;

    for (const pageNum of pagesToAnalyze) {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: renderScale });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      if (!context) continue;

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await page.render({ canvasContext: context, viewport, 
        // @ts-ignore
        canvas: canvas 
      }).promise;

      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      for (let i = 0; i < data.length; i += 4 * 20) { 
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const saturation = max === 0 ? 0 : (max - min) / max;
        totalPixels++;
        if (saturation > 0.1) highSaturationPixels++;
      }

      // Clean up canvas to free memory on mobile
      canvas.width = 0;
      canvas.height = 0;
    }

    saturationRatio = highSaturationPixels / totalPixels;
    if (saturationRatio > 0.20) coverageType = 'fullImage';
    else if (saturationRatio > 0.02) coverageType = 'textWithImage';
    else coverageType = 'textOnly';
  } catch (canvasError) {
    // Canvas rendering failed (common on mobile Safari/low-memory devices).
    // Fall back to safe defaults — page count and size are still accurate.
    console.warn('Coverage analysis failed, using fallback:', canvasError);
    saturationRatio = 0;
    coverageType = 'textWithImage';
  }

  return {
    pageCount,
    detectedSize,
    dimensions: { width: wIn, height: hIn },
    coverageType,
    saturationRatio
  };
}

