import axios from 'axios';

interface DrawingData {
  image: string;
  title: string;
  number: number;
  participantId: string;
}

export const saveDrawing = async (drawingData: DrawingData) => {
  try {
    const response = await fetch('/api/save-drawing', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(drawingData),
    });

    if (!response.ok) {
      throw new Error('Failed to save drawing');
    }

    return await response.json();
  } catch (error) {
    console.error('Error saving drawing:', error);
    throw error;
  }
};
