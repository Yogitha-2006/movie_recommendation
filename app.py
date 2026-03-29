from flask import Flask, request, jsonify, render_template
from recommender import get_recommendations, get_all_titles

app = Flask(__name__)

@app.route('/')
def home():
    """Renders the main movie recommendation interface."""
    return render_template('index.html')

@app.route('/api/movies', methods=['GET'])
def get_movies():
    """Returns a list of all available movie titles for autocomplete/dropdown."""
    titles = get_all_titles()
    return jsonify({"movies": titles})

@app.route('/api/recommend', methods=['POST'])
def recommend():
    """Accepts a movie title and returns a list of recommended movies."""
    data = request.json
    if not data or 'title' not in data:
        return jsonify({"error": "No movie title provided"}), 400
        
    movie_title = data.get('title', '').strip()
    recommendations = get_recommendations(movie_title)
    
    if not recommendations:
        return jsonify({"error": "Movie not found or no recommendations available."}), 404
        
    return jsonify({"recommendations": recommendations})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
