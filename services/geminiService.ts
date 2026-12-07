export interface EditedImageResult {
  imageUrl: string;
  isAiEdited: boolean;
}

export const generateBirthdayCaption = async (
  name: string,
  age: string | undefined,
  relation: string,
  vibe: string,
  additionalInfo?: string
): Promise<string> => {
  try {
    const response = await fetch('/api/caption', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name,
        age,
        relation,
        vibe,
        additionalInfo,
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Server responded with status ${response.status}`);
    }

    const data = await response.json();
    if (!data.caption) {
      throw new Error('No caption returned from server');
    }

    return data.caption;
  } catch (error: any) {
    console.error('Error generating caption:', error);
    throw new Error(error.message || 'Failed to generate caption.');
  }
};

export const generateEditedImage = async (
  base64Image: string,
  caption: string,
  vibe: string
): Promise<EditedImageResult> => {
  try {
    const response = await fetch('/api/edit-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        base64Image,
        caption,
        vibe,
      }),
    });

    if (!response.ok) {
      console.warn('Server failed to edit image, falling back to original.');
      return { imageUrl: base64Image, isAiEdited: false };
    }

    const data = await response.json();
    return {
      imageUrl: data.imageUrl || base64Image,
      isAiEdited: Boolean(data.isAiEdited),
    };
  } catch (error) {
    console.warn('Network error during image edit, falling back to original:', error);
    return { imageUrl: base64Image, isAiEdited: false };
  }
};
