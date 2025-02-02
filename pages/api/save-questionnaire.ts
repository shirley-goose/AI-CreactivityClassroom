import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs/promises';
import path from 'path';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { participantId, answers } = req.body;

    // 准备数据：50行（题目）x 5列（序号 + 4个选项）
    const data = [];
    
    // 添加表头
    data.push(['序号', 'Mostly True About Me', 'Partly True or Untrue About Me', 'Mostly Untrue About Me', 'Cannot Really Decide']);
    
    // 处理每个问题的答案
    for (let i = 1; i <= 50; i++) {
      const row = [i, 0, 0, 0, 0]; // 默认所有选项都是0
      
      // 根据答案设置对应的列为1
      const answer = answers[i];
      switch (answer) {
        case 'yes':
          row[1] = 1; // Mostly True About Me
          break;
        case 'maybe':
          row[2] = 1; // Partly True or Untrue About Me
          break;
        case 'no':
          row[3] = 1; // Mostly Untrue About Me
          break;
        case 'dont_know':
          row[4] = 1; // Cannot Really Decide
          break;
      }
      
      data.push(row);
    }

    // 确保目录存在
    const dataDir = path.join(process.cwd(), 'data', participantId);
    await fs.mkdir(dataDir, { recursive: true });

    // 同时保存一个CSV版本以便于后续处理
    const csvContent = data.map(row => row.join(',')).join('\n');
    await fs.writeFile(
      path.join(dataDir, 'questionnaire_results.csv'),
      csvContent,
      'utf-8'
    );

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Server error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
} 