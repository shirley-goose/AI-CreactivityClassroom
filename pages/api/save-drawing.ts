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
    const { image, title, number, participantId } = req.body;

    // 验证数据
    if (!image || !number || !participantId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // 创建数据目录
    const dataDir = path.join(process.cwd(), 'data', participantId);
    await fs.mkdir(dataDir, { recursive: true });

    // 保存图片数据
    const base64Data = image.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');
    const fileName = `drawing_${number}.png`;
    await fs.writeFile(path.join(dataDir, fileName), buffer);

    // 追加标题到 titles.txt
    const titleLine = `${number}. ${title || 'Untitled'}\n`;
    await fs.appendFile(
      path.join(dataDir, 'titles.txt'),
      titleLine,
      { flag: 'a+' }
    );

    // 保存基本信息
    const metadata = {
      title,
      number,
      timestamp: new Date().toISOString()
    };
    await fs.writeFile(
      path.join(dataDir, `metadata.json`),
      JSON.stringify(metadata, null, 2)
    );

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Server error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
} 