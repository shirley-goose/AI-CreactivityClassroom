import React, { useState } from 'react';
import styled from 'styled-components';

const Container = styled.div`
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem;
`;

const QuestionItem = styled.div`
  margin-bottom: 2rem;
  padding: 1rem;
  border: 1px solid #eee;
  border-radius: 8px;
`;

const Question = styled.p`
  margin-bottom: 1rem;
  font-size: 1.1rem;
`;

const OptionsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
`;

const Option = styled.button<{ isSelected: boolean }>`
  padding: 0.75rem;
  border: 1px solid ${props => props.isSelected ? '#b388ff' : '#ddd'};
  background: ${props => props.isSelected ? '#b388ff20' : 'white'};
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #b388ff10;
  }
`;

const SubmitButton = styled.button`
  display: block;
  margin: 2rem auto;
  padding: 1rem 2rem;
  background: #b388ff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1.1rem;
  cursor: pointer;

  &:hover {
    background: #9c77e0;
  }
`;

interface QuestionnaireProps {
  participantId: string;
  onComplete: () => void;
}

interface Question {
  number: number;
  text: string;
  category: string;
}

const QUESTIONS: Question[] = [
  { number: 1, text: "In school I try to guess about things even if I'm not right.", category: "Rt1" },
  { number: 2, text: "I like to look at things more closely to find details I haven't seen before.", category: "Cu1" },
  { number: 3, text: "I usually ask questions when I don't know something.", category: "Cu1" },
  { number: 4, text: "I never like to have a plan for doing things.", category: "Co2" },
  { number: 5, text: "I want to know that I can win before I try playing a new game.", category: "Rt2" },
  { number: 6, text: "I like to dream about things I want to know or do.", category: "Im1" },
  { number: 7, text: "If I can't do something the first time, I keep trying until I can do it.", category: "Co1" },
  { number: 8, text: "I never choose a game to play that no one else knows.", category: "Rt2" },
  { number: 9, text: "I like doing things the same way rather than finding new ways.", category: "Co2" },
  { number: 10, text: "I like to find out if things are really true.", category: "Co1" },
  { number: 11, text: "I like doing many new things.", category: "Cu1" },
  { number: 12, text: "I like making new friends.", category: "Cu1" },
  { number: 13, text: "I like to think about things that have never happened to me.", category: "Im1" },
  { number: 14, text: "I do not like to dream about someday being a good artist, musician, or poet.", category: "Im2" },
  { number: 15, text: "Some of my ideas are so exciting to me that I forget other things.", category: "Co1" },
  { number: 16, text: "I would rather live and work on a space station than live here on earth.", category: "Im1" },
  { number: 17, text: "I get nervous when I don't know what's going to happen next.", category: "Co2" },
  { number: 18, text: "I like things that are different.", category: "Co1" },
  { number: 19, text: "I often wonder what other people are thinking.", category: "Cu1" },
  { number: 20, text: "I like stories or TV about things that have already happened in the past.", category: "Im2" },
  { number: 21, text: "I feel OK about joining some friends and sharing my ideas.", category: "Rt1" },
  { number: 22, text: "I usually keep quiet when things go wrong or when 1 make a mistake.", category: "Rt2" },
  { number: 23, text: "When I grow up, I would like to do or make something no one else has thought of before.", category: "Im1" },
  { number: 24, text: "I like friends who do everything the same old way all the time.", category: "Co2" },
  { number: 25, text: "I usually don't like most rules.", category: "Rt1" },
  { number: 26, text: "I like to solve a problem even if it has no right answer.", category: "Co1" },
  { number: 27, text: "There are many things I would like to experiment with.", category: "Cu1" },
  { number: 28, text: "Once I find an answer to a problem, I like to stick to it instead of trying to find other answers.", category: "Cu2" },
  { number: 29, text: "I don't like to talk in front of my class.", category: "Rt2" },
  { number: 30, text: "When I read or watch TV, I like to pretend I am someone in the story.", category: "Im1" },
  { number: 31, text: "I like to dream about how people lived 200 years ago.", category: "Im1" },
  { number: 32, text: "I don't like it when my friends cannot make a decision.", category: "Rt2" },
  { number: 33, text: "I like to explore old trunks and boxes just to see what might be in them.", category: "Cu1" },
  { number: 34, text: "I would like to have my parents and teachers keep doing things the same way instead of changing.", category: "Rt2" },
  { number: 35, text: "I know the way I feel about things is right.", category: "Rt1" },
  { number: 36, text: "It's fun to guess and see if I'm right.", category: "Rt1" },
  { number: 37, text: "It's fun to try puzzles and games that make me wonder about what's going to happen next.", category: "Cu1" },
  { number: 38, text: "I am interested in machines, and wonder what they look like inside and how they run.", category: "Cu1" },
  { number: 39, text: "My best friends dislike having silly ideas.", category: "Im2" },
  { number: 40, text: "I like to think about new ideas even if I can't use them.", category: "Im1" },
  { number: 41, text: "I like to keep everything in a special place.", category: "Co2" },
  { number: 42, text: "It would be exciting to try and find answers for problems in the future.", category: "Co1" },
  { number: 43, text: "I like to try new things just to see what will happen.", category: "Rt1" },
  { number: 44, text: "I am usually more interested in playing games I enjoy than winning them.", category: "Rt1" },
  { number: 45, text: "I like to think about exciting things that no one has ever thought of.", category: "Im1" },
  { number: 46, text: "When I see a picture of someone I don't know, I like to wonder what that person is like.", category: "Im1" },
  { number: 47, text: "I like to look at books and magazines just to see what is in them.", category: "Cu1" },
  { number: 48, text: "I think there is just one right answer to most questions.", category: "Co2" },
  { number: 49, text: "I like to ask questions about things other people don't think about.", category: "Cu1" },
  { number: 50, text: "I really like having lots of interesting things to do at home or in school.", category: "Co1" }
];

export default function Questionnaire({ participantId, onComplete }: QuestionnaireProps) {
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [currentQuestion, setCurrentQuestion] = useState(1);

  const handleAnswer = (questionNumber: number, answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionNumber]: answer
    }));

    // 自动进入下一题
    if (questionNumber < 50) {
      setTimeout(() => setCurrentQuestion(questionNumber + 1), 300);
    }
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < 50) {
      alert('请回答所有问题');
      return;
    }

    try {
      const response = await fetch('/api/save-questionnaire', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          participantId,
          answers
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save questionnaire');
      }

      onComplete();
    } catch (error) {
      console.error('Error saving questionnaire:', error);
      alert('保存失败，请重试');
    }
  };

  const currentQ = QUESTIONS[currentQuestion - 1];

  return (
    <Container>
      <QuestionItem>
        <Question>{currentQ.number}. {currentQ.text}</Question>
        <OptionsContainer>
          <Option 
            isSelected={answers[currentQuestion] === 'yes'}
            onClick={() => handleAnswer(currentQuestion, 'yes')}
          >
            Mostly True About Me
          </Option>
          <Option 
            isSelected={answers[currentQuestion] === 'maybe'}
            onClick={() => handleAnswer(currentQuestion, 'maybe')}
          >
            Partly True or Untrue About Me
          </Option>
          <Option 
            isSelected={answers[currentQuestion] === 'no'}
            onClick={() => handleAnswer(currentQuestion, 'no')}
          >
            Mostly Untrue About Me
          </Option>
          <Option 
            isSelected={answers[currentQuestion] === 'dont_know'}
            onClick={() => handleAnswer(currentQuestion, 'dont_know')}
          >
            Cannot Really Decide
          </Option>
        </OptionsContainer>
      </QuestionItem>
      <div style={{ textAlign: 'center', marginTop: '1rem' }}>
        {currentQuestion} / 50
      </div>
      {currentQuestion === 50 && (
        <SubmitButton onClick={handleSubmit}>完成测试</SubmitButton>
      )}
    </Container>
  );
} 