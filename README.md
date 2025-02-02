# Creative Assessment Web Application

这是一个基于Web的创造力评估应用程序，包含创造性思维测试(Creative Thinking)和创造性情感测试(Creative Feeling)两个部分。

## 安装步骤

### 1. 环境配置

首先确保您的系统已安装:
- Python 3.7+
- Node.js 14+
- npm 6+

安装所需的Python包:
```bash
pip install zhipuai pandas pathlib
```

安装Node.js依赖:
```bash
npm install
```
### 2. 创建数据存储文件夹:
   ```bash
   mkdir data
   ```

### 3. 启动应用

启动开发服务器:
```bash
npm run dev
```

服务器启动后，在浏览器中访问 `http://localhost:3000`

### 4. 测试流程

    在网页中按顺序完成测试:
   - 首先输入被试编号
   - 完成Creative Thinking测试（绘画测试）
   - 完成Creative Feeling问卷

    所有测试数据将保存在 `data/[被试编号]` 文件夹中，包括：
   - drawing_1.png 到 drawing_12.png：绘画测试结果
   - titles.txt：绘画标题
   - questionnaire_results.csv：问卷答案
   - metadata.json：测试元数据

### 5. 数据分析

运行评估脚本:
```bash
# 分析Creative Thinking测试结果
python assess/ThinkingAssess.py

# 分析Creative Feeling问卷结果
python assess/FeelingAssess.py
```

分析结果将保存在 `data/[被试编号]/assessment` 文件夹中:
- `CTresult.json`: Creative Thinking详细评估结果
- `Final_Score.json`: 包含两个测试的最终得分

## 项目结构

```
.
├── assess/                  # 评估脚本
│   ├── FeelingAssess.py    # Creative Feeling评估脚本
│   └── ThinkingAssess.py   # Creative Thinking评估脚本
├── components/             # React组件
│   ├── DrawingTest.tsx     # 绘画测试组件
│   ├── Instructions.tsx    # 说明组件
│   ├── Layout.tsx         # 布局组件
│   ├── ParticipantInput.tsx # 被试信息输入组件
│   └── Questionnaire.tsx   # 问卷组件
├── data/                   # 数据存储目录
├── pages/                  # Next.js页面
│   ├── api/               # API路由
│   │   ├── save-drawing.ts
│   │   └── save-questionnaire.ts
│   └── index.tsx
├── public/                 # 静态资源
│   └── raw/               # 原始测试素材
│       ├── [1-12].png     # 绘画测试底图
│       └── questionnaire.csv # 问卷题目
├── services/              # 服务层
│   └── drawingService.ts
└── styles/               # 样式文件
    └── app.css
```

## 注意事项

1. 确保在运行评估脚本前已完成所有测试
2. 每个被试的数据会存储在以其编号命名的独立文件夹中
3. 评估结果会自动保存在对应被试文件夹的assessment子文件夹中
4. public/raw目录下的原始素材文件不要删除或修改
5. 运行评估脚本时需要输入被试编号，确保与测试时使用的编号一致

## 技术栈

- Frontend: Next.js, TypeScript, React
- Backend: Next.js API Routes
- Data Processing: Python, zhipuai
- Styling: CSS