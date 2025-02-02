import json
from zhipuai import ZhipuAI
import datetime
import os
from pathlib import Path
import base64

# API密钥
api_key = "2266f545928a990c5f3d1699146b8cb5.JwQBH5RuTunPx1a0"

def read_titles(participant_id):
    """读取titles.txt文件中的标题"""
    titles = {}
    title_path = Path(f"data/{participant_id}/titles.txt")
    if title_path.exists():
        with open(title_path, 'r', encoding='utf-8') as f:
            for line in f:
                if line.strip():
                    num, title = line.strip().split('. ', 1)
                    titles[int(num)] = title
    return titles

def calculate_flexibility_score(categories):
    """计算Flexibility得分：每变化一次加1分，最高11分"""
    if not categories:
        return 0
    changes = 0
    prev_category = categories[0]
    for category in categories[1:]:
        if category != prev_category:
            changes += 1
            prev_category = category
    return min(changes, 11)  # 确保最高分为11

def calculate_total_scores(assessments):
    """计算总分"""
    total_scores = {
        "Fluency": 0,
        "Title": 0,
        "Flexibility": [],  # 临时存储类别
        "Originality": 0,
        "Elaboration": 0
    }
    
    # 遍历所有评估结果
    for drawing_num in range(1, 13):
        drawing_key = f"drawing_{drawing_num}"
        if drawing_key not in assessments:
            continue
            
        assessment = assessments[drawing_key]
        
        # 累加各项分数
        if 'Fluency' in assessment:
            total_scores['Fluency'] += assessment['Fluency'].get('score', 0)
        if 'Title' in assessment:
            total_scores['Title'] += assessment['Title'].get('score', 0)
        flex_key = 'Flexibility' if 'Flexibility' in assessment else 'Flexibility Category'
        if flex_key in assessment:
            total_scores['Flexibility'].append(assessment[flex_key])
        if 'Originality' in assessment:
            total_scores['Originality'] += assessment['Originality'].get('score', 0)
        if 'Elaboration' in assessment:
            total_scores['Elaboration'] += assessment['Elaboration'].get('score', 0)
    
    # 计算Flexibility的最终得分
    flexibility_score = calculate_flexibility_score(total_scores['Flexibility'])
    
    # 读取现有的Final_Score.json
    output_dir = Path(f"data/{participant_id}/assessment")
    final_score_path = output_dir / "Final_Score.json"
    
    if final_score_path.exists():
        with open(final_score_path, 'r', encoding='utf-8') as f:
            final_scores = json.load(f)
    else:
        final_scores = {}
    
    # 更新thinking相关分数
    thinking_scores = {
        "Fluency": total_scores['Fluency'],
        "Title": total_scores['Title'],
        "Flexibility": flexibility_score,
        "Originality": total_scores['Originality'],
        "Elaboration": total_scores['Elaboration'],
        "Flexibility_sequence": total_scores['Flexibility']
    }
    
    # 计算Creative Thinking总分
    creative_thinking_total = sum(
        score for key, score in thinking_scores.items() 
        if isinstance(score, (int, float)) and key != "Flexibility_sequence"
    )
    
    # 更新Final_Score.json
    final_scores.update({
        "Thinking_Scores": thinking_scores,
        "Creative_Thinking_Total": creative_thinking_total
    })
    
    return final_scores

def describe_drawings(participant_id):
    """读取并描述所有绘画"""
    client = ZhipuAI(api_key=api_key)
    all_assessments = {}
    
    # 读取标题
    titles = read_titles(participant_id)
    
    # 遍历12张图片
    for i in range(1, 13):
        img_path = f"data/{participant_id}/drawing_{i}.png"
        
        if not os.path.exists(img_path):
            print(f"Warning: Drawing {i} not found")
            continue
            
        # 读取并编码图片
        with open(img_path, 'rb') as img_file:
            img_base = base64.b64encode(img_file.read()).decode('utf-8')
        
        # 获取标题
        title = titles.get(i, "Untitled")
        
        # 发送API请求
        response = client.chat.completions.create(
            model="glm-4v-plus",
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/png;base64,{img_base}"
                            }
                        },
                        {
                            "type": "text",
                            "text": f"""You are the creativity assessor now. The title given to this drawing is: "{title}". 
                            The creation of the user is all in red. The black is the original frame. You need to compare the red creation with the black original frame to assess the user's creativity, which is composed of 5 categories:

                            1. Fluency (0-1):
                            - Compare the black frame and red drawing. Score 1 if there are any changes made in red, 0 if none.

                            2. Title (0-3):
                            - 0: no title
                            - 1: simple title without modifiers
                            - 2: name with descriptive modifiers
                            - 3: imaginative title beyond what's shown

                            3. Flexibility Category:
                            Classify into one of these categories (output the letter only):
                            Living (L) - people, faces, flowers, trees, animals, etc.
                            Mechanical (M) - boats, spaceships, bicycles, cars, tools, toys, equipment, etc.
                            Symbol (S) - letters, numbers, names, flags, or other items that express meaning, etc.
                            View (V) - cities, highways, oceans, mountains, courtyards, parks, etc.
                            Utility (U) - houses, clothing, food, furniture, etc.

                            4. Originality (1-3):
                            - 1: draw outside black frame only
                            - 2: draw inside black frame only
                            - 3: draw both inside and outside black frame

                            5. Elaboration (0-3):
                            - 0: symmetrical both inside and outside
                            - 1: asymmetrical outside frame
                            - 2: asymmetrical inside frame
                            - 3: asymmetrical throughout with details both inside and outside

                            For Fluency, Title, Originality, and Elaboration, please provide both score and explanation.
                            For Flexibility, only provide the cate11gory letter (L/M/S/V/U).
                            Please output in JSON format."""
                        }
                    ]
                }
            ]
        )
        
        try:
            result = json.loads(response.choices[0].message.content.strip('`json').strip())
            all_assessments[f"drawing_{i}"] = result
            print(f"Processed drawing {i}")
        except json.JSONDecodeError:
            print(f"Error parsing result for drawing {i}")
            continue
    
    # 创建结果目录
    output_dir = Path(f"data/{participant_id}/assessment")
    output_dir.mkdir(exist_ok=True)
    
    # 保存详细评估结果
    with open(output_dir / "CTresult.json", 'w', encoding='utf-8') as f:
        json.dump({"participant_id": participant_id, "individual_assessments": all_assessments}, 
                 f, ensure_ascii=False, indent=2)
    
    # 计算并保存总分
    final_scores = calculate_total_scores(all_assessments)
    with open(output_dir / "Final_Score.json", 'w', encoding='utf-8') as f:
        json.dump(final_scores, f, ensure_ascii=False, indent=2)
    
    print(f"\nAssessment completed. Results saved in data/{participant_id}/assessment/")
    return all_assessments, final_scores

if __name__ == "__main__":
    participant_id = input("Enter participant ID to assess: ")
    assessments, scores = describe_drawings(participant_id)