import { useState, useRef, useEffect } from 'react';
import * as React from 'react';
import styled from 'styled-components';
import { saveDrawing } from '../services/drawingService';

// Styled Components
const Container = styled.div`
  display: flex;
  gap: 2rem;
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const DrawingArea = styled.div`
  flex: 1;
  border: 2px solid #000;
  background: white;
`;

const Canvas = styled.canvas`
  display: block;
  border: 1px solid #ccc;
`;

const Sidebar = styled.div`
  width: 300px;
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const ImageNumber = styled.h1`
  font-size: 2.5rem;
  margin: 0;
  font-weight: bold;
`;

const TimerDisplay = styled.div`
  background: #f5f5f5;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-size: 1.5rem;
  text-align: center;
  border: 1px solid #ddd;
`;

const TitleSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-size: 1rem;
  color: #333;
`;

const Input = styled.input`
  padding: 0.75rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 1rem;
  width: 100%;
  
  &:focus {
    outline: none;
    border-color: #b388ff;
  }
`;

const NextButton = styled.button`
  padding: 0.75rem;
  background: #b388ff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background: #9c77e0;
  }
`;

// Add new styled component for undo button
const UndoButton = styled.button`
  padding: 0.75rem;
  background: #ff8888;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.2s;
  margin-bottom: 1rem;

  &:hover {
    background: #ff6666;
  }

  &:disabled {
    background: #cccccc;
    cursor: not-allowed;
  }
`;

// Types
interface DrawingTestProps {
  onComplete: (drawings: Drawing[]) => void;
  participantId: string;
}

interface Drawing {
  imageData: string;
  title: string;
  number: number;
}

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 800;
const TOTAL_TIME = 20 * 60; // 20 minutes in seconds

export default function DrawingTest({ onComplete, participantId }: DrawingTestProps) {
  const [currentNumber, setCurrentNumber] = useState(1);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [title, setTitle] = useState('');
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawingHistory, setDrawingHistory] = useState<ImageData[]>([]);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    const context = canvas.getContext('2d');
    if (!context) return;

    context.lineCap = 'round';
    context.strokeStyle = 'red';
    context.lineWidth = 2;
    contextRef.current = context;

    // Load background image
    const img = new Image();
    img.src = `/raw/${currentNumber}.png`;
    img.onload = () => {
      context.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      context.drawImage(img, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      // Save initial state
      const initialState = context.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      setDrawingHistory([initialState]);
    };
  }, [currentNumber]);

  // Timer
  useEffect(() => {
    if (timeLeft <= 0) {
      // 时间到，自动完成
      handleNext();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // 时间到，自动完成
          handleNext();
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const startDrawing = (event: React.MouseEvent<HTMLCanvasElement, MouseEvent>) => {
    const { offsetX, offsetY } = event.nativeEvent;
    contextRef.current?.beginPath();
    contextRef.current?.moveTo(offsetX, offsetY);
    setIsDrawing(true);
  };

  const draw = (event: React.MouseEvent<HTMLCanvasElement, MouseEvent>) => {
    if (!isDrawing) return;
    const { offsetX, offsetY } = event.nativeEvent;
    contextRef.current?.lineTo(offsetX, offsetY);
    contextRef.current?.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    
    contextRef.current?.closePath();
    setIsDrawing(false);

    // Save the current state to history
    const canvas = canvasRef.current;
    if (canvas && contextRef.current) {
      const newState = contextRef.current.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      setDrawingHistory(prev => [...prev, newState]);
    }
  };

  const handleUndo = () => {
    if (drawingHistory.length <= 1) return;
    
    const canvas = canvasRef.current;
    const context = contextRef.current;
    if (!canvas || !context) return;

    // Remove the last state and get the previous one
    const newHistory = drawingHistory.slice(0, -1);
    const previousState = newHistory[newHistory.length - 1];
    
    // Restore the previous state
    context.putImageData(previousState, 0, 0);
    setDrawingHistory(newHistory);
  };

  const handleNext = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const drawing: Drawing = {
      imageData: canvas.toDataURL(),
      title,
      number: currentNumber
    };

    try {
      await saveDrawing({
        image: drawing.imageData,
        title: drawing.title,
        number: drawing.number,
        participantId
      });

      if (currentNumber < 12) {
        setCurrentNumber(prev => prev + 1);
        setTitle('');
      } else {
        onComplete([drawing]);
      }
    } catch (error) {
      console.error('Failed to save drawing:', error);
      alert('保存失败，请重试');
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <Container>
      <DrawingArea>
        <Canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
        />
      </DrawingArea>
      
      <Sidebar>
        <ImageNumber>NO.{currentNumber}</ImageNumber>
        <TimerDisplay>{formatTime(timeLeft)}</TimerDisplay>
        <UndoButton 
          onClick={handleUndo}
          disabled={drawingHistory.length <= 1}
        >
          Undo
        </UndoButton>
        <TitleSection>
          <Label>Title</Label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter title for your drawing"
          />
        </TitleSection>
        <NextButton onClick={handleNext}>NEXT</NextButton>
      </Sidebar>
    </Container>
  );
}
