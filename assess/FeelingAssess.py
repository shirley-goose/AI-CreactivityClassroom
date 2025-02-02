import pandas as pd
from pathlib import Path
import json

def calculate_feeling_scores(participant_id):
    """计算feeling问卷的得分"""
    
    # 定义各个类别对应的题号（减1是因为pandas的索引从0开始）
    categories = {
        'risk-taking': [0, 4, 7, 20, 21, 24, 28, 31, 33, 34, 35, 42, 43],
        'curiosity': [1, 2, 10, 11, 18, 26, 27, 32, 36, 37, 46, 48],
        'complexity': [3, 6, 8, 9, 14, 16, 17, 23, 25, 40, 41, 47, 49],
        'imagination': [5, 12, 13, 15, 19, 22, 29, 30, 38, 39, 44, 45]
    }
    
    # 定义Mostly True About Me得2分的题号
    mostly_true_scores_2 = [0, 1, 2, 5, 6, 9, 10, 11, 12, 14, 15, 17, 18, 20, 22, 
                           24, 25, 26, 29, 30, 32, 34, 35, 36, 37, 39, 41, 42, 43, 
                           44, 45, 46, 48, 49]
    
    try:
        # 读取CSV文件
        csv_path = Path(f"data/{participant_id}/questionnaire_results.csv")
        df = pd.read_csv(csv_path)
        
        # 初始化得分字典
        feeling_scores = {category: 0 for category in categories.keys()}
        
        # 遍历每个题目计算得分
        for index, row in df.iterrows():
            score = 0
            
            # Cannot Really Decide
            if row['Cannot Really Decide'] == 1:
                score = -1
            # Partly True or Untrue About Me
            elif row['Partly True or Untrue About Me'] == 1:
                score = 1
            # Mostly True About Me 或 Mostly Untrue About Me
            elif row['Mostly True About Me'] == 1:
                score = 2 if index in mostly_true_scores_2 else 0
            elif row['Mostly Untrue About Me'] == 1:
                score = 0 if index in mostly_true_scores_2 else 2
            
            # 将分数加到对应类别中
            for category, questions in categories.items():
                if index in questions:
                    feeling_scores[category] += score
        
        # 计算Creative Feeling总分
        creative_feeling_total = sum(feeling_scores.values())
        
        # 读取现有的Final_Score.json
        output_dir = Path(f"data/{participant_id}/assessment")
        output_dir.mkdir(exist_ok=True)
        final_score_path = output_dir / "Final_Score.json"
        
        if final_score_path.exists():
            with open(final_score_path, 'r', encoding='utf-8') as f:
                final_scores = json.load(f)
        else:
            final_scores = {}
        
        # 更新Final_Score.json中的feeling相关分数
        final_scores.update({
            "Feeling_Scores": feeling_scores,
            "Creative_Feeling_Total": creative_feeling_total
        })
        
        # 保存更新后的Final_Score.json
        with open(final_score_path, 'w', encoding='utf-8') as f:
            json.dump(final_scores, f, ensure_ascii=False, indent=2)
        
        print(f"Feeling assessment completed. Results updated in data/{participant_id}/assessment/Final_Score.json")
        return feeling_scores
        
    except FileNotFoundError:
        print(f"Error: Could not find questionnaire results for participant {participant_id}")
        return None
    except Exception as e:
        print(f"Error processing questionnaire results: {str(e)}")
        return None

if __name__ == "__main__":
    participant_id = input("Enter participant ID to assess: ")
    scores = calculate_feeling_scores(participant_id)
    if scores:
        print("\nFeeling Scores:")
        for category, score in scores.items():
            print(f"{category}: {score}")
