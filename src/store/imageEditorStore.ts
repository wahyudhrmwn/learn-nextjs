import { create } from 'zustand';

export type FilterType = 
  | 'none'
  | 'grayscale'
  | 'sepia'
  | 'blur'
  | 'brightness'
  | 'contrast'
  | 'saturate'
  | 'invert'
  | 'hue-rotate';

export interface ImageFilter {
  type: FilterType;
  value: number; // 0-100
}

export interface ImageEditorState {
  image: HTMLImageElement | null;
  imageUrl: string | null;
  filters: ImageFilter[];
  brightness: number;
  contrast: number;
  saturation: number;
  blur: number;
  rotation: number;
  scale: number;
  opacity: number;
  sharpen: number;
  flipHorizontal: boolean;
  flipVertical: boolean;
  crop: { x: number; y: number; width: number; height: number } | null;
  
  // Actions
  loadImage: (url: string) => Promise<void>;
  clearImage: () => void;
  addFilter: (filter: FilterType, value?: number) => void;
  removeFilter: (filter: FilterType) => void;
  updateFilter: (filter: FilterType, value: number) => void;
  setBrightness: (value: number) => void;
  setContrast: (value: number) => void;
  setSaturation: (value: number) => void;
  setBlur: (value: number) => void;
  setRotation: (degrees: number) => void;
  setScale: (scale: number) => void;
  setOpacity: (value: number) => void;
  setSharpen: (value: number) => void;
  setFlipHorizontal: (flip: boolean) => void;
  setFlipVertical: (flip: boolean) => void;
  setCrop: (crop: { x: number; y: number; width: number; height: number } | null) => void;
  
  // Utilities
  applyFilters: (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => void;
  exportImage: (format: 'png' | 'jpg' | 'webp') => Promise<string | null>;
  reset: () => void;
}

export const useImageEditorStore = create<ImageEditorState>((set, get) => ({
  image: null,
  imageUrl: null,
  filters: [],
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blur: 0,
  rotation: 0,
  scale: 1,
  opacity: 100,
  sharpen: 0,
  flipHorizontal: false,
  flipVertical: false,
  crop: null,

  loadImage: async (url) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        set({ image: img, imageUrl: url });
        resolve();
      };
      img.onerror = reject;
      img.src = url;
    });
  },

  clearImage: () => {
    set({
      image: null,
      imageUrl: null,
      filters: [],
      brightness: 100,
      contrast: 100,
      saturation: 100,
      blur: 0,
      rotation: 0,
      scale: 1,
      opacity: 100,
      sharpen: 0,
      flipHorizontal: false,
      flipVertical: false,
      crop: null,
    });
  },

  addFilter: (filter, value = 50) => {
    set((state) => {
      if (state.filters.some((f) => f.type === filter)) return state;
      return {
        filters: [...state.filters, { type: filter, value }],
      };
    });
  },

  removeFilter: (filter) => {
    set((state) => ({
      filters: state.filters.filter((f) => f.type !== filter),
    }));
  },

  updateFilter: (filter, value) => {
    set((state) => ({
      filters: state.filters.map((f) =>
        f.type === filter ? { ...f, value } : f
      ),
    }));
  },

  setBrightness: (value) => {
    set({ brightness: value });
  },

  setContrast: (value) => {
    set({ contrast: value });
  },

  setSaturation: (value) => {
    set({ saturation: value });
  },

  setBlur: (value) => {
    set({ blur: value });
  },

  setRotation: (degrees) => {
    set({ rotation: degrees });
  },

  setScale: (scale) => {
    set({ scale });
  },

  setOpacity: (value) => {
    set({ opacity: value });
  },

  setSharpen: (value) => {
    set({ sharpen: value });
  },

  setFlipHorizontal: (flip) => {
    set({ flipHorizontal: flip });
  },

  setFlipVertical: (flip) => {
    set({ flipVertical: flip });
  },

  setCrop: (crop) => {
    set({ crop });
  },

  applyFilters: (canvas, ctx) => {
    const { brightness, contrast, saturation, blur, rotation, scale, filters } = get();
    
    // Apply CSS filters
    let filterString = '';
    
    if (brightness !== 100) {
      filterString += `brightness(${brightness}%) `;
    }
    if (contrast !== 100) {
      filterString += `contrast(${contrast}%) `;
    }
    if (saturation !== 100) {
      filterString += `saturate(${saturation}%) `;
    }
    if (blur > 0) {
      filterString += `blur(${blur}px) `;
    }
    
    filters.forEach((f) => {
      switch (f.type) {
        case 'grayscale':
          filterString += `grayscale(${f.value}%) `;
          break;
        case 'sepia':
          filterString += `sepia(${f.value}%) `;
          break;
        case 'invert':
          filterString += `invert(${f.value}%) `;
          break;
        case 'hue-rotate':
          filterString += `hue-rotate(${f.value * 3.6}deg) `;
          break;
      }
    });
    
    if (filterString) {
      ctx.filter = filterString.trim();
    }
  },

  exportImage: async (format) => {
    const { image, imageUrl, brightness, contrast, saturation, blur, rotation, scale } = get();
    if (!imageUrl || !image) return null;
    
    return new Promise<string | null>((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        resolve(null);
        return;
      }
      
      // Calculate dimensions with rotation
      const rad = (rotation * Math.PI) / 180;
      const cos = Math.abs(Math.cos(rad));
      const sin = Math.abs(Math.sin(rad));
      
      const scaledWidth = image.width * scale;
      const scaledHeight = image.height * scale;
      
      const canvasWidth = scaledWidth * cos + scaledHeight * sin;
      const canvasHeight = scaledWidth * sin + scaledHeight * cos;
      
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
      
      // Set filters
      let filterString = '';
      if (brightness !== 100) {
        filterString += `brightness(${brightness}%) `;
      }
      if (contrast !== 100) {
        filterString += `contrast(${contrast}%) `;
      }
      if (saturation !== 100) {
        filterString += `saturate(${saturation}%) `;
      }
      if (blur > 0) {
        filterString += `blur(${blur}px) `;
      }
      
      if (filterString) {
        ctx.filter = filterString.trim();
      }
      
      // Translate to center for rotation
      ctx.translate(canvasWidth / 2, canvasHeight / 2);
      ctx.rotate(rad);
      
      // Draw image
      ctx.drawImage(
        image,
        -scaledWidth / 2,
        -scaledHeight / 2,
        scaledWidth,
        scaledHeight
      );
      
      // Convert to blob URL
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            resolve(url);
          } else {
            resolve(null);
          }
        },
        `image/${format}`,
        0.95
      );
    });
  },

  reset: () => {
    set({
      filters: [],
      brightness: 100,
      contrast: 100,
      saturation: 100,
      blur: 0,
      rotation: 0,
      scale: 1,
      opacity: 100,
      sharpen: 0,
      flipHorizontal: false,
      flipVertical: false,
      crop: null,
    });
  },
}));

