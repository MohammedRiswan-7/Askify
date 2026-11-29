import type { ImageAttachment } from '../types/chat';
import { generateId } from '../utils/formatters';

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

export const imageAnalysisService = {
  validateImage(file: File): string | null {
    if (!file.type.startsWith('image/')) {
      return `"${file.name}" is not a supported image format.`;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return `"${file.name}" exceeds the 10 MB preview limit.`;
    }
    return null;
  },

  async createImageAttachment(file: File, analyzeRequested = false): Promise<ImageAttachment> {
    const previewUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read image preview.'));
      reader.readAsDataURL(file);
    });

    return {
      id: generateId('img'),
      name: file.name,
      size: file.size,
      type: file.type,
      previewUrl,
      analyzeRequested,
    };
  },

  /**
   * Future hook for sending staged images to the backend multimodal / vision endpoint.
   */
  async analyzeImage(
    _image: ImageAttachment,
    _backendUrl: string
  ): Promise<{ supported: boolean; message: string }> {
    return {
      supported: false,
      message: 'Image analysis is staged locally and ready for backend integration.',
    };
  },
};
