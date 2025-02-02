import React, { useState } from 'react';
import styled from 'styled-components';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
  padding: 2rem;
`;

const Input = styled.input`
  padding: 0.75rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 1rem;
  width: 200px;
`;

const Button = styled.button`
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

interface ParticipantInputProps {
  onStart: (participantId: string) => void;
}

export default function ParticipantInput({ onStart }: ParticipantInputProps) {
  const [participantId, setParticipantId] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (participantId.trim()) {
      onStart(participantId.trim());
    }
  };

  return (
    <Container>
      <h2>请输入被试编号</h2>
      <form onSubmit={handleSubmit}>
        <Input
          type="text"
          value={participantId}
          onChange={(e) => setParticipantId(e.target.value)}
          placeholder="输入编号"
          required
        />
        <Button type="submit">开始测试</Button>
      </form>
    </Container>
  );
} 