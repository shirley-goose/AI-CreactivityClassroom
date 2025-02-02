import React from 'react';
import styled from 'styled-components';

const Container = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
  text-align: left;
`;

const Title = styled.h1`
  text-align: center;
  margin-bottom: 2rem;
`;

const Text = styled.p`
  line-height: 1.6;
  margin-bottom: 1rem;
`;

const StartButton = styled.button`
  display: block;
  margin: 2rem auto;
  padding: 0.75rem 2rem;
  background: #b388ff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;

  &:hover {
    background: #9c77e0;
  }
`;

interface InstructionsProps {
  onStart: () => void;
  title?: string;
  content?: string;
}

export default function Instructions({ onStart, title = "Creative Thinking", content }: InstructionsProps) {
  return (
    <Container>
      <Title>{title}</Title>
      <Title>Instructions</Title>
      {content ? (
        <Text>{content}</Text>
      ) : (
        <>
          <Text>
            This is an exercise to see how well you can express yourself creatively by some drawings. There are <strong style={{color: 'red'}}>12 drawings</strong> to make. <strong style={{color: 'red'}}>Work fast</strong>. Try to draw a creative picture that no one else would think of.
          </Text>
          <Text>
            You will be given about <strong style={{color: 'red'}}>20 minutes</strong> to complete these pictures. Work in each frame by their numbered order, do not skip around. Make a picture using the line or form inside each frame as a part of your picture. You may draw anywhere in the frame depending upon what kind of picture you wish to make.
          </Text>
          <Text>
            Upon completing each picture think of <strong>a clever title</strong> for your picture and write it on the title line at the bottom of the picture. Do not worry about your spelling. Creating an original title for your picture is more important here than penmanship or spelling. Your title should tell what each picture is.
          </Text>
          <Text>
            Draw as many pictures as you can in the time given.
          </Text>
        </>
      )}
      <StartButton onClick={onStart}>开始测试</StartButton>
    </Container>
  );
} 