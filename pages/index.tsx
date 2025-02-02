import React, { useState } from 'react';
import DrawingTest from '../components/DrawingTest';
import ParticipantInput from '../components/ParticipantInput';
import Instructions from '../components/Instructions';
import Questionnaire from '../components/Questionnaire';
import { AppContainer } from '../components/Layout';

type TestStage = 'input' | 'drawingInstructions' | 'drawing' | 'questionnaireInstructions' | 'questionnaire';

export default function Home() {
  const [participantId, setParticipantId] = useState<string | null>(null);
  const [stage, setStage] = useState<TestStage>('input');

  const handleDrawingComplete = () => {
    setStage('questionnaireInstructions');
  };

  const handleQuestionnaireComplete = () => {
    // 处理问卷完成后的逻辑
    console.log('All tests completed');
  };

  // 根据不同阶段显示不同内容
  if (!participantId) {
    return (
      <AppContainer>
        <h1>Creative Classroom</h1>
        <ParticipantInput onStart={(id) => {
          setParticipantId(id);
          setStage('drawingInstructions');
        }} />
      </AppContainer>
    );
  }

  switch (stage) {
    case 'drawingInstructions':
      return (
        <AppContainer>
          <Instructions onStart={() => setStage('drawing')} />
        </AppContainer>
      );

    case 'drawing':
      return (
        <AppContainer>
          <h1>Creative Classroom</h1>
          <DrawingTest 
            onComplete={handleDrawingComplete} 
            participantId={participantId}
          />
        </AppContainer>
      );

    case 'questionnaireInstructions':
      return (
        <AppContainer>
          <h1>Creative Feeling</h1>
          <Instructions 
            title="Creative Feeling"
            content={`This is an exercise which will help you find out how creative you feel about yourself. Among the following short
            sentences, you will find some that definitely fit you better than others. These should be marked with an X in
            the "MOSTLY TRUE ABOUT ME" column. Some sentences may fit you only part of the time and should be
            marked with an X in the "PARTLY TRUE OR UNTRUE ABOUT ME" column. Other sentences will not fit you at
            all and should be marked with an X in the "MOSTLY UNTRUE (FALSE) ABOUT ME" column.
            Those sentences that you cannot make a decision about should be marked with an X in the "CANNOT
            REALLY DECIDE" column. Mark every sentence and do not think a long time about the sentence. There are
            no right or wrong answers.
            Mark your first feeling as you read each sentence. This is not a timed exercise, but work as quickly as you
            can. Remember to try and answer each sentence by the way you really feel about yourself. Place an X in the
            column which you feel is most nearly like you.`}
            onStart={() => setStage('questionnaire')}
          />
        </AppContainer>
      );

    case 'questionnaire':
      return (
        <AppContainer>
          <h1>Creative Feeling</h1>
          <Questionnaire 
            participantId={participantId}
            onComplete={handleQuestionnaireComplete}
          />
        </AppContainer>
      );

    default:
      return null;
  }
}

interface Drawing {
  imageData: string;
  title: string;
  number: number;
} 