import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np
import os

def load_data():
    try:
        current_dir = os.path.dirname(os.path.abspath(__file__))
        csv_path = os.path.join(current_dir, 'movies.csv')
        return pd.read_csv(csv_path)
    except Exception as e:
        print(f"Error loading movies.csv: {e}")
        return pd.DataFrame()

# Global variables to store our TF-IDF state
df = load_data()
cosine_sim = None

if not df.empty:
    # Combine relevant features into a single text column for similarity comparison
    df['combined_features'] = df['genre'].fillna('') + ' ' + df['director'].fillna('') + ' ' + df['description'].fillna('')
    vectorizer = TfidfVectorizer(stop_words='english')
    tfidf_matrix = vectorizer.fit_transform(df['combined_features'])
    cosine_sim = cosine_similarity(tfidf_matrix, tfidf_matrix)

def get_recommendations(title):
    global df, cosine_sim
    if df.empty or cosine_sim is None:
        return []
    
    # Check if movie exists (case insensitive)
    matches = df[df['title'].str.lower() == title.lower()]
    if matches.empty:
        return []
        
    idx = matches.index.tolist()[0]
    
    # Get pairwise similarity scores
    sim_scores = list(enumerate(cosine_sim[idx]))
    
    # Sort the movies based on the similarity scores (descending)
    sim_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)
    
    # Get the scores of the 5 most similar movies (skip the first one as it is the queried movie itself)
    sim_scores = sim_scores[1:6]
    
    # Get the movie indices
    movie_indices = [i[0] for i in sim_scores]
    
    # Return top similar movies as a list of dicts
    movies = df.iloc[movie_indices][['title', 'genre', 'director', 'description']]
    return movies.to_dict(orient='records')

def get_all_titles():
    if df.empty:
        return []
    return df['title'].tolist()
